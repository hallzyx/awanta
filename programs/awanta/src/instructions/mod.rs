pub mod config;
pub mod secure;
pub mod vault_ops;
pub mod withdrawals;

pub use config::*;
pub use secure::*;
pub use vault_ops::*;
pub use withdrawals::*;

use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

use crate::constants::VAULT_SEED;
use crate::errors::AwantaError;
use crate::state::Vault;

/// Moves tokens out of the vault's token account, signing as the vault PDA.
pub(crate) fn transfer_from_vault<'info>(
    vault: &Account<'info, Vault>,
    vault_token: &Account<'info, TokenAccount>,
    to: &Account<'info, TokenAccount>,
    token_program: &Program<'info, Token>,
    amount: u64,
) -> Result<()> {
    require!(
        vault_token.amount >= amount,
        AwantaError::InsufficientVaultBalance
    );
    let bump = [vault.bump];
    let seeds: &[&[u8]] = &[VAULT_SEED, vault.owner.as_ref(), &bump];
    token::transfer(
        CpiContext::new_with_signer(
            token_program.to_account_info(),
            Transfer {
                from: vault_token.to_account_info(),
                to: to.to_account_info(),
                authority: vault.to_account_info(),
            },
            &[seeds],
        ),
        amount,
    )
}

pub(crate) fn is_owner_or_guardian(vault: &Vault, signer: &Pubkey) -> bool {
    *signer == vault.owner || vault.guardian == Some(*signer)
}
