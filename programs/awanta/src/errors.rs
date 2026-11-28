use anchor_lang::prelude::*;

#[error_code]
pub enum AwantaError {
    #[msg("Only the vault owner can do this")]
    NotOwner, // 6000
    #[msg("Only the vault owner or the trusted person can do this")]
    NotOwnerOrGuardian, // 6001
    #[msg("Amount must be greater than zero")]
    ZeroAmount, // 6002
    #[msg("Amount is above what is left of today's instant limit")]
    ExceedsDailyLimit, // 6003
    #[msg("The waiting period has not finished yet")]
    WaitNotElapsed, // 6004
    #[msg("This request is not pending (already executed, applied or cancelled)")]
    NotPending, // 6005
    #[msg("This request was created before 'secure all' and is no longer valid")]
    RequestVoided, // 6006
    #[msg("Token account has the wrong mint")]
    InvalidMint, // 6007
    #[msg("Token account has the wrong owner")]
    InvalidTokenOwner, // 6008
    #[msg("Destination does not match the one fixed in the request")]
    DestinationMismatch, // 6009
    #[msg("Destination cannot be the vault's own token account")]
    InvalidDestination, // 6010
    #[msg("Waiting period is outside the allowed range")]
    InvalidWait, // 6011
    #[msg("Invalid rescue account")]
    InvalidRescue, // 6012
    #[msg("Invalid trusted person")]
    InvalidGuardian, // 6013
    #[msg("The change request does not change anything")]
    EmptyChange, // 6014
    #[msg("This change loosens the rules; request it with a waiting period")]
    NotATightening, // 6015
    #[msg("Arithmetic overflow")]
    MathOverflow, // 6016
    #[msg("Vault does not hold enough tokens")]
    InsufficientVaultBalance, // 6017
}
