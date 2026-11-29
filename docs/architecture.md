# Architecture

How the repository is split, who is allowed to move money, and the path of one large withdrawal. The rules themselves are in [rules.md](rules.md). The instruction list is in [program.md](program.md).

## The four pieces

```mermaid
flowchart LR
  person[Person]
  wallet[Wallet on the device]
  web[Next.js app]
  bot[Telegram bot]
  rpc[Devnet RPC]
  program[Awanta program]
  mint[Test USDC mint]

  person --> wallet
  person --> web
  web --> wallet
  wallet -->|signed transaction| rpc
  web -->|read accounts, simulate| rpc
  rpc --> program
  program --> mint
  bot -->|onLogs| rpc
  bot -->|message plus link| person
  web -->|deep link t.me| bot
```

| Piece | Trust it has | Trust it does not have |
|---|---|---|
| Browser app | Builds transactions, shows state, stores names locally | Cannot sign for the vault. Cannot skip `executable_at`. |
| Wallet | Holds the owner's or the trusted person's key. Signs or refuses. | Does not understand Awanta. It signs bytes. |
| Program | Only code that can sign the vault's token account, and only along the instructions | Does not know names, languages, or Telegram chats |
| Bot | Reads public logs. Stores which chat asked for which vault. | No keys. Cannot stop a withdrawal by itself. The link opens the app, and a wallet still has to sign. |
| RPC | Carries transactions and account data | Not a source of truth beyond what the program wrote. The app checks the genesis hash so a mainnet RPC cannot be substituted quietly. |

The web and the bot are replaceable. A second client that speaks the same instructions gets the same rules. That is why the tests target the program, not the screens.

## Trust boundary

```mermaid
flowchart TB
  subgraph device [On the person's device]
    ui[Screens and countdown]
    client[AnchorVaultClient or MockVaultClient]
    keys[Wallet key]
  end

  subgraph awantaServers [Awanta servers]
    next[Next.js]
    faucet[Optional faucet key]
    listener[Bot listener]
    chats[links.json chat index]
  end

  subgraph solana [Solana devnet]
    program[Program bytecode]
    vaultPda[Vault PDA]
    ata[Vault token account]
    reqs[Pending requests]
  end

  ui --> client
  client -->|unsigned tx| keys
  keys -->|signed tx| program
  next -->|HTML and JS| ui
  faucet -.->|test SOL and test USDC only| keys
  listener --> chats
  program --> vaultPda
  vaultPda --> ata
  program --> reqs
```

The dashed line is the only place an Awanta-held key moves tokens, and it only mints or airdrops **test** USDC and devnet SOL when `FAUCET_PRIVATE_KEY` is set. It is not a path into a user's vault. Leave the variable empty and that path does not exist.

`links.json` is a notification index. Losing it loses alerts, not funds. The chain does not know it exists.

## One vault on chain

Seeds are fixed. One owner, one vault. Withdrawal ids and config-change ids are `u64` counters on the vault, little-endian in the seed, so the address of request 4 is determined before the transaction lands.

```mermaid
flowchart TB
  owner[Owner wallet]
  guardian[Trusted person wallet]
  rescue[Rescue wallet]
  vault["Vault PDA\nseeds: vault, owner"]
  vata[Vault USDC ATA]
  wd["PendingWithdrawal\nseeds: wd, vault, id"]
  cfg["PendingConfigChange\nseeds: cfg, vault, id"]
  dest[Destination token account]
  rescueAta[Rescue USDC ATA]

  owner -->|signs create, deposit, instant, request, tighten| vault
  guardian -->|signs cancel and secure_all only| vault
  vault --- vata
  vault --- wd
  vault --- cfg
  wd -->|fixed at request time| dest
  rescue --- rescueAta
  vault -->|secure_all only| rescueAta
```

`rescue` on the vault is a wallet pubkey, not a token account. At execution the instruction demands a token account owned by that wallet and minted with the vault's mint. The app creates the rescue ATA in the same transaction as `create_vault`, so the first `secure_all` has a place to land.

## Withdrawal states

```mermaid
stateDiagram-v2
  [*] --> Pending: request_withdrawal
  Pending --> Done: execute_withdrawal after executable_at
  Pending --> Cancelled: cancel_withdrawal
  Pending --> Void: secure_all bumped the nonce
  Done --> [*]
  Cancelled --> [*]
  Void --> [*]: execute later returns RequestVoided
```

`Void` is not a stored status. The account stays `Pending`, and the nonce check fails. That is why an old request cannot be "un-stopped" by depositing again.

Instant withdrawals have no request account. `withdraw_small` transfers and emits `SmallWithdrawal` in the same transaction.

## Config-change states

```mermaid
stateDiagram-v2
  [*] --> Live: tighten_config
  [*] --> Pending: request_config_change
  Pending --> Done: apply_config_change after the wait
  Pending --> Cancelled: cancel_config_change
  Pending --> Void: secure_all bumped the nonce
  Live --> [*]
  Done --> [*]
  Cancelled --> [*]
```

`tighten_config` does not create a `PendingConfigChange`. It edits `daily_limit` and `wait_seconds` in place, and only in the stricter direction.

## Large withdrawal, end to end

```mermaid
sequenceDiagram
  actor Owner
  participant App
  participant Wallet
  participant RPC as Devnet RPC
  participant Program
  participant Bot
  actor Trusted as Trusted person

  Owner->>App: Amount over today's limit, destination name
  App->>RPC: Simulate request_withdrawal
  App->>Wallet: Ask for the signature
  Wallet->>RPC: Signed transaction
  RPC->>Program: request_withdrawal
  Program-->>RPC: PendingWithdrawal, executable_at = now + wait_seconds
  Program-->>Bot: WithdrawalRequested log
  Bot->>Trusted: Message with /app/withdrawal?vault=...
  App->>Owner: Open the countdown
```

If the trusted person hits stop:

```mermaid
sequenceDiagram
  actor Trusted as Trusted person
  participant App
  participant Wallet
  participant Program

  Trusted->>App: Open /app/withdrawal?vault=PDA
  App->>App: Load the vault, no local vault required
  Trusted->>Wallet: Sign cancel_withdrawal
  Wallet->>Program: cancel_withdrawal
  Program-->>App: status Cancelled, tokens still in the vault
```

If nobody stops it, the owner (or anyone) signs `execute_withdrawal` after `executable_at`. The program checks the clock, the status, the nonce, and that the destination account passed in is the one stored on the request. Then it signs the token transfer with the vault seeds.

## The two clocks

```mermaid
flowchart LR
  subgraph chain [What the program stores]
    req[requested_at]
    exe[executable_at]
    req -->|wait_seconds, 60 in this client| exe
  end

  subgraph screen [What the countdown shows]
    start[preset hours]
    zero[00:00:00]
    start -->|same fraction of the way| zero
  end

  exe --- zero
```

Formula in `app/src/lib/countdown.ts`:

```text
shownMs = presetSeconds * 1000 * (chainMsLeft / chainWaitMs)
```

The cord on the home screen uses the chain fraction (`avance`), so the graphic and the program agree about "how done" the wait is. The digits are the scaled ones. When `chainMsLeft` is 0, both the digits and the program say it can be sent. A local clock that runs a bit fast is clamped so the screen never shows more than the preset.

The client also estimates the offset between the laptop clock and a recent block time (`syncClock` in `anchor-client.ts`) so `executable_at` is not compared to a wildly wrong local clock.

## How a screen gets its data

```mermaid
flowchart TB
  page[Route under app/src/app/app]
  store[VaultProvider in store.tsx]
  iface[VaultClient interface in vault.ts]
  anchor[AnchorVaultClient]
  mock[MockVaultClient]
  codec[codec.ts plus the checked-in IDL]
  rpc[Connection to devnet]

  page --> store
  store --> iface
  iface -->|VAULT_MODE is devnet, the default| anchor
  iface -->|VAULT_MODE is mock| mock
  anchor --> codec
  codec --> rpc
```

`getVaultClient()` is the only constructor the UI uses. The devnet client is imported lazily so the landing page does not download it.

`MockVaultClient` keeps a vault in `localStorage`. It implements the same methods, including `simulateIntruder`, so UI work does not need a wallet. It is not the default, and the connect sheet does not offer it.

Before a devnet transaction is shown to the wallet, the client simulates it. A program error becomes a `VaultError` with a short explanation. A wallet rejection (the person closed the popup) is a calm error, not a failure of the vault.

Account subscriptions (`subscribe`) refresh the open screen when the vault or its requests change, which is how a stop made from another phone shows up without a reload.

## Language, without putting the language in the URL of the app

```mermaid
flowchart TB
  req[Incoming request]
  q{Query lang=es or lang=en?}
  cookie{Cookie awanta-lang?}
  accept{Accept-Language?}
  kind{Which path?}

  req --> q
  q -->|yes| setCookie[Set cookie and redirect to the clean URL]
  q -->|no| cookie
  cookie -->|set| decided[Language decided]
  cookie -->|missing| accept
  accept -->|es star| decided
  accept -->|en star or other language| decidedEn[English]
  accept -->|header missing| bare[No preference: Spanish, unless the URL is /en]

  decided --> kind
  decidedEn --> kind
  bare --> kind
  kind -->|/app| app[Continue, header x-awanta-lang]
  kind -->|/ and Spanish| rewrite[Rewrite internally to /es]
  kind -->|/ and English| toEn[Redirect to /en]
  kind -->|/en| app
  kind -->|/es| toRoot[Redirect to /]
```

`?lang=es` or `?lang=en` sets the cookie and redirects to the clean URL. The app routes (`/app/home` and the rest) stay the same in both languages. Copy comes from `app/src/i18n/app/es.ts` and `en.ts`.

Spanish paths (`/app/inicio`, `/app/retiro`, …) are not pages anymore. `app/next.config.ts` redirects them with 307 and keeps the query string. That includes the bot's old links.

## Deployment shape

```mermaid
flowchart LR
  user[Browser]
  traefik[Traefik on Dokploy]
  web[web container :3000]
  botc[bot container :3001]
  data[volume bot-data]
  devnet[Devnet RPC]

  user --> traefik
  traefik -->|domain to 3000| web
  web --> devnet
  botc --> devnet
  botc --> data
  botc -->|Telegram API| tg[Telegram]
```

`docker-compose.yml` uses `expose`, not `ports`. Dokploy's Traefik picks the domain. `NEXT_PUBLIC_*` values are baked into the web bundle at image build time, so they are compose build args, not only runtime env. The bot reads its env at runtime. Its health check is `GET /health` on port 3001. It does not need a public domain unless you want that health URL from outside.

## What is intentionally not in the architecture

- No indexer and no database of balances. The vault account is the balance's authority. The bot's file only maps a vault pubkey to chat ids.
- No multisig and no session keys. Every sensitive action is a wallet signature of an Awanta instruction.
- No mainnet gate other than the RPC checks. There is no feature flag that turns the same deployment onto mainnet USDC.
- No server-side stop. Stopping is a transaction. If the bot is down, the owner can still open `/app/withdrawal` and sign.
