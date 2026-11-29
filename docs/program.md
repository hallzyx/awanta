# The program

Anchor 0.32 program at `programs/awanta`. The short reference that matches the source, including the test names, is also `programs/awanta/README.md`. This page is the map. If the two ever drift, the Rust and `tests/awanta.ts` win.

## Identity

| | |
|---|---|
| Program id | `ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3` |
| Cluster | Devnet |
| Loader | Upgradeable BPF loader |
| Program data | `G8pLnTFqWfu9zFWtkruFYamGZhcdPHGmgKx4cJ6DvEeP` |
| Upgrade authority | `7oasWmrojhJsL5B8fMs5oWWojQJaW5nmXUj4mpEUQw8A` |
| Declared in | `declare_id!` in `programs/awanta/src/lib.rs` |

The authority keypair is not committed. Anyone reviewing the guarantee should treat "upgradeable" as load-bearing: the bytecode on devnet can be replaced by that key. The 30 tests lock the source in this repository. They do not lock the bytes currently deployed, beyond the id matching.

## Layout

```text
programs/awanta/src/
  lib.rs                 instruction entrypoints
  state.rs               Vault, PendingWithdrawal, PendingConfigChange, ConfigParams
  constants.rs           seeds, 24h window, min and max wait
  errors.rs              AwantaError, codes 6000+
  events.rs
  instructions/
    vault_ops.rs         create_vault, deposit, withdraw_small
    withdrawals.rs       request, execute, cancel
    secure.rs            secure_all
    config.rs            request, apply, cancel, tighten
```

## Accounts

### `Vault` — seeds `["vault", owner]`

| Field | Role |
|---|---|
| `owner` | The only key that can withdraw, request, or change rules |
| `mint` | The token this vault holds. The app uses the test USDC mint. |
| `guardian` | Optional trusted person |
| `rescue` | Wallet that receives `secure_all`. Not a token account. |
| `daily_limit` | Base units that may leave instantly per window |
| `wait_seconds` | Added to `now` for large withdrawals and for loosening changes |
| `window_start`, `spent_in_window` | The rolling 24 h window |
| `withdrawal_count`, `config_change_count` | Next ids. Also the PDA seeds. |
| `secure_nonce` | Bumped by `secure_all`. Old requests carry the previous value. |
| `bump` | PDA bump, stored so later instructions do not re-derive it |

The vault's tokens sit in the associated token account of this PDA. The program signs for it with the vault seeds.

### `PendingWithdrawal` — seeds `["wd", vault, id_le]`

`amount`, `destination` (a token account pubkey, immutable), `requested_at`, `executable_at`, `status` (`Pending`, `Done`, `Cancelled`), `secure_nonce`.

### `PendingConfigChange` — seeds `["cfg", vault, id_le]`

Optional `new_daily_limit`, `new_wait_seconds`, `new_rescue`, and a `change_guardian` flag plus `new_guardian` so "remove the trusted person" is different from "leave the trusted person alone". Same status and nonce fields as a withdrawal.

Requests are never closed. The account stays, rent and all, as a public record of what was asked.

## Instructions

| Instruction | Signer | Effect |
|---|---|---|
| `create_vault` | owner | Creates the PDA and its ATA. Wait must be in `[60, 30 days]`. Rescue cannot be the default pubkey or the vault itself. Guardian, if set, cannot be the owner or the vault. |
| `deposit` | depositor | Moves `amount` of the mint into the vault. |
| `withdraw_small` | owner | Rolls the window, checks `remaining_today`, transfers to a token account **owned by the owner**. |
| `request_withdrawal` | owner | Creates the request. Destination must match the mint and must not be the vault's own ATA. `executable_at = now + wait_seconds`. Does not move tokens. |
| `execute_withdrawal` | anyone | After `executable_at`, status still pending, nonce still current, destination account is the one stored. Transfers. Status `Done`. |
| `cancel_withdrawal` | owner or guardian | Status `Cancelled`. |
| `secure_all` | owner or guardian | Increments `secure_nonce`, then transfers the full balance to a token account owned by `rescue`. |
| `request_config_change` | owner | Stores a loosening change. At least one field must change. |
| `apply_config_change` | anyone | After the wait, writes those stored values onto the vault. |
| `cancel_config_change` | owner or guardian | Status `Cancelled`. |
| `tighten_config` | owner | Lowers the limit, raises the wait, or both. Immediate. A looser pair is `NotATightening`. |

`apply_config_change` does not re-check "is this still a loosening compared with the vault right now?". It applies the snapshot on the request. Tightening the live vault does not cancel a pending loosening. Cancel the request if you no longer want it.

## Errors

Anchor codes start at 6000. The messages in `errors.rs` are the ones simulation returns to the app.

| Code | Name | When |
|---|---|---|
| 6000 | `NotOwner` | A non-owner called an owner-only instruction |
| 6001 | `NotOwnerOrGuardian` | A stranger called cancel or `secure_all` |
| 6002 | `ZeroAmount` | Amount was 0 |
| 6003 | `ExceedsDailyLimit` | Instant withdrawal above the window remainder |
| 6004 | `WaitNotElapsed` | Execute or apply before `executable_at` |
| 6005 | `NotPending` | Already executed, applied, or cancelled |
| 6006 | `RequestVoided` | `secure_nonce` moved on after the request was created |
| 6007 | `InvalidMint` | Token account is some other mint |
| 6008 | `InvalidTokenOwner` | Instant destination is not the owner's, or rescue destination is not `rescue`'s |
| 6009 | `DestinationMismatch` | Execute was handed a different token account than the request stored |
| 6010 | `InvalidDestination` | A withdrawal targeted the vault's own ATA |
| 6011 | `InvalidWait` | Outside 60 seconds … 30 days |
| 6012 | `InvalidRescue` | Empty or the vault itself |
| 6013 | `InvalidGuardian` | Empty, the owner, or the vault |
| 6014 | `EmptyChange` | Config request changed nothing |
| 6015 | `NotATightening` | `tighten_config` was asked to loosen |
| 6016 | `MathOverflow` | A `checked_*` failed |
| 6017 | `InsufficientVaultBalance` | Execute asked for more than the vault holds |

## Events

`VaultCreated`, `Deposited`, `SmallWithdrawal`, `WithdrawalRequested`, `WithdrawalCancelled`, `WithdrawalExecuted`, `SecureAllTriggered`, `ConfigChangeRequested`, `ConfigChangeApplied`, `ConfigChangeCancelled`, `ConfigTightened`.

The bot subscribes to logs and switches on the event name. The payload carries the vault PDA in `vault`, which is also the key the bot uses to find chats. See [alerts.md](alerts.md).

## Tests

`npm test` at the repository root runs `tests/awanta.ts`: 30 tests, LiteSVM, no validator. `npm run build:test` compiles SBPF v0 because `litesvm@0.8.0` cannot load the v3 artifact that current Agave emits. The clock is advanced with `svm.setClock`, so a 24-hour window is a few lines, not a day.

The tests are named after the attacks they refuse. The table in `programs/awanta/README.md` maps each invariant to those names. The seven invariants, in short:

1. Funds leave only to the owner (inside the limit), to a matured request's fixed destination, or to rescue.
2. Raising the limit, shortening the wait, or changing rescue or the trusted person always waits.
3. Tightening is immediate, and `tighten_config` cannot be used to loosen.
4. The trusted person cannot withdraw, request, or change rules.
5. `secure_all` from a stranger fails, and even the trusted person cannot aim it at themselves.
6. A cancelled or executed request cannot be executed again, and requests from before `secure_all` stay void.
7. Wrong mint, zero amounts, and overflow are rejected. Arithmetic uses checked operations.

## Design choices a reviewer will ask about

- **One vault per owner.** The seed is the owner pubkey. A second `create_vault` for the same wallet fails because the PDA already exists.
- **Instant withdrawals cannot be redirected.** The constraint is `owner_token.owner == owner`, not "any address the owner pastes". A stolen key can still drain today's limit back to a token account of that same key. It cannot, in one instant instruction, pay a third party. A third party is a large withdrawal, which waits.
- **Execute is permissionless after the wait.** The destination is already fixed, so the person who pays the fee cannot steal the funds. This is what lets the owner send from a second device, and what lets a helper submit once the owner has agreed by waiting.
- **Rent is left on requests.** Closing them would delete the public record the receipt points at.
- **The test mint has no freeze authority.** Real USDC does. A freeze of the vault's ATA would trap the balance. The program cannot stop that. It is called out here so it is not discovered as a surprise.
