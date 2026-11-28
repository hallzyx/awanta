use anchor_lang::prelude::*;
use anchor_spl::token::{Token, TokenAccount};

use super::{is_owner_or_guardian, transfer_from_vault};
use crate::constants::VAULT_SEED;
use crate::errors::AwantaError;
use crate::events::*;
use crate::state::*;

#[derive(Accounts)]
pub struct SecureAll<'info> {
    pub authority: Signer<'info>,
    #[account(
        mut,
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
    /// Token account of the pre-registered rescue wallet. No other destination is possible.
    #[account(
        mut,
        constraint = rescue_token.mint == vault.mint @ AwantaError::InvalidMint,
        constraint = rescue_token.owner == vault.rescue @ AwantaError::InvalidTokenOwner
    )]
    pub rescue_token: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

pub fn secure_all_handler(ctx: Context<SecureAll>) -> Result<()> {
    require!(
        is_owner_or_guardian(&ctx.accounts.vault, &ctx.accounts.authority.key()),
        AwantaError::NotOwnerOrGuardian
    );
    let now = Clock::get()?.unix_timestamp;
    let amount = ctx.accounts.vault_token.amount;

    // Voids every request created before this point (pending withdrawals and config changes).
    let vault = &mut ctx.accounts.vault;
    vault.secure_nonce = vault
        .secure_nonce
        .checked_add(1)
        .ok_or(AwantaError::MathOverflow)?;

    if amount > 0 {
        transfer_from_vault(
            &ctx.accounts.vault,
            &ctx.accounts.vault_token,
            &ctx.accounts.rescue_token,
            &ctx.accounts.token_program,
            amount,
        )?;
    }
    emit!(SecureAllTriggered {
        vault: ctx.accounts.vault.key(),
        triggered_by: ctx.accounts.authority.key(),
        amount,
        rescue: ctx.accounts.vault.rescue,
        timestamp: now,
    });
    Ok(())
}
