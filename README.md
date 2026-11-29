# Awanta

![Awanta: your money knows how to say wait](docs/awanta-banner.png)

**Your payments app is for spending. Awanta is for the dollars you cannot afford to lose in one signature.**

Across Latin America, more people are getting paid in digital dollars. Not because they want to trade. Because the usual ways of holding and receiving money fail them, and a phone is a bad safe.

A freelancer in Lima invoices a client in the US or Spain. A bank wire takes days, a correspondent bank skims it, and PayPal or a similar account holds the payout or takes a cut that is not "a small fee" when the invoice is the month's rent. USDC arrives in minutes, intact. She keeps two or three thousand of it as a cushion. It sits in the same wallet she uses to sign, because that is the only place she has, and because moving it to an exchange feels like the money stopped being hers.

That wallet lives on a phone. In Lima, and in a lot of cities in the region, a phone is what gets taken on the bus, at a traffic light, or out of a bag. The person who has the unlocked phone, or who sends the link and says "confirm, it's urgent", can empty the cushion before she understands what she signed. The same scene happens without a thief: a relative, an employee, or someone standing over the counter telling the owner to transfer it now.

Other people in the region hold stablecoins for a quieter reason. Their sol, peso, or bolívar does not reliably hold a month of expenses. They are not looking for yield or a new exchange. They are looking for dollars that stay dollars, in their name, without handing the keys to a platform that can freeze a withdrawal.

The rail is no longer the hard part. Stablecoins already move value across borders without the web2 tax. What nobody built for this person is the night after the money arrives: a place that is still theirs, that lets the small payment leave, and that refuses to let the rest leave just because someone has the phone.

That place is Awanta. The name is "aguanta", said the way you say it on the street: wait, hold on, don't do that yet.

## The scale of it

The paragraphs above are one person. The counts say she has company.

In the twelve months ending June 2026, Latin America's crypto economy moved **$593.8 billion** and still grew **9.8%** in a down market. Stablecoins were a growing share of that use. By June 2026 they were **32.1%** of cross-border value, **22.1%** of domestic person-to-person transfers, and **17.6%** of personal wallet balances. Mexico's quarterly stablecoin inflows reached **$8.4 billion** in the second quarter of 2026, more than eight times the 2021 level. Colombia closed that quarter at **$3.5 billion**. Brazil's stablecoin economy grew **495%** in the period. Since July 2024, wallets holding at least $10,000 in stablecoins rose **347%** in Brazil, **91%** in Mexico, **82%** in Argentina, and **47%** in Chile. Source: [Chainalysis, Latin America crypto adoption, 23 Sep 2026](https://www.chainalysis.com/blog/latin-america-crypto-adoption-2026/).

The people receiving that money include the export professions, not only traders. Bitwage, a payroll service that pays invoices and salaries in crypto, said in August 2025 that Latin America was **60%** of its payments and Argentina **73%** of that slice. **75%** of the Argentine professionals it pays prefer a stablecoin such as USDT or USDC, against **45%** worldwide. The work it names is software, marketing, design, and Web3. Source: [El Cronista, 18 Aug 2025](https://www.cronista.com/finanzas-mercados/argentina-lider-cripto-recibe-casi-el-50-de-los-pagos-globales-en-stablecoins/), reporting Bitwage. These are people already paid on that rail, not a census of the region. A separate survey of **2,500** freelancers in the United States, Brazil, Argentina, Mexico, and the UAE found **93%** wanted part of their income in crypto or a stablecoin, and in Argentina more than **80%** preferred stablecoins to the local currency. Source: [Centiment survey for Zero Hash, May 2025](https://www.globalbankingandfinance.com/freelancers-demand-a-payment-revolution-stablecoins/). That one measures preference, not money already received.

The phone is the weak point, and the counts are public. In 2025, Peruvians reported **1,462,487** stolen phones to their operators, about **4,000 a day**. That is **6.8%** fewer than in 2024. The daily number is still the size of a city. Source: [OSIPTEL, 15 Jan 2026](https://www.gob.pe/institucion/osiptel/noticias/1333531-robos-de-celulares-disminuyeron-en-2025-cuanto-se-reporto-ante-las-empresas-operadoras). In Lima and Callao, in the six months ending April 2026, **16 in every 100** people aged 15 or older had money, a wallet, or a phone stolen or nearly stolen in the previous year. **86.5%** expected to be the victim of some crime in the next twelve months. Source: [INEI, ENAPRES, November 2025–April 2026](https://www.inei.gob.pe/media/MenuRecursivo/boletines/boletin_seguridad_nov25_abr26.pdf).

Awanta does not stop the theft. It is for the cushion that should not live in the same signature as the phone.

## Why it is built the way it is

The product is a vault for USDC on Solana, for one person, not a team treasury and not another wallet. Every rule is there because of the situations above.

| What you see | Why it is shaped that way |
|---|---|
| Small amounts leave instantly, only back to the owner's own account | Rent, a supplier, and a top-up still have to happen today. A product that blocks the ordinary payment gets uninstalled, and then the cushion goes back to the hot wallet. |
| Anything above the day's limit waits | The theft, the phishing link, and the person saying "send it all" show up as one large transfer. The wait is the time to say "that was not me". |
| The screen shows 12, 24, or 72 hours. This build's chain wait is 60 seconds, scaled onto that clock | A live demo has to finish. The program enforces `executable_at` either way, and it accepts a real wait up to 30 days. See [docs/rules.md](docs/rules.md). |
| Loosening the rules waits. Tightening them is immediate | Once the phone is in the wrong hand, the next move is to raise the limit and drain the vault today. Making the vault stricter has no attacker, so it should not wait. |
| A rescue account, chosen beforehand | In the bad minute nobody should invent a destination. "Move everything to safety" can only land on the account picked on a calm day. |
| A trusted person who can stop a withdrawal or trigger rescue, and cannot withdraw or change the rules | The person you call is a sister or an accountant. Giving them a key that can also take the money recreates the problem. |
| A Telegram alert with a link to stop | The wait protects nothing if she does not see it. Telegram is the app already open. The bot cannot sign. The chain still has to. |
| "Cash out to soles" is a preview, not an exchange | The last mile to a local account, Yape, Plin, or a bank is her exchange. Awanta's job is the stretch where the dollars would otherwise sit one signature away from a stranger. |

No server, and nobody on the Awanta team, can skip a wait or retarget a withdrawal. The program checks the signer. Only the money **inside** the vault is covered. What already left inside the daily limit is gone if the key is stolen. That is the boundary, said on purpose: the worst case today is the daily limit, and the home screen shows it.

## What this repository is

A hackathon build of that idea, on **Solana devnet**. The program is **upgradeable** and **has not been audited**. The interface does not stamp "demo" on every screen. The paragraphs above are the product. The table below is what is actually deployed, so a reviewer does not have to discover the gap.

| | |
|---|---|
| Program | [`ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3`](https://explorer.solana.com/address/ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3?cluster=devnet) |
| Test USDC (6 decimals, no freeze authority) | [`2ffGpAmpTHJENabd2NkCTwyNqh3npUtQiLM4VN1y2z6W`](https://explorer.solana.com/address/2ffGpAmpTHJENabd2NkCTwyNqh3npUtQiLM4VN1y2z6W?cluster=devnet) |
| Upgrade authority and mint authority | `7oasWmrojhJsL5B8fMs5oWWojQJaW5nmXUj4mpEUQw8A`, not in this repository |
| Tests | 30, LiteSVM, `tests/awanta.ts`. They lock the source, not the deployed bytes. |

## Read the rest

The English docs describe the system as built. Start at [docs/README.md](docs/README.md).

| Doc | What it answers |
|---|---|
| [docs/overview.md](docs/overview.md) | Who it is for, what a person can do, what it refuses to do |
| [docs/rules.md](docs/rules.md) | Daily limit, safety wait, rescue, trusted person, and the two clocks |
| [docs/flows.md](docs/flows.md) | What a person does, screen by screen |
| [docs/architecture.md](docs/architecture.md) | How the pieces connect, with diagrams |
| [docs/app.md](docs/app.md) | Routes, language, and the web client |
| [docs/program.md](docs/program.md) | Accounts, instructions, invariants |
| [docs/alerts.md](docs/alerts.md) | The Telegram bot |
| [docs/running.md](docs/running.md) | How to run and deploy it |

`docs/PRD.md` and `docs/design/` are the original Spanish product and design notes. Where they disagree with the code, the English docs and the source win.

| Piece | Path |
|---|---|
| On-chain program (Rust / Anchor 0.32) | `programs/awanta` |
| Web (Next.js 16) | `app/` |
| Alert bot | `bot/` |
| Deploy | `docker-compose.yml` (Dokploy / Traefik, no host ports) |

```bash
cd app && npm install && npm run dev      # web at http://localhost:3000
cd bot && npm install && npm run dev      # bot; without a token it logs alerts and does not send them
anchor build && npm test                  # program tests
```

Commits are in English, [Conventional Commits](https://www.conventionalcommits.org/). License: MIT.
