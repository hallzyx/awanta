# Overview

Awanta is the holding place for digital dollars after they have already crossed a border, and before a stolen phone or a pressured signature can take them. The spending wallet stays the spending wallet. The vault is where a cushion of USDC waits under rules a person can understand without being a protocol engineer.

The rule is one sentence: **small amounts leave instantly, large amounts wait, and someone who was named in advance can stop the wait or empty the vault to a fixed rescue account.**

The longer version of why those rules exist, written for the Latin American situations the product is for (devaluation, cross-border fees, phone theft, a payment made under pressure), is the top of the repository [README](../README.md). This page is the product as built.

## Who it is for

Someone who already receives stablecoins and is not a protocol engineer.

One picture is a freelancer in Lima who invoices clients in the US or Spain. A bank wire or PayPal takes a cut and time she does not have, so she gets paid in USDC and keeps the cushion in the same wallet she signs with. The other is a shop owner who receives USDC from a foreign supplier and worries that a family member, an employee, or someone standing at the counter can make the phone send it all. A third is anyone in the region whose local currency does not hold a month of expenses, and who wants dollars that are still theirs rather than a balance on an exchange.

All three need the same thing: the money stays theirs, and a bad signature, a stolen phone, or a pressured moment cannot empty it at once.

Awanta is one person, not a team treasury. There is no second signer to coordinate. The trusted person, if there is one, can only stop and rescue. They cannot withdraw.

## What a person can do

- Connect a wallet (Phantom, Solflare, or any Wallet Standard wallet) and create one vault.
- Choose a preset: Calm, Balanced, or Strict. Each preset is a daily instant limit and a safety wait.
- Name a rescue account, and optionally a trusted person.
- Deposit USDC into the vault. Anyone who holds the mint can deposit. Spending it still follows the rules.
- Withdraw up to the remaining daily limit, instantly, and only back to the owner's own token account.
- Request a larger withdrawal to a named destination. It does not move until the wait ends, and the destination cannot be changed afterwards.
- Stop that withdrawal, or let it be sent once the wait is over. Anyone can pay the fee to send it; only the owner or the trusted person can stop it.
- Move the entire balance to the rescue account. That also voids withdrawals and rule changes that were already waiting.
- Tighten the rules immediately, or loosen them only after the same safety wait.
- Read a receipt for each movement, with a link to the public transaction on the devnet explorer.
- Opt in to Telegram alerts. The bot does not custody anything. It only tells you, and links you back to the withdrawal screen.

## What it does not do

- It is not a wallet, an exchange, or a bank. It does not swap USDC for soles. `/app/cash-out` explains the path a person would take through their own exchange. Nothing there is wired to an off-ramp.
- It does not custody funds. There is no Awanta key that can sign a transfer. The vault token account is owned by the vault PDA, and the program is the only code that can sign for it.
- It does not protect money that already left. An instant withdrawal inside the daily limit is a normal token transfer to the owner.
- It does not help if nobody looks at the alert. The wait only works because a person can stop it before `executable_at`.
- It does not run on mainnet. The web client refuses an RPC whose URL mentions mainnet or testnet, and it checks the devnet genesis hash `EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG` before it sends a transaction (`app/src/lib/solana/config.ts`).

## Status of this repository

This is a hackathon prototype. Say that plainly, because the interface no longer prints "practice mode" or "devnet" on every screen. A reviewer who only clicks through the app will see preset waits of 12, 24, and 72 hours. A reviewer who reads the client will see that **new vaults are created with `wait_seconds = 60`**. Both are true. [rules.md](rules.md) explains the two clocks. The program accepts a real wait of up to 30 days. This client passes 60 seconds so a full large-withdrawal cycle can be watched in one minute. The chain still refuses to execute early.

Other facts a reviewer should not have to discover by surprise:

| Fact | Where |
|---|---|
| Network | Devnet only |
| Program | `ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3`, upgradeable BPF loader |
| Upgrade authority | `7oasWmrojhJsL5B8fMs5oWWojQJaW5nmXUj4mpEUQw8A` (not in git) |
| Test mint | `2ffGpAmpTHJENabd2NkCTwyNqh3npUtQiLM4VN1y2z6W`, 6 decimals, no freeze authority, same mint authority as the upgrade key |
| Audit | None |
| Tests | 30, in `tests/awanta.ts`, against LiteSVM. They do not hit devnet. |
| Default web mode | `NEXT_PUBLIC_VAULT_MODE` unset or `devnet` talks to the program. `mock` is an in-browser simulator for local UI work. |

An upgrade authority can replace the program. Until the program is immutable and audited, "the rules live on-chain" means "this build of the program enforces them", not "nobody can ever change the bytecode".
