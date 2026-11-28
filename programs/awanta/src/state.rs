use anchor_lang::prelude::*;

use crate::constants::*;
use crate::errors::AwantaError;

#[account]
#[derive(InitSpace)]
pub struct Vault {
    pub owner: Pubkey,
    pub mint: Pubkey,
    /// Optional trusted person: may only cancel requests and "secure all".
    pub guardian: Option<Pubkey>,
    /// Wallet that receives everything on "secure all" (owner of the destination token account).
    pub rescue: Pubkey,
    /// Max amount (base units) that can leave instantly per window.
    pub daily_limit: u64,
    /// Waiting period (seconds) for large withdrawals and for loosening changes.
    pub wait_seconds: i64,
    pub window_start: i64,
    pub spent_in_window: u64,
    /// Next withdrawal request id.
    pub withdrawal_count: u64,
    /// Next config change request id.
    pub config_change_count: u64,
    /// Bumped by `secure_all`; requests created under an older nonce are void.
    pub secure_nonce: u32,
    pub created_at: i64,
    pub bump: u8,
}

impl Vault {
    /// Starts a fresh window if the current one has expired.
    pub fn roll_window(&mut self, now: i64) -> Result<()> {
        let elapsed = now
            .checked_sub(self.window_start)
            .ok_or(AwantaError::MathOverflow)?;
        if elapsed >= WINDOW_SECONDS {
            self.window_start = now;
            self.spent_in_window = 0;
        }
        Ok(())
    }

    /// Instant amount still available in the current window (call after `roll_window`).
    pub fn remaining_today(&self) -> u64 {
        self.daily_limit.saturating_sub(self.spent_in_window)
    }
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum RequestStatus {
    Pending,
    /// Executed (withdrawal) or applied (config change).
    Done,
    Cancelled,
}

#[account]
#[derive(InitSpace)]
pub struct PendingWithdrawal {
    pub vault: Pubkey,
    pub id: u64,
    pub amount: u64,
    /// Token account fixed at request time.
    pub destination: Pubkey,
    pub requested_at: i64,
    pub executable_at: i64,
    pub status: RequestStatus,
    pub secure_nonce: u32,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct PendingConfigChange {
    pub vault: Pubkey,
    pub id: u64,
    pub new_daily_limit: Option<u64>,
    pub new_wait_seconds: Option<i64>,
    pub new_rescue: Option<Pubkey>,
    pub change_guardian: bool,
    pub new_guardian: Option<Pubkey>,
    pub requested_at: i64,
    pub executable_at: i64,
    pub status: RequestStatus,
    pub secure_nonce: u32,
    pub bump: u8,
}

/// Values a loosening change may carry. Absent fields stay as they are.
#[derive(AnchorSerialize, AnchorDeserialize, Clone, Debug)]
pub struct ConfigParams {
    pub daily_limit: Option<u64>,
    pub wait_seconds: Option<i64>,
    pub rescue: Option<Pubkey>,
    /// When true, the guardian is replaced by `guardian` (None removes it).
    pub change_guardian: bool,
    pub guardian: Option<Pubkey>,
}

pub fn validate_wait(wait_seconds: i64) -> Result<()> {
    require!(
        (MIN_WAIT_SECONDS..=MAX_WAIT_SECONDS).contains(&wait_seconds),
        AwantaError::InvalidWait
    );
    Ok(())
}

pub fn validate_rescue(rescue: &Pubkey, vault: &Pubkey) -> Result<()> {
    require!(
        *rescue != Pubkey::default() && rescue != vault,
        AwantaError::InvalidRescue
    );
    Ok(())
}

pub fn validate_guardian(guardian: &Option<Pubkey>, owner: &Pubkey, vault: &Pubkey) -> Result<()> {
    if let Some(g) = guardian {
        require!(
            *g != Pubkey::default() && g != owner && g != vault,
            AwantaError::InvalidGuardian
        );
    }
    Ok(())
}

pub fn validate_params(p: &ConfigParams, owner: &Pubkey, vault: &Pubkey) -> Result<()> {
    require!(
        p.daily_limit.is_some()
            || p.wait_seconds.is_some()
            || p.rescue.is_some()
            || p.change_guardian,
        AwantaError::EmptyChange
    );
    if let Some(w) = p.wait_seconds {
        validate_wait(w)?;
    }
    if let Some(r) = &p.rescue {
        validate_rescue(r, vault)?;
    }
    if p.change_guardian {
        validate_guardian(&p.guardian, owner, vault)?;
    }
    Ok(())
}
