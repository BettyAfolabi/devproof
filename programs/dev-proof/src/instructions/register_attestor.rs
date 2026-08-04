use anchor_lang::prelude::*;
use crate::state::AttestorAccount;
use crate::error::ErrorCode;
use crate::constants::ADMIN_PUBKEY;

#[derive(Accounts)]
#[instruction(attestor_wallet: Pubkey)]
pub struct RegisterAttestor<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    #[account(
        init,
        payer = admin,
        space = 8 + AttestorAccount::INIT_SPACE,
        seeds = [b"attestor", attestor_wallet.as_ref()],
        bump
    )]
    pub attestor_account: Account<'info, AttestorAccount>,

    pub system_program: Program<'info, System>,
}

pub fn register_attestor_handler(ctx: Context<RegisterAttestor>, attestor_wallet: Pubkey) -> Result<()> {
    let admin_pubkey: Pubkey = ADMIN_PUBKEY
        .parse()
        .map_err(|_| error!(ErrorCode::InvalidAdminConfig))?;

    require_keys_eq!(ctx.accounts.admin.key(), admin_pubkey, ErrorCode::Unauthorized);

    let attestor_account = &mut ctx.accounts.attestor_account;
    attestor_account.authority = attestor_wallet;
    attestor_account.is_active = true;
    attestor_account.bump = ctx.bumps.attestor_account;

    msg!("Registered attestor: {}", attestor_wallet);
    Ok(())
}