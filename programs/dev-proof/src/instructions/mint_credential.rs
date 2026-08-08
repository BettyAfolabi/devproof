use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token_interface::{Mint, TokenInterface},
};
use crate::state::{AttestorAccount, ProgressAccount};
use crate::constants::tier_name;
use crate::error::ErrorCode;
use anchor_lang::solana_program::program::invoke;
use anchor_spl::token_2022::spl_token_2022::{
    instruction as token_2022_instruction,
    extension::metadata_pointer,
};
use anchor_lang::solana_program::rent::Rent;
use anchor_lang::system_program::{self, Transfer};
use anchor_spl::token_interface::spl_token_metadata_interface::state::Field;
use anchor_spl::token_interface::MintTo;
use anchor_spl::token_interface::{set_authority, SetAuthority};
use anchor_spl::token_2022::spl_token_2022::instruction::AuthorityType;



#[derive(Accounts)]
#[instruction(tier: u8, recipient_wallet: Pubkey)]
pub struct MintCredential<'info> {
    #[account(mut)]
    pub attestor: Signer<'info>,

    #[account(
        seeds = [b"attestor", attestor.key().as_ref()],
        bump = attestor_account.bump,
    )]
    pub attestor_account: Account<'info, AttestorAccount>,

    #[account(
        init,
        payer = attestor,
        space = 8 + ProgressAccount::INIT_SPACE,
        seeds = [b"progress", recipient_wallet.as_ref(), &[tier]],
        bump,
    )]
    pub progress_account: Account<'info, ProgressAccount>,

    /// CHECK: PDA with no data, signing authority (mint authority + permanent delegate) for all credential mints
    #[account(
        seeds = [b"mint_authority"],
        bump,
    )]
    pub mint_authority: UncheckedAccount<'info>,

    /// CHECK: prerequisite tier's ProgressAccount. Required (Some) for tier > 1,
    /// omitted (None) for tier == 1 — when None, Anchor skips this account's constraints,
    /// so `tier - 1` is never evaluated on the tier == 1 path.
    #[account(
        seeds = [b"progress", recipient_wallet.as_ref(), &[tier - 1]],
        bump = prerequisite_progress_account.bump,
    )]
    pub prerequisite_progress_account: Option<Account<'info, ProgressAccount>>,

    /// One mint per tier credential. Allocated here via bare `init`;
    /// extension init + InitializeMint2 happen manually in the handler.
    #[account(
        init,
        payer = attestor,
        space = anchor_spl::token_2022::spl_token_2022::extension::ExtensionType::try_calculate_account_len::<anchor_spl::token_2022::spl_token_2022::pod::PodMint>(
            &[
                anchor_spl::token_2022::spl_token_2022::extension::ExtensionType::NonTransferable,
                anchor_spl::token_2022::spl_token_2022::extension::ExtensionType::MetadataPointer,
                anchor_spl::token_2022::spl_token_2022::extension::ExtensionType::PermanentDelegate,
            ]
        ).unwrap(),
        owner = token_program.key(),
        seeds = [b"credential_mint", recipient_wallet.as_ref(), &[tier]],
        bump,
    )]
    /// CHECK: Token-2022 mint, manually initialized via CPI in the handler (extensions + InitializeMint2)
    pub mint: UncheckedAccount<'info>,

    /// CHECK: recipient's ATA for this mint, created manually via CPI in the handler after the mint is fully initialized
    #[account(mut)]
    pub recipient_token_account: UncheckedAccount<'info>,

    /// CHECK: only used to verify the recipient wallet pubkey matches the instruction arg; never signs
    #[account(address = recipient_wallet)]
    pub recipient_wallet_account: UncheckedAccount<'info>,

    pub token_program: Interface<'info, TokenInterface>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

pub fn mint_credential_handler(
    ctx: Context<MintCredential>,
    tier: u8,
    recipient_wallet: Pubkey,
) -> Result<()> {
    require!(tier >= 1 && tier <= 4, ErrorCode::InvalidTier);
    if tier > 1 {
        let prereq = ctx.accounts.prerequisite_progress_account
            .as_ref()
            .ok_or(ErrorCode::MissingPrerequisite)?;
        require_keys_eq!(prereq.wallet, recipient_wallet, ErrorCode::MissingPrerequisite);
        require_eq!(prereq.tier, tier - 1, ErrorCode::MissingPrerequisite);
    }
    require!(ctx.accounts.attestor_account.is_active, ErrorCode::AttestorInactive);
    require_keys_eq!(
        ctx.accounts.attestor_account.authority,
        ctx.accounts.attestor.key(),
        ErrorCode::AttestorMismatch
    );

    let token_program_id = ctx.accounts.token_program.key();
    let mint_key = ctx.accounts.mint.key();
    let mint_authority_key = ctx.accounts.mint_authority.key();

    invoke(
        &token_2022_instruction::initialize_non_transferable_mint(&token_program_id, &mint_key)?,
        &[ctx.accounts.mint.to_account_info(), ctx.accounts.token_program.to_account_info()],
    )?;

    invoke(
        &token_2022_instruction::initialize_permanent_delegate(&token_program_id, &mint_key, &mint_authority_key)?,
        &[ctx.accounts.mint.to_account_info(), ctx.accounts.token_program.to_account_info()],
    )?;

    invoke(
        &metadata_pointer::instruction::initialize(&token_program_id, &mint_key, Some(mint_authority_key), Some(mint_key))?,
        &[ctx.accounts.mint.to_account_info(), ctx.accounts.token_program.to_account_info()],
    )?;

    anchor_spl::token_interface::initialize_mint2(
        CpiContext::new(
            ctx.accounts.token_program.key(),
            anchor_spl::token_interface::InitializeMint2 {
                mint: ctx.accounts.mint.to_account_info(),
            },
        ),
        0,
        &mint_authority_key,
        None,
    )?;

    let mint_authority_bump = ctx.bumps.mint_authority;
    let mint_authority_seeds: &[&[u8]] = &[b"mint_authority", &[mint_authority_bump]];
    let signer_seeds: &[&[&[u8]]] = &[mint_authority_seeds];

    anchor_spl::token_interface::token_metadata_initialize(
        CpiContext::new_with_signer(
            ctx.accounts.token_program.key(),
            anchor_spl::token_interface::TokenMetadataInitialize {
                program_id: ctx.accounts.token_program.to_account_info(),
                mint: ctx.accounts.mint.to_account_info(),
                metadata: ctx.accounts.mint.to_account_info(),
                mint_authority: ctx.accounts.mint_authority.to_account_info(),
                update_authority: ctx.accounts.mint_authority.to_account_info(),
            },
            signer_seeds,
        ),
        format!("DevProof {} Credential", tier_name(tier)),
        format!("DEVP{}", tier),
        format!("https://devproof.example.com/metadata/{}/{}", recipient_wallet, tier),
    )?;

    top_up_rent(
        &ctx.accounts.mint.to_account_info(),
        &ctx.accounts.attestor.to_account_info(),
        &ctx.accounts.system_program.to_account_info(),
    )?;

    anchor_spl::token_interface::token_metadata_update_field(
        CpiContext::new_with_signer(
            ctx.accounts.token_program.key(),
            anchor_spl::token_interface::TokenMetadataUpdateField {
                program_id: ctx.accounts.token_program.to_account_info(),
                metadata: ctx.accounts.mint.to_account_info(),
                update_authority: ctx.accounts.mint_authority.to_account_info(),
            },
            signer_seeds,
        ),
        Field::Key("issuer".to_string()),
        "DevProof".to_string(),
    )?;
    top_up_rent(
        &ctx.accounts.mint.to_account_info(),
        &ctx.accounts.attestor.to_account_info(),
        &ctx.accounts.system_program.to_account_info(),
    )?;

    anchor_spl::token_interface::token_metadata_update_field(
        CpiContext::new_with_signer(
            ctx.accounts.token_program.key(),
            anchor_spl::token_interface::TokenMetadataUpdateField {
                program_id: ctx.accounts.token_program.to_account_info(),
                metadata: ctx.accounts.mint.to_account_info(),
                update_authority: ctx.accounts.mint_authority.to_account_info(),
            },
            signer_seeds,
        ),
        Field::Key("date".to_string()),
        Clock::get()?.unix_timestamp.to_string(),
    )?;
    top_up_rent(
        &ctx.accounts.mint.to_account_info(),
        &ctx.accounts.attestor.to_account_info(),
        &ctx.accounts.system_program.to_account_info(),
    )?;

   anchor_spl::associated_token::create(CpiContext::new(
        ctx.accounts.associated_token_program.key(),
        anchor_spl::associated_token::Create {
            payer: ctx.accounts.attestor.to_account_info(),
            associated_token: ctx.accounts.recipient_token_account.to_account_info(),
            authority: ctx.accounts.recipient_wallet_account.to_account_info(),
            mint: ctx.accounts.mint.to_account_info(),
            system_program: ctx.accounts.system_program.to_account_info(),
            token_program: ctx.accounts.token_program.to_account_info(),
        },
    ))?;

    anchor_spl::token_interface::mint_to(
        CpiContext::new_with_signer(
            ctx.accounts.token_program.key(),
            MintTo {
                mint: ctx.accounts.mint.to_account_info(),
                to: ctx.accounts.recipient_token_account.to_account_info(),
                authority: ctx.accounts.mint_authority.to_account_info(),
            },
            signer_seeds,
        ),
        1,
    )?;

    set_authority(
        CpiContext::new_with_signer(
            ctx.accounts.token_program.key(),
            SetAuthority {
                current_authority: ctx.accounts.mint_authority.to_account_info(),
                account_or_mint: ctx.accounts.mint.to_account_info(),
            },
            signer_seeds,
        ),
        AuthorityType::MintTokens,
        None,
    )?;


    let progress_account = &mut ctx.accounts.progress_account;
    progress_account.wallet = recipient_wallet;
    progress_account.tier = tier;
    progress_account.mint = mint_key;
    progress_account.attestor = ctx.accounts.attestor.key();
    progress_account.minted_at = Clock::get()?.unix_timestamp;
    progress_account.bump = ctx.bumps.progress_account;

    msg!("Minted Tier {} credential for {}: mint {}", tier, recipient_wallet, mint_key);
    Ok(())
}

fn top_up_rent<'info>(
    account: &AccountInfo<'info>,
    payer: &AccountInfo<'info>,
    system_program: &AccountInfo<'info>,
) -> Result<()> {
    let rent = Rent::get()?;
    let required = rent.minimum_balance(account.data_len());
    let current = account.lamports();
    if current < required {
        system_program::transfer(
            CpiContext::new(
                system_program.key(),
                Transfer {
                    from: payer.clone(),
                    to: account.clone(),
                },
            ),
            required - current,
        )?;
    }
    Ok(())
}