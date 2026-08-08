use anchor_lang::prelude::*;


#[account]
#[derive(InitSpace)]
pub struct AttestorAccount {
    pub authority: Pubkey,
    pub is_active: bool,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct ProgressAccount {
    pub wallet: Pubkey,
    pub tier: u8,
    pub mint: Pubkey,
    pub attestor: Pubkey,
    pub minted_at: i64,
    pub bump: u8,
}