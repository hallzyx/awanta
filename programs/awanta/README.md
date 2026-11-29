# Awanta on-chain program (Anchor 0.32)

The vault rules, enforced on-chain: **small amounts leave instantly, large amounts wait**.
Narrative and diagrams: [docs/program.md](../../docs/program.md) and [docs/architecture.md](../../docs/architecture.md).

- **Program ID:** `ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3`
- **Where it runs:** Solana devnet, owned by the upgradeable BPF loader. Confirmed live (program-data account `G8pLnTFqWfu9zFWtkruFYamGZhcdPHGmgKx4cJ6DvEeP`, upgrade authority `7oasWmrojhJsL5B8fMs5oWWojQJaW5nmXUj4mpEUQw8A`). The authority keypair is not in this repository.
- **Status:** devnet only. No audit. The web client currently creates vaults with a 60-second wait so a full cycle can be watched; the program itself accepts any wait from 60 seconds to 30 days. See [docs/rules.md](../../docs/rules.md).

## Build and test

```bash
# Toolchain used: Agave/solana-cli 4.4.2, anchor-cli 0.32.1, Node 22
anchor build                 # SBF + IDL (target/idl/awanta.json)
npm install
npm run build:test           # builds --arch v0 (see note) into target/deploy/awanta.so
npm test                     # 30 tests, LiteSVM + mocha, no validator
```

`anchor build` on this Agave version emits SBPF v3, which `litesvm@0.8.0` cannot load. Tests therefore use `npm run build:test` (SBPF v0, same source). They also need `target/idl/awanta.json` from `anchor build`. The clock is moved with `svm.setClock`, so the wait and the daily window are tested without sleeping.

## Accounts (PDAs)

| Account | Seeds | Key fields |
|---|---|---|
| `Vault` | `["vault", owner]` | owner, mint, guardian (optional), rescue (wallet), daily_limit, wait_seconds, window_start, spent_in_window, withdrawal_count, config_change_count, secure_nonce, bump |
| `PendingWithdrawal` | `["wd", vault, id u64 LE]` | amount, destination (token account, fixed), requested_at, executable_at, status, secure_nonce |
| `PendingConfigChange` | `["cfg", vault, id u64 LE]` | optional new values (limit, wait, rescue, guardian), executable_at, status, secure_nonce |

The vault's token account is the ATA of the `Vault` PDA for the mint. `status` is `Pending | Done | Cancelled`.
One vault per owner (the seed). Requests are never closed: rent is not reclaimed, on purpose, so the public receipt stays.

## Instructions and who can call them

| Instruction | Signer | What it does |
|---|---|---|
| `create_vault(daily_limit, wait_seconds, rescue, guardian?)` | owner | Creates the vault and its ATA. Wait must be between 60 seconds and 30 days. |
| `deposit(amount)` | anyone who holds the mint | Transfers into the vault. |
| `withdraw_small(amount)` | owner | Up to what is left of the 24 h window, **only to a token account the owner holds**. |
| `request_withdrawal(amount)` | owner | Opens a request. Destination is fixed. `executable_at = now + wait_seconds`. |
| `execute_withdrawal` | anyone, after the wait | Sends to the fixed destination. Once. |
| `cancel_withdrawal` | owner or trusted person | Stops a pending request. |
| `secure_all` | owner or trusted person | Sends the whole balance to the rescue account and voids earlier requests. |
| `request_config_change(params)` | owner | A loosening change (limit, wait, rescue, trusted person). It waits. |
| `apply_config_change` | anyone, after the wait | Applies that change. |
| `cancel_config_change` | owner or trusted person | Cancels it. |
| `tighten_config(limit?, wait?)` | owner | Only tightens (lower limit and/or longer wait). Immediate. |

The daily window rolls 24 hours after it started, not at midnight.
`secure_all` increments `secure_nonce`. Requests created under the old nonce fail with `RequestVoided` even if the vault is filled again. An applied config change writes the values stored on the request, even if the owner tightened afterwards. Cancel the request if you no longer want it.

## Events

`VaultCreated`, `Deposited`, `SmallWithdrawal`, `WithdrawalRequested`, `WithdrawalCancelled`, `WithdrawalExecuted`, `SecureAllTriggered`, `ConfigChangeRequested`, `ConfigChangeApplied`, `ConfigChangeCancelled`, `ConfigTightened`.

## Error codes (6000+)

`NotOwner`, `NotOwnerOrGuardian`, `ZeroAmount`, `ExceedsDailyLimit`, `WaitNotElapsed`, `NotPending`, `RequestVoided`, `InvalidMint`, `InvalidTokenOwner`, `DestinationMismatch`, `InvalidDestination`, `InvalidWait`, `InvalidRescue`, `InvalidGuardian`, `EmptyChange`, `NotATightening`, `MathOverflow`, `InsufficientVaultBalance`.

## Invariants and the tests that pin them (`tests/awanta.ts`)

| # | Invariant | Tests |
|---|---|---|
| 1 | Funds leave only to the owner (within the limit), to a matured request's destination, or to rescue | "small withdrawal cannot target an account that is not the owner's"; "large withdrawal waits… fixed destination" (`DestinationMismatch`); "secure_all … only to the rescue account" (owner and guardian); "rescue account does not change without the wait" |
| 2 | Raising the limit, shortening the wait, or changing rescue or the trusted person always waits | "ATTACK: raising the limit and draining the same day fails"; "ATTACK: lowering the wait also waits"; "rescue account does not change without the wait"; "changing the guardian needs the wait" |
| 3 | Tightening is immediate | "tightening is immediate; loosening through tighten_config is refused" |
| 4 | The trusted person never creates withdrawals or changes rules | "guardian can cancel and secure, but cannot withdraw, request, or change rules"; "only the owner can create withdrawal requests"; "only the owner can request config changes" |
| 5 | `secure_all` is harmless if a stranger calls it | "secure_all by a stranger is refused"; "secure_all by the guardian … only to the rescue"; an attacker's destination returns `InvalidTokenOwner` |
| 6 | A stopped or executed request cannot run again | "a cancelled request is never executed"; a second execute returns `NotPending`; "requests created before secure_all stay void" |
| 7 | Mint, signer, and overflow checks | "anyone can deposit; wrong mint…"; "a rescue token account must hold the vault's mint"; "cannot execute more than the vault holds"; "zero amounts are rejected"; sums use `checked_*` |

Also covered: an instant withdrawal, a large withdrawal that waits, execute-before-time fails, a stopped request does not execute, and the window resets ("daily window resets after 24 h").

## Known risks

- No audit. Devnet only. The program is upgradeable by `7oasWmrojhJsL5B8fMs5oWWojQJaW5nmXUj4mpEUQw8A`.
- Whatever leaves inside the daily limit is gone if the owner's key is stolen. That is the design.
- If the rescue wallet is wrong, or its token account does not exist, `secure_all` fails. The web app creates that token account during onboarding.
- A large withdrawal targets one concrete token account. If that account is closed before execute, execute fails. The request can be cancelled and made again.
- A mint with a freeze authority (real USDC has one) could freeze the vault's token account. The program cannot prevent that. The devnet mint used here has no freeze authority.
