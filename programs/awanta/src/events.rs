use anchor_lang::prelude::*;

#[event]
pub struct VaultCreated {
    pub vault: Pubkey,
    pub owner: Pubkey,
    pub mint: Pubkey,
    pub rescue: Pubkey,
    pub guardian: Option<Pubkey>,
    pub daily_limit: u64,
    pub wait_seconds: i64,
}

#[event]
pub struct Deposited {
    pub vault: Pubkey,
    pub depositor: Pubkey,
    pub amount: u64,
}

#[event]
pub struct SmallWithdrawal {
    pub vault: Pubkey,
    pub amount: u64,
    pub spent_in_window: u64,
    pub timestamp: i64,
}

#[event]
pub struct WithdrawalRequested {
    pub vault: Pubkey,
    pub withdrawal: Pubkey,
    pub id: u64,
    pub amount: u64,
    pub destination: Pubkey,
    pub requested_at: i64,
    pub executable_at: i64,
}

#[event]
pub struct WithdrawalCancelled {
    pub vault: Pubkey,
    pub withdrawal: Pubkey,
    pub id: u64,
    pub amount: u64,
    pub cancelled_by: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct WithdrawalExecuted {
    pub vault: Pubkey,
    pub withdrawal: Pubkey,
    pub id: u64,
    pub amount: u64,
    pub destination: Pubkey,
    pub executed_by: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct SecureAllTriggered {
    pub vault: Pubkey,
    pub triggered_by: Pubkey,
    pub amount: u64,
    pub rescue: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct ConfigChangeRequested {
    pub vault: Pubkey,
    pub change: Pubkey,
    pub id: u64,
    pub new_daily_limit: Option<u64>,
    pub new_wait_seconds: Option<i64>,
    pub new_rescue: Option<Pubkey>,
    pub change_guardian: bool,
    pub new_guardian: Option<Pubkey>,
    pub requested_at: i64,
    pub executable_at: i64,
}

#[event]
pub struct ConfigChangeApplied {
    pub vault: Pubkey,
    pub change: Pubkey,
    pub id: u64,
    pub applied_by: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct ConfigChangeCancelled {
    pub vault: Pubkey,
    pub change: Pubkey,
    pub id: u64,
    pub cancelled_by: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct ConfigTightened {
    pub vault: Pubkey,
    pub daily_limit: u64,
    pub wait_seconds: i64,
    pub timestamp: i64,
}
