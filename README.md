# Awanta

A vault for digital dollars (USDC) on Solana. Small amounts leave instantly. Large amounts wait, and the owner — or a trusted person — can stop them. If something looks wrong, everything still in the vault can be sent to a rescue account that was chosen in advance.

The spending wallet stays the spending wallet. Awanta is where the money waits.

This repository is a hackathon build. The program is on **Solana devnet**, it is **upgradeable**, and it has **not been audited**. It does not hold anyone else's keys and it cannot move funds except by the rules below. Read [docs/overview.md](docs/overview.md) before treating any screen as a promise about mainnet.

## Read this first

The English docs describe the system as it is built. Start at [docs/README.md](docs/README.md).

| Doc | What it answers |
|---|---|
| [docs/overview.md](docs/overview.md) | What the product is, who it is for, what it refuses to do |
| [docs/rules.md](docs/rules.md) | The rules, including the 60-second chain wait versus the clock on screen |
| [docs/flows.md](docs/flows.md) | What a person does, screen by screen |
| [docs/architecture.md](docs/architecture.md) | How the pieces connect, with diagrams |
| [docs/app.md](docs/app.md) | Routes, language, and the web client |
| [docs/program.md](docs/program.md) | Accounts, instructions, invariants |
| [docs/alerts.md](docs/alerts.md) | The Telegram bot |
| [docs/running.md](docs/running.md) | How to run and deploy it |

`docs/PRD.md` and `docs/design/` are the original Spanish product and design notes. Where they disagree with the code, the English docs and the source win.

## Repository

| Piece | Path | What it is |
|---|---|---|
| On-chain program (Rust / Anchor 0.32) | `programs/awanta` | The rules. 30 LiteSVM tests in `tests/awanta.ts`. |
| Web (Next.js 16) | `app/` | Landing and the vault app. |
| Alert bot (Telegram) | `bot/` | Listens to program logs and messages the chats that opted in. |
| Deploy | `docker-compose.yml` | Web + bot for Dokploy. No host ports; Traefik routes by domain. |

**Program (devnet):** [`ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3`](https://explorer.solana.com/address/ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3?cluster=devnet)

**Test USDC (6 decimals, devnet, no freeze authority):** [`2ffGpAmpTHJENabd2NkCTwyNqh3npUtQiLM4VN1y2z6W`](https://explorer.solana.com/address/2ffGpAmpTHJENabd2NkCTwyNqh3npUtQiLM4VN1y2z6W?cluster=devnet)

The upgrade authority of the program and the mint authority of that test token are the same key, `7oasWmrojhJsL5B8fMs5oWWojQJaW5nmXUj4mpEUQw8A`. It is not in this repository.

## What the chain actually guarantees

- No server, and nobody on the Awanta team, can skip a wait or retarget a withdrawal. The program checks the signer.
- A trusted person can stop a withdrawal and can send the balance to the rescue account. They cannot withdraw to themselves or change the rules.
- Making the vault stricter is immediate. Making it looser waits the same safety period.
- Only the money **inside** the vault is covered. An instant withdrawal, inside the daily limit, is already gone if the owner's key is stolen.
- The wait is useless if nobody sees the alert.

## Run it

```bash
cd app && npm install && npm run dev      # web at http://localhost:3000
cd bot && npm install && npm run dev      # bot; without a token it logs alerts and does not send them
anchor build && npm test                  # program tests (Solana CLI, Anchor, and Node)
```

Details, environment variables, and the Dokploy steps are in [docs/running.md](docs/running.md).

Commits are in English, [Conventional Commits](https://www.conventionalcommits.org/). License: MIT.
