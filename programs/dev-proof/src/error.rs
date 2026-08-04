use anchor_lang::prelude::*;

#[error_code]
pub enum ErrorCode {
    #[msg("Custom error message")]
    CustomError,
    #[msg("Only the admin wallet can register attestors")]
    Unauthorized,
    #[msg("Admin pubkey not configured correctly")]
    InvalidAdminConfig,
}
