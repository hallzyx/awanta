# Awanta documentation

English description of the system **as it is built**. Diagrams live in [architecture.md](architecture.md).

| Doc | Read it for |
|---|---|
| [overview.md](overview.md) | Product, people, limits, and the status of this repository |
| [rules.md](rules.md) | Daily limit, safety wait, rescue, trusted person, and the two clocks |
| [flows.md](flows.md) | Every path a person takes, and which signature it needs |
| [architecture.md](architecture.md) | Components, trust boundaries, accounts, and sequences |
| [app.md](app.md) | Routes, language, client modes, and what is stored where |
| [program.md](program.md) | The Anchor program: accounts, instructions, errors, tests |
| [alerts.md](alerts.md) | How a chain event becomes a Telegram message |
| [running.md](running.md) | Local development, environment, and deployment |

## How to read the rest of `docs/`

`PRD.md` and everything under `design/` are the original notes, in Spanish, from before and during the build. They record intent, copy, and visual decisions. Some of those notes still say "Modo práctica", describe routes that have since moved, or describe a browser-only simulation. Those notes are history.

When a Spanish note and the code disagree, trust, in this order:

1. The program in `programs/awanta` and the tests in `tests/awanta.ts`.
2. The web client in `app/src/lib`.
3. These English docs.

## Words used everywhere in these docs

| Word here | In the program | On screen (Spanish / English) |
|---|---|---|
| Vault | `Vault` PDA | baúl / vault |
| Owner | `owner` signer | dueña / you |
| Trusted person | `guardian` | persona de confianza / trusted person |
| Rescue account | `rescue` wallet | cuenta de rescate / rescue account |
| Safety wait | `wait_seconds` | espera de seguridad / safety wait |
| Daily limit | `daily_limit` | lo que puedes sacar hoy / what you can take out today |
| Instant withdrawal | `withdraw_small` | sale al toque / leaves right away |
| Large withdrawal | `request_withdrawal` then `execute_withdrawal` | retiro en espera / withdrawal on hold |
| Stop | `cancel_withdrawal` | frenar / stop |
| Secure everything | `secure_all` | poner todo a salvo / move everything to safety |
| Receipt | a `Movement` in the app, plus the chain signature | recibo / receipt |
