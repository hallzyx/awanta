# Rules

The program is the source of the rules. The app displays them. This page is the rules in one place, including the one place the current web client deliberately does not pass the preset's hours to the chain.

## Presets

Defined in `app/src/lib/presets.ts`. The daily limits are written on-chain as `daily_limit`. Amounts are USDC (the mint has 6 decimals; the program stores base units).

| Preset | Id | Instant limit per 24 h window | Safety wait the person chose |
|---|---|---|---|
| Calm | `tranquilo` | 100 USDC | 12 hours |
| Balanced | `equilibrado` | 30 USDC | 24 hours |
| Strict | `estricto` | 10 USDC | 72 hours |

The daily window is 86,400 seconds from `window_start`, not a calendar day. When that time has passed, `spent_in_window` resets to zero the next time an instant withdrawal is attempted (`Vault::roll_window`).

What can still leave instantly today is `min(daily_limit - spent_in_window, vault balance - amounts already reserved by pending withdrawals)`. The home screen's "what you risk today" is the instant remainder: that is the most an attacker who has the owner's key can take without waiting.

## Where money is allowed to go

1. **Instant withdrawal** (`withdraw_small`). Owner only. The destination token account's owner must be the owner of the vault. Amount must be greater than zero and no more than `remaining_today`. It counts against the window immediately.
2. **Large withdrawal** (`request_withdrawal`, later `execute_withdrawal`). Owner creates it. The destination is one token account, fixed on the request. It cannot be the vault's own ATA. After `executable_at`, anyone may execute it, and the tokens can only go to that stored destination. Executing twice fails with `NotPending`. Executing early fails with `WaitNotElapsed`.
3. **Secure everything** (`secure_all`). Owner or trusted person. The destination token account's owner must be `vault.rescue`. The whole balance moves. There is no other destination the instruction will accept.

Nothing else can sign for the vault's token account. The PDA is the authority, and the program signs with the vault seeds.

## The safety wait, and the two clocks

The program stores `wait_seconds` on the vault. Legal values are 60 seconds through 30 days (`MIN_WAIT_SECONDS`, `MAX_WAIT_SECONDS` in `programs/awanta/src/constants.rs`). A large withdrawal sets:

```text
executable_at = clock.unix_timestamp + vault.wait_seconds
```

The chain will not move the tokens before that timestamp. That part is not a display trick.

The current web client, in `AnchorVaultClient.createVault`, passes:

```text
daily_limit  = the preset's limit (100, 30, or 10 USDC)
wait_seconds = 60
```

Sixty seconds is the minimum the program accepts. It is there so a reviewer can request a large withdrawal, watch the alert, stop it or let it send, and finish inside a demo. The preset's 12, 24, or 72 hours are **not** written into `wait_seconds` by this client.

The screen still shows the preset's wait. `app/src/lib/countdown.ts` scales the remaining time:

```text
shown = presetSeconds * (chainSecondsLeft / chainWaitSeconds)
```

`chainWaitSeconds` is `executable_at - requested_at` (60 for a vault this client created). `presetSeconds` is 12, 24, or 72 hours. The shown clock starts at the preset and hits `00:00:00` at the same moment the program flips to "you may execute". If a vault was created with a real wait equal to the preset, the factor is 1 and the clock is the chain clock.

So:

- The **limit** on a new vault is the limit the person picked. An instant withdrawal above it fails on-chain.
- The **wait the program enforces** on a vault created by this app is 60 seconds.
- The **wait the screen prints** is the preset, compressed onto those 60 seconds.
- A different client can call `create_vault` with `wait_seconds = 24 * 3600`. The program will enforce 24 hours. This UI's scaling would then show 24 hours at normal speed, because the factor becomes 1.

Do not describe the on-screen 24 hours as the devnet constraint. The constraint is `executable_at`.

## Asymmetric rule changes

Tightening is safe to do immediately, because it only reduces what an attacker can take. Loosening is the attack (raise the limit, shorten the wait, point rescue at yourself, replace the trusted person), so it has to wait.

| Change | Instruction | When it takes effect |
|---|---|---|
| Lower `daily_limit`, raise `wait_seconds`, or both | `tighten_config` | Immediately. A looser value is rejected with `NotATightening`. |
| Raise the limit, lower the wait, change `rescue`, set or clear `guardian` | `request_config_change`, then `apply_config_change` | After the same `wait_seconds`. Anyone can apply it once it is due. Owner or trusted person can cancel it. |
| Empty change | — | `EmptyChange` |

`apply_config_change` writes the values stored on the request, even if the owner tightened the live vault in between. If the loosening is no longer wanted, cancel it.

## Trusted person

Optional. Stored as `guardian: Option<Pubkey>`.

They may:

- `cancel_withdrawal`
- `cancel_config_change`
- `secure_all`

They may not:

- `withdraw_small`
- `request_withdrawal`
- `request_config_change`
- `tighten_config`
- `create_vault` for someone else's vault

A stranger who calls `secure_all` gets `NotOwnerOrGuardian`. A trusted person who tries to aim `secure_all` at their own token account gets `InvalidTokenOwner`, because the destination must be owned by `vault.rescue`.

## Secure nonce

Every withdrawal request and every config-change request stores `secure_nonce`, copied from the vault at creation. `secure_all` increments the vault's nonce first, then moves the tokens. Later, execute and apply compare the two nonces. A mismatch is `RequestVoided`. Filling the vault again does not revive those requests.

Pending requests are not closed. They stay on-chain so the request itself remains a public record. Rent is not reclaimed. That is intentional.

## What "stop" does and does not do

Stop (`cancel_withdrawal`) marks that one request `Cancelled`. The tokens never left the vault, so they stay there, still under the same rules. It does not freeze the owner's key. It does not reverse an instant withdrawal that already landed. It does not move funds to rescue. That last action is separate, on purpose: the first button in an alert is "stop", and emptying the vault is a second, slower gesture (press and hold on `/app/safety`).
