use anchor_lang::prelude::*;

use super::is_owner_or_guardian;
use crate::constants::*;
use crate::errors::AwantaError;
use crate::events::*;
use crate::state::*;

// --------------------------------------------------------- request_config_change

#[derive(Accounts)]
pub struct RequestConfigChange<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(
        mut,
        seeds = [VAULT_SEED, vault.owner.as_ref()],
        bump = vault.bump,
        has_one = owner @ AwantaError::NotOwner
    )]
    pub vault: Account<'info, Vault>,
    #[account(
        init,
        payer = owner,
        space = 8 + PendingConfigChange::INIT_SPACE,
        seeds = [CONFIG_SEED, vault.key().as_ref(), &vault.config_change_count.to_le_bytes()],
        bump
    )]
    pub config_change: Account<'info, PendingConfigChange>,
    pub system_program: Program<'info, System>,
}

pub fn request_config_change_handler(
    ctx: Context<RequestConfigChange>,
    params: ConfigParams,
) -> Result<()> {
    let vault_key = ctx.accounts.vault.key();
    validate_params(&params, &ctx.accounts.owner.key(), &vault_key)?;

    let now = Clock::get()?.unix_timestamp;
    let vault = &mut ctx.accounts.vault;
    let executable_at = now
        .checked_add(vault.wait_seconds)
        .ok_or(AwantaError::MathOverflow)?;
    let id = vault.config_change_count;
    vault.config_change_count = id.checked_add(1).ok_or(AwantaError::MathOverflow)?;

    let c = &mut ctx.accounts.config_change;
    c.vault = vault_key;
    c.id = id;
    c.new_daily_limit = params.daily_limit;
    c.new_wait_seconds = params.wait_seconds;
    c.new_rescue = params.rescue;
    c.change_guardian = params.change_guardian;
    c.new_guardian = params.guardian;
    c.requested_at = now;
    c.executable_at = executable_at;
    c.status = RequestStatus::Pending;
    c.secure_nonce = vault.secure_nonce;
    c.bump = ctx.bumps.config_change;

    emit!(ConfigChangeRequested {
        vault: vault_key,
        change: c.key(),
        id,
        new_daily_limit: c.new_daily_limit,
        new_wait_seconds: c.new_wait_seconds,
        new_rescue: c.new_rescue,
        change_guardian: c.change_guardian,
        new_guardian: c.new_guardian,
        requested_at: now,
        executable_at,
    });
    Ok(())
}

// ---------------------------------------------------------- apply_config_change

#[derive(Accounts)]
pub struct ApplyConfigChange<'info> {
    /// Anyone may apply once the wait is over.
    pub executor: Signer<'info>,
    #[account(
        mut,
        seeds = [VAULT_SEED, vault.owner.as_ref()],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,
    #[account(
        mut,
        seeds = [CONFIG_SEED, vault.key().as_ref(), &config_change.id.to_le_bytes()],
        bump = config_change.bump,
        has_one = vault
    )]
    pub config_change: Account<'info, PendingConfigChange>,
}

pub fn apply_config_change_handler(ctx: Context<ApplyConfigChange>) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    let vault = &mut ctx.accounts.vault;
    let c = &mut ctx.accounts.config_change;
    require!(c.status == RequestStatus::Pending, AwantaError::NotPending);
    require!(c.secure_nonce == vault.secure_nonce, AwantaError::RequestVoided);
    require!(now >= c.executable_at, AwantaError::WaitNotElapsed);

    let vault_key = vault.key();
    let params = ConfigParams {
        daily_limit: c.new_daily_limit,
        wait_seconds: c.new_wait_seconds,
        rescue: c.new_rescue,
        change_guardian: c.change_guardian,
        guardian: c.new_guardian,
    };
    validate_params(&params, &vault.owner, &vault_key)?;

    if let Some(limit) = params.daily_limit {
        vault.daily_limit = limit;
    }
    if let Some(wait) = params.wait_seconds {
        vault.wait_seconds = wait;
    }
    if let Some(rescue) = params.rescue {
        vault.rescue = rescue;
    }
    if params.change_guardian {
        vault.guardian = params.guardian;
    }
    c.status = RequestStatus::Done;

    emit!(ConfigChangeApplied {
        vault: vault_key,
        change: c.key(),
        id: c.id,
        applied_by: ctx.accounts.executor.key(),
        timestamp: now,
    });
    Ok(())
}

// --------------------------------------------------------- cancel_config_change

#[derive(Accounts)]
pub struct CancelConfigChange<'info> {
    pub authority: Signer<'info>,
    #[account(
        seeds = [VAULT_SEED, vault.owner.as_ref()],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,
    #[account(
        mut,
        seeds = [CONFIG_SEED, vault.key().as_ref(), &config_change.id.to_le_bytes()],
        bump = config_change.bump,
        has_one = vault
    )]
    pub config_change: Account<'info, PendingConfigChange>,
}

pub fn cancel_config_change_handler(ctx: Context<CancelConfigChange>) -> Result<()> {
    require!(
        is_owner_or_guardian(&ctx.accounts.vault, &ctx.accounts.authority.key()),
        AwantaError::NotOwnerOrGuardian
    );
    let c = &mut ctx.accounts.config_change;
    require!(c.status == RequestStatus::Pending, AwantaError::NotPending);
    c.status = RequestStatus::Cancelled;
    emit!(ConfigChangeCancelled {
        vault: ctx.accounts.vault.key(),
        change: c.key(),
        id: c.id,
        cancelled_by: ctx.accounts.authority.key(),
        timestamp: Clock::get()?.unix_timestamp,
    });
    Ok(())
}

// ----------------------------------------------------------------- tighten_config

#[derive(Accounts)]
pub struct TightenConfig<'info> {
    pub owner: Signer<'info>,
    #[account(
        mut,
        seeds = [VAULT_SEED, vault.owner.as_ref()],
        bump = vault.bump,
        has_one = owner @ AwantaError::NotOwner
    )]
    pub vault: Account<'info, Vault>,
}

/// Immediate changes, only in the stricter direction: lower limit and/or longer wait.
pub fn tighten_config_handler(
    ctx: Context<TightenConfig>,
    new_daily_limit: Option<u64>,
    new_wait_seconds: Option<i64>,
) -> Result<()> {
    require!(
        new_daily_limit.is_some() || new_wait_seconds.is_some(),
        AwantaError::EmptyChange
    );
    let vault = &mut ctx.accounts.vault;
    if let Some(limit) = new_daily_limit {
        require!(limit < vault.daily_limit, AwantaError::NotATightening);
        vault.daily_limit = limit;
    }
    if let Some(wait) = new_wait_seconds {
        validate_wait(wait)?;
        require!(wait > vault.wait_seconds, AwantaError::NotATightening);
        vault.wait_seconds = wait;
    }
    emit!(ConfigTightened {
        vault: vault.key(),
        daily_limit: vault.daily_limit,
        wait_seconds: vault.wait_seconds,
        timestamp: Clock::get()?.unix_timestamp,
    });
    Ok(())
}
