use anchor_lang::prelude::*;
use anchor_spl::token_interface::{Mint, TokenAccount, TokenInterface};
use crate::state::{AttestorAccount, ProgressAccount};
use crate::error::ErrorCode;
use anchor_spl::token_interface::{burn, Burn};

#[derive(Accounts)]
#[instruction(tier: u8, recipient_wallet: Pubkey)]
pub struct RevokeCredential<'info> {
    #[account(mut)]
    pub attestor: Signer<'info>,

    #[account(
        seeds = [b"attestor", attestor.key().as_ref()],
        bump = attestor_account.bump,
    )]
    pub attestor_account: Account<'info, AttestorAccount>,

    #[account(
        mut,
        close = attestor,
        seeds = [b"progress", recipient_wallet.as_ref(), &[tier]],
        bump = progress_account.bump,
    )]
    pub progress_account: Account<'info, ProgressAccount>,

    /// CHECK: PDA with no data, signing authority (mint authority + permanent delegate) for all credential mints
    #[account(
        seeds = [b"mint_authority"],
        bump,
    )]
    pub mint_authority: UncheckedAccount<'info>,

    #[account(
        mut,
        seeds = [b"credential_mint", recipient_wallet.as_ref(), &[tier]],
        bump,
    )]
    pub mint: InterfaceAccount<'info, Mint>,

    #[account(mut)]
    pub recipient_token_account: InterfaceAccount<'info, TokenAccount>,

    pub token_program: Interface<'info, TokenInterface>,
}

pub fn revoke_credential_handler(
    ctx: Context<RevokeCredential>,
    tier: u8,
    recipient_wallet: Pubkey,
) -> Result<()> {
    require!(ctx.accounts.attestor_account.is_active, ErrorCode::AttestorInactive);
    require_keys_eq!(
        ctx.accounts.attestor_account.authority,
        ctx.accounts.attestor.key(),
        ErrorCode::AttestorMismatch
    );

    let mint_authority_bump = ctx.bumps.mint_authority;
    let mint_authority_seeds: &[&[u8]] = &[b"mint_authority", &[mint_authority_bump]];
    let signer_seeds: &[&[&[u8]]] = &[mint_authority_seeds];

    burn(
        CpiContext::new_with_signer(
            ctx.accounts.token_program.key(),
            Burn {
                mint: ctx.accounts.mint.to_account_info(),
                from: ctx.accounts.recipient_token_account.to_account_info(),
                authority: ctx.accounts.mint_authority.to_account_info(),
            },
            signer_seeds,
        ),
        1,
    )?;

    msg!("Revoking Tier {} credential for {}", tier, recipient_wallet);
    Ok(())
}