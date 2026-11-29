# Running

Three processes, one chain. You can run the web against devnet without the bot. You can run the tests without either.

## Web

```bash
cd app
npm install
npm run dev          # http://localhost:3000
npm run typecheck    # tsc --noEmit
npm run lint
npm run build && npm start
```

Node and npm are enough for the web. A wallet extension, or a devnet key you import into one, is enough to create a vault. The default mode is devnet. Set `NEXT_PUBLIC_VAULT_MODE=mock` only when you want the in-browser simulator and no RPC.

Environment variables are listed in `.env.example`. The `NEXT_PUBLIC_*` ones are inlined at build time. Changing them requires a rebuild, including inside Docker.

| Variable | Meaning |
|---|---|
| `NEXT_PUBLIC_SOLANA_CLUSTER` | Informational. The client does not trust this string. It checks the RPC. |
| `NEXT_PUBLIC_RPC_URL` | HTTPS devnet endpoint. `localhost` HTTP is allowed for a local validator. URLs containing `mainnet` or `testnet` throw. |
| `NEXT_PUBLIC_PROGRAM_ID` | Defaults to `ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3`. |
| `NEXT_PUBLIC_USDC_MINT` | Defaults to the test mint `2ffGpAmpTHJENabd2NkCTwyNqh3npUtQiLM4VN1y2z6W`. |
| `NEXT_PUBLIC_BOT_USERNAME` | Without the `@`. Empty hides the "turn on alerts" link. |
| `NEXT_PUBLIC_VAULT_MODE` | `devnet` (default) or `mock`. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, Open Graph, sitemap, robots. |
| `FAUCET_PRIVATE_KEY` | Optional base58 secret for a **devnet-only** key that can mint the test USDC and drip a little SOL. Empty means `POST /api/faucet` is off. Never commit a value. |
| `SOLANA_RPC_URL` | RPC used by the faucet route on the server. Same devnet expectation. |

The web client also checks the genesis hash against devnet's `EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG` before it sends. A proxy that answers on a devnet-looking URL but is actually another cluster is rejected.

## Program tests

From the repository root, with the Solana CLI and Anchor installed (the suite was run with Agave 4.4.2, anchor-cli 0.32.1, Node 22):

```bash
anchor build          # IDL at target/idl/awanta.json, and an SBF build
npm install
npm run build:test    # SBPF v0, which LiteSVM 0.8 can load
npm test              # 30 tests, no validator, clock moved in-process
```

`anchor build` on this toolchain emits SBPF v3. Do not point LiteSVM at that artifact. `build:test` is the same source, v0.

These tests never touch devnet. They construct a fresh program in a VM, so they prove the source, not the bytes currently deployed under the program id.

## Bot

```bash
cd bot
npm install
npm run dev           # tsx watch. No token: dry-run logs.
npm run typecheck
npm run build && npm start
```

| Variable | Meaning |
|---|---|
| `TELEGRAM_BOT_TOKEN` | From BotFather. Empty: log instead of sending. |
| `SOLANA_RPC_URL` | Devnet WebSocket-capable RPC. `onLogs` needs a websocket. |
| `PROGRAM_ID` | Same id as the web. |
| `IDL_PATH` | Path to `awanta.json`. The Docker image expects it at `/app/idl/awanta.json`. |
| `PUBLIC_APP_URL` | Origin used in the stop link, no trailing path. Example: `https://awanta.example`. |
| `DATA_DIR` | Where `links.json` is written. Docker mounts a volume at `/data`. |
| `PORT` | Health port. Default 3001. |

Copy the IDL from `target/idl/awanta.json` after `anchor build` to wherever `IDL_PATH` points. The bot does not compile the program.

## Docker / Dokploy

`docker-compose.yml` builds `web` from `app/Dockerfile` and `bot` from `bot/Dockerfile`. Neither service publishes host ports. Traefik, in Dokploy, routes a domain to the web container's port 3000. The bot only needs a domain if you want its health URL from outside the host.

1. Create a Docker Compose application pointed at this repository.
2. Put the variables from `.env.example` in the environment. `NEXT_PUBLIC_*` must be present at **build** time. The compose file already forwards them as build args.
3. Attach a domain to `web`. Leave `FAUCET_PRIVATE_KEY` and `TELEGRAM_BOT_TOKEN` in the secret store, not in the file.

The web image runs as a non-root user and uses Next's standalone output. The healthcheck requests `http://127.0.0.1:3000/`.

## Deploying a new program build

This repo does not contain the upgrade authority. `anchor deploy --provider.cluster devnet` only works on a machine that holds `7oasWmrojhJsL5B8fMs5oWWojQJaW5nmXUj4mpEUQw8A`. After a successful upgrade, redeploy the bot with the new IDL if any event or account changed. The web codec uses the IDL shipped inside `app/`, so a layout change is an app release too, not only a program deploy.

Do not deploy this program to mainnet from this repository. The client will refuse to talk to it, and the program has not been audited.
