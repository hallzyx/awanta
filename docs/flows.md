# Flows

Each flow is what a person does, which route they land on, and which instruction is signed. Routes are the English ones. The old Spanish paths redirect; see [app.md](app.md).

"Owner signs" means the connected wallet signs. "Trusted person signs" means whoever holds the `guardian` key, which may be a different wallet opening `/app/withdrawal?vault=<vaultPda>`.

## Enter the app

`/app` is the door. There is one action: connect a wallet.

| After connect | Next route |
|---|---|
| This wallet already has a vault | `/app/home` |
| This wallet has no vault | `/app/create` |

The app shell hides the tab bar on `/app`, on `/app/create` when there is no vault yet, and on `/app/withdrawal` when the visitor has no vault of their own (that is the trusted person arriving from Telegram).

There is no on-screen path that creates a session without a wallet. A local practice keypair still exists in the client code (`PracticeSigner`) for development. It is not offered as a button.

## Create a vault — `/app/create`

Linear steps: rules, rescue account, trusted person, alerts, review, confirm.

On confirm the owner signs one transaction with two instructions:

1. `create_vault(daily_limit, 60, rescue, guardian?)` — the limit comes from the preset; the wait is 60 seconds. See [rules.md](rules.md).
2. An idempotent create of the rescue wallet's USDC token account, so `secure_all` has somewhere to land later.

Names ("My Binance", the person's own name, the trusted person's name) are saved in this browser's `localStorage`. The chain stores pubkeys only.

A half-finished wizard is kept as a draft in the browser (`app/src/app/app/create/draft.ts`).

## Deposit — `/app/add`

The owner signs `deposit(amount)`. The source is the owner's USDC token account. Anyone can deposit to a vault they can name; this screen deposits from the connected wallet into that wallet's own vault.

If the optional faucet is configured, the account screen can ask the server for devnet SOL and test USDC. That is a separate route, `POST /api/faucet`, and it is off when `FAUCET_PRIVATE_KEY` is empty. It is not how deposits normally work.

## Instant withdrawal — `/app/withdraw`

If the amount is within what can still leave today, the owner signs `withdraw_small`. Tokens move to the owner's USDC account in that transaction. The app then opens `/app/receipt/<signature>`.

The screen says, before the signature, whether this amount will wait. It does not surprise the person after they sign.

## Large withdrawal — `/app/withdraw` then `/app/withdrawal`

If the amount is over the remaining instant limit, the owner signs `request_withdrawal`. They name the destination. The app resolves that name to a USDC token account and passes it as the fixed `destination`.

The chain writes `executable_at`. No USDC moves.

The app opens `/app/withdrawal?id=<id>&nuevo=1`. The countdown uses the scaled clock from [rules.md](rules.md). The same withdrawal is also the card on `/app/home` and a row on `/app/activity`.

When the chain wait is over, anyone can sign `execute_withdrawal`. The app's button is "Send now". Tokens move to the destination that was fixed at request time. The receipt opens.

## Stop a withdrawal

From the home card, from `/app/withdrawal`, or from the Telegram link.

The signer must be the owner or the trusted person. They sign `cancel_withdrawal`. Status becomes `Cancelled`. The receipt records who stopped it.

The Telegram link is `/app/withdrawal?vault=<vaultPda>` with no `id`. The page loads that vault and shows the withdrawal that becomes executable first. Older messages that still say `/app/retiro?vault=…` redirect to the new path and keep the query.

## Move everything to safety — `/app/safety`

Owner or trusted person. The screen asks them to breathe, offers stop first if something is waiting, and then a press-and-hold of about three seconds. The hold is a UI guard, not a chain constraint.

The signature is `secure_all`. The whole balance goes to the rescue token account. `secure_nonce` increments, so waiting withdrawals and waiting rule changes die with `RequestVoided` if someone later tries to execute them.

## Change the rules — `/app/rules`

The dial shows the three presets.

- Moving to a stricter preset (lower limit, and the matching longer wait) signs `tighten_config`. It applies in that transaction.
- Moving to a looser preset, or editing the rescue account or the trusted person, signs `request_config_change`. The home and rules screens show it as waiting. After the wait, anyone can sign `apply_config_change`. Owner or trusted person can sign `cancel_config_change`.

Because this client created the vault with a 60-second wait, a loosening change also becomes applicable in 60 seconds, while the screen scales that wait to the preset's hours.

## Activity and receipts

`/app/activity` lists what is waiting and what already happened. A waiting row links to `/app/withdrawal?id=…`. A finished row links to `/app/receipt/<id>`.

The receipt id is the transaction signature when the movement happened on devnet. The page can point at the explorer (`https://explorer.solana.com/tx/<sig>?cluster=devnet`). `?ver=publico` is the same receipt without the app's action buttons, so it can be shown to someone else.

Movement detail strings are written in Spanish by the chain client and translated at display time for known phrases (`app/src/i18n/display.ts`). The stored string is not rewritten. A name the person typed is never translated. The label `"Tu billetera"` is the one stored name the UI swaps for "Your wallet" in English.

## Cash out to soles — `/app/cash-out`

A preview. Three steps, in words: withdraw from the vault to your exchange's address (that withdrawal still obeys the limit and the wait), sell USDC there, receive soles. The exchange rate on the page is illustrative. There is no exchange integration and no swap instruction.

## Account and help

`/app/account` is the wallet, the language switch, alerts, install, and the links to cash-out and help. `/app/help` is the FAQ. Neither signs a vault instruction by itself, except funding (devnet SOL / test USDC) and disconnecting.

## Language of the marketing site

`/` is Spanish. The proxy rewrites it to `/es` internally. `/en` is English. Choosing a language sets the cookie `awanta-lang` for a year. The app routes do not carry a language prefix. The same proxy sets the header `x-awanta-lang` from the cookie, or from `Accept-Language` when there is no cookie. See the diagram in [architecture.md](architecture.md).
