use anchor_lang::prelude::*;
use anchor_spl::associated_token::AssociatedToken;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};

use super::transfer_from_vault;
use crate::constants::*;
use crate::errors::AwantaError;
use crate::events::*;
use crate::state::*;

// ---------------------------------------------------------------- create_vault

#[derive(Accounts)]
pub struct CreateVault<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    pub mint: Account<'info, Mint>,
    #[account(
        init,
        payer = owner,
        space = 8 + Vault::INIT_SPACE,
        seeds = [VAULT_SEED, owner.key().as_ref()],
        bump
    )]
    pub vault: Account<'info, Vault>,
    #[account(
        init,
        payer = owner,
        associated_token::mint = mint,
        associated_token::authority = vault
    )]
    pub vault_token: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

pub fn create_vault_handler(
    ctx: Context<CreateVault>,
    daily_limit: u64,
    wait_seconds: i64,
    rescue: Pubkey,
    guardian: Option<Pubkey>,
) -> Result<()> {
    let owner = ctx.accounts.owner.key();
    let vault_key = ctx.accounts.vault.key();
    validate_wait(wait_seconds)?;
    validate_rescue(&rescue, &vault_key)?;
    validate_guardian(&guardian, &owner, &vault_key)?;

    let now = Clock::get()?.unix_timestamp;
    let vault = &mut ctx.accounts.vault;
    vault.owner = owner;
    vault.mint = ctx.accounts.mint.key();
    vault.guardian = guardian;
    vault.rescue = rescue;
    vault.daily_limit = daily_limit;
    vault.wait_seconds = wait_seconds;
    vault.window_start = now;
    vault.spent_in_window = 0;
    vault.withdrawal_count = 0;
    vault.config_change_count = 0;
    vault.secure_nonce = 0;
    vault.created_at = now;
    vault.bump = ctx.bumps.vault;

    emit!(VaultCreated {
        vault: vault_key,
        owner,
        mint: vault.mint,
        rescue,
        guardian,
        daily_limit,
        wait_seconds,
    });
    Ok(())
}

// --------------------------------------------------------------------- deposit

#[derive(Accounts)]
pub struct Deposit<'info> {
    pub depositor: Signer<'info>,
    #[account(
        seeds = [VAULT_SEED, vault.owner.as_ref()],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,
    #[account(
        mut,
        associated_token::mint = vault.mint,
        associated_token::authority = vault
    )]
    pub vault_token: Account<'info, TokenAccount>,
    #[account(
        mut,
        constraint = depositor_token.mint == vault.mint @ AwantaError::InvalidMint,
        constraint = depositor_token.owner == depositor.key() @ AwantaError::InvalidTokenOwner
    )]
    pub depositor_token: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

pub fn deposit_handler(ctx: Context<Deposit>, amount: u64) -> Result<()> {
    require!(amount > 0, AwantaError::ZeroAmount);
    token::transfer(
        CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.depositor_token.to_account_info(),
                to: ctx.accounts.vault_token.to_account_info(),
                authority: ctx.accounts.depositor.to_account_info(),
            },
        ),
        amount,
    )?;
    emit!(Deposited {
        vault: ctx.accounts.vault.key(),
        depositor: ctx.accounts.depositor.key(),
        amount,
    });
    Ok(())
}

// ---------------------------------------------------------------- withdraw_small

#[derive(Accounts)]
pub struct WithdrawSmall<'info> {
    pub owner: Signer<'info>,
    #[account(
        mut,
        seeds = [VAULT_SEED, vault.owner.as_ref()],
        bump = vault.bump,
        has_one = owner @ AwantaError::NotOwner
    )]
    pub vault: Account<'info, Vault>,
    #[account(
        mut,
        associated_token::mint = vault.mint,
        associated_token::authority = vault
    )]
    pub vault_token: Account<'info, TokenAccount>,
    /// Must belong to the owner: small withdrawals can only go to the owner.
    #[account(
        mut,
        constraint = owner_token.mint == vault.mint @ AwantaError::InvalidMint,
        constraint = owner_token.owner == owner.key() @ AwantaError::InvalidTokenOwner
    )]
    pub owner_token: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

pub fn withdraw_small_handler(ctx: Context<WithdrawSmall>, amount: u64) -> Result<()> {
    require!(amount > 0, AwantaError::ZeroAmount);
    let now = Clock::get()?.unix_timestamp;
    let vault = &mut ctx.accounts.vault;
    vault.roll_window(now)?;
    require!(
        amount <= vault.remaining_today(),
        AwantaError::ExceedsDailyLimit
    );
    vault.spent_in_window = vault
        .spent_in_window
        .checked_add(amount)
        .ok_or(AwantaError::MathOverflow)?;

    let vault = &ctx.accounts.vault;
    transfer_from_vault(
        vault,
        &ctx.accounts.vault_token,
        &ctx.accounts.owner_token,
        &ctx.accounts.token_program,
        amount,
    )?;
    emit!(SmallWithdrawal {
        vault: vault.key(),
        amount,
        spent_in_window: vault.spent_in_window,
        timestamp: now,
    });
    Ok(())
}
