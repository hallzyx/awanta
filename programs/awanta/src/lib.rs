//! Awanta: a vault where small withdrawals are instant and large ones wait.
//! See `programs/awanta/README.md` for the account model and invariants.

use anchor_lang::prelude::*;

pub mod constants;
pub mod errors;
pub mod events;
pub mod instructions;
pub mod state;

pub use constants::*;
pub use errors::AwantaError;
pub use instructions::*;
pub use state::*;

// Local placeholder ID (its keypair lives in the git-ignored target/deploy/).
// Replace with the real devnet ID after `anchor keys sync` / deploy.
declare_id!("ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3");

#[program]
pub mod awanta {
    use super::*;

    pub fn create_vault(
        ctx: Context<CreateVault>,
        daily_limit: u64,
        wait_seconds: i64,
        rescue: Pubkey,
        guardian: Option<Pubkey>,
    ) -> Result<()> {
        create_vault_handler(ctx, daily_limit, wait_seconds, rescue, guardian)
    }

    pub fn deposit(ctx: Context<Deposit>, amount: u64) -> Result<()> {
        deposit_handler(ctx, amount)
    }

    pub fn withdraw_small(ctx: Context<WithdrawSmall>, amount: u64) -> Result<()> {
        withdraw_small_handler(ctx, amount)
    }

    pub fn request_withdrawal(ctx: Context<RequestWithdrawal>, amount: u64) -> Result<()> {
        request_withdrawal_handler(ctx, amount)
    }

    pub fn execute_withdrawal(ctx: Context<ExecuteWithdrawal>) -> Result<()> {
        execute_withdrawal_handler(ctx)
    }

    pub fn cancel_withdrawal(ctx: Context<CancelWithdrawal>) -> Result<()> {
        cancel_withdrawal_handler(ctx)
    }

    pub fn secure_all(ctx: Context<SecureAll>) -> Result<()> {
        secure_all_handler(ctx)
    }

    pub fn request_config_change(
        ctx: Context<RequestConfigChange>,
        params: ConfigParams,
    ) -> Result<()> {
        request_config_change_handler(ctx, params)
    }

    pub fn apply_config_change(ctx: Context<ApplyConfigChange>) -> Result<()> {
        apply_config_change_handler(ctx)
    }

    pub fn cancel_config_change(ctx: Context<CancelConfigChange>) -> Result<()> {
        cancel_config_change_handler(ctx)
    }

    pub fn tighten_config(
        ctx: Context<TightenConfig>,
        new_daily_limit: Option<u64>,
        new_wait_seconds: Option<i64>,
    ) -> Result<()> {
        tighten_config_handler(ctx, new_daily_limit, new_wait_seconds)
    }
}
