//! Shared constants for the Awanta program.

/// PDA seed for `Vault` accounts: `["vault", owner]`.
pub const VAULT_SEED: &[u8] = b"vault";
/// PDA seed for `PendingWithdrawal` accounts: `["wd", vault, id_le_bytes]`.
pub const WITHDRAWAL_SEED: &[u8] = b"wd";
/// PDA seed for `PendingConfigChange` accounts: `["cfg", vault, id_le_bytes]`.
pub const CONFIG_SEED: &[u8] = b"cfg";

/// Length of the daily spending window, in seconds (24 h).
pub const WINDOW_SECONDS: i64 = 86_400;
/// Smallest allowed waiting period, in seconds. 60 s is "Practice mode".
pub const MIN_WAIT_SECONDS: i64 = 60;
/// Largest allowed waiting period, in seconds (30 days).
pub const MAX_WAIT_SECONDS: i64 = 30 * 86_400;
