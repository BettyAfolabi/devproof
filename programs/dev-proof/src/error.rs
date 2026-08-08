use anchor_lang::prelude::*;

#[error_code]
pub enum ErrorCode {
    #[msg("Custom error message")]
    CustomError,
    #[msg("Only the admin wallet can register attestors")]
    Unauthorized,
    #[msg("Admin pubkey not configured correctly")]
    InvalidAdminConfig,
    #[msg("Attestor account is not active")]
    AttestorInactive,
    #[msg("Signer does not match the attestor account's authority")]
    AttestorMismatch,
    #[msg("Invalid credential tier for this instruction")]
    InvalidTier,
    #[msg("Recipient does not hold the required prerequisite tier credential")]
    MissingPrerequisite,
}
