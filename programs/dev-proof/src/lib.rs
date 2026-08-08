pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;
pub use state::*;

declare_id!("7L6MVAcEDATa38PnTzSmhJKJUiEtPiRbfw7BiaommmPU");

#[program]
pub mod dev_proof {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        initialize::handler(ctx)
    }

    pub fn register_attestor(ctx: Context<RegisterAttestor>, attestor_wallet: Pubkey) -> Result<()> {
        register_attestor_handler(ctx, attestor_wallet)
    }

    pub fn mint_credential(ctx: Context<MintCredential>, tier: u8, recipient_wallet: Pubkey) -> Result<()> {
        mint_credential_handler(ctx, tier, recipient_wallet)
    }

    pub fn revoke_credential(ctx: Context<RevokeCredential>, tier: u8, recipient_wallet: Pubkey) -> Result<()> {
        revoke_credential_handler(ctx, tier, recipient_wallet)
    }
}
