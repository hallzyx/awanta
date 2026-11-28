use anchor_lang::prelude::*;
use anchor_spl::token::{Token, TokenAccount};

use super::{is_owner_or_guardian, transfer_from_vault};
use crate::constants::*;
use crate::errors::AwantaError;
use crate::events::*;
use crate::state::*;

// ------------------------------------------------------------ request_withdrawal

#[derive(Accounts)]
pub struct RequestWithdrawal<'info> {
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
        space = 8 + PendingWithdrawal::INIT_SPACE,
        seeds = [WITHDRAWAL_SEED, vault.key().as_ref(), &vault.withdrawal_count.to_le_bytes()],
        bump
    )]
    pub withdrawal: Account<'info, PendingWithdrawal>,
    /// Destination token account; fixed in the request and never changeable afterwards.
    #[account(constraint = destination.mint == vault.mint @ AwantaError::InvalidMint)]
    pub destination: Account<'info, TokenAccount>,
    pub system_program: Program<'info, System>,
}

pub fn request_withdrawal_handler(ctx: Context<RequestWithdrawal>, amount: u64) -> Result<()> {
    require!(amount > 0, AwantaError::ZeroAmount);
    let vault_key = ctx.accounts.vault.key();
    // A request can never target the vault's own token account.
    let vault_ata = anchor_spl::associated_token::get_associated_token_address(
        &vault_key,
        &ctx.accounts.vault.mint,
    );
    require!(
        ctx.accounts.destination.key() != vault_ata,
        AwantaError::InvalidDestination
    );

    let now = Clock::get()?.unix_timestamp;
    let vault = &mut ctx.accounts.vault;
    let executable_at = now
        .checked_add(vault.wait_seconds)
        .ok_or(AwantaError::MathOverflow)?;
    let id = vault.withdrawal_count;
    vault.withdrawal_count = id.checked_add(1).ok_or(AwantaError::MathOverflow)?;

    let w = &mut ctx.accounts.withdrawal;
    w.vault = vault_key;
    w.id = id;
    w.amount = amount;
    w.destination = ctx.accounts.destination.key();
    w.requested_at = now;
    w.executable_at = executable_at;
    w.status = RequestStatus::Pending;
    w.secure_nonce = vault.secure_nonce;
    w.bump = ctx.bumps.withdrawal;

    emit!(WithdrawalRequested {
        vault: vault_key,
        withdrawal: w.key(),
        id,
        amount,
        destination: w.destination,
        requested_at: now,
        executable_at,
    });
    Ok(())
}

// ------------------------------------------------------------ execute_withdrawal

#[derive(Accounts)]
pub struct ExecuteWithdrawal<'info> {
    /// Anyone may execute once the wait is over; only pays the fee.
    pub executor: Signer<'info>,
    #[account(
        seeds = [VAULT_SEED, vault.owner.as_ref()],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,
    #[account(
        mut,
        seeds = [WITHDRAWAL_SEED, vault.key().as_ref(), &withdrawal.id.to_le_bytes()],
        bump = withdrawal.bump,
        has_one = vault
    )]
    pub withdrawal: Account<'info, PendingWithdrawal>,
    #[account(
        mut,
        associated_token::mint = vault.mint,
        associated_token::authority = vault
    )]
    pub vault_token: Account<'info, TokenAccount>,
    #[account(
        mut,
        address = withdrawal.destination @ AwantaError::DestinationMismatch,
        constraint = destination.mint == vault.mint @ AwantaError::InvalidMint
    )]
    pub destination: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

pub fn execute_withdrawal_handler(ctx: Context<ExecuteWithdrawal>) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    let w = &mut ctx.accounts.withdrawal;
    require!(w.status == RequestStatus::Pending, AwantaError::NotPending);
    require!(
        w.secure_nonce == ctx.accounts.vault.secure_nonce,
        AwantaError::RequestVoided
    );
    require!(now >= w.executable_at, AwantaError::WaitNotElapsed);
    require!(
        ctx.accounts.destination.key() != ctx.accounts.vault_token.key(),
        AwantaError::InvalidDestination
    );

    // Effects before interaction: the request can never run twice.
    w.status = RequestStatus::Done;
    let amount = w.amount;
    let (id, w_key, dest) = (w.id, w.key(), w.destination);

    transfer_from_vault(
        &ctx.accounts.vault,
        &ctx.accounts.vault_token,
        &ctx.accounts.destination,
        &ctx.accounts.token_program,
        amount,
    )?;
    emit!(WithdrawalExecuted {
        vault: ctx.accounts.vault.key(),
        withdrawal: w_key,
        id,
        amount,
        destination: dest,
        executed_by: ctx.accounts.executor.key(),
        timestamp: now,
    });
    Ok(())
}

// ------------------------------------------------------------- cancel_withdrawal

#[derive(Accounts)]
pub struct CancelWithdrawal<'info> {
    pub authority: Signer<'info>,
    #[account(
        seeds = [VAULT_SEED, vault.owner.as_ref()],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,
    #[account(
        mut,
        seeds = [WITHDRAWAL_SEED, vault.key().as_ref(), &withdrawal.id.to_le_bytes()],
        bump = withdrawal.bump,
        has_one = vault
    )]
    pub withdrawal: Account<'info, PendingWithdrawal>,
}

pub fn cancel_withdrawal_handler(ctx: Context<CancelWithdrawal>) -> Result<()> {
    require!(
        is_owner_or_guardian(&ctx.accounts.vault, &ctx.accounts.authority.key()),
        AwantaError::NotOwnerOrGuardian
    );
    let w = &mut ctx.accounts.withdrawal;
    require!(w.status == RequestStatus::Pending, AwantaError::NotPending);
    w.status = RequestStatus::Cancelled;
    emit!(WithdrawalCancelled {
        vault: ctx.accounts.vault.key(),
        withdrawal: w.key(),
        id: w.id,
        amount: w.amount,
        cancelled_by: ctx.accounts.authority.key(),
        timestamp: Clock::get()?.unix_timestamp,
    });
    Ok(())
}
