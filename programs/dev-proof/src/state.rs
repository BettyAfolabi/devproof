use anchor_lang::prelude::*;


#[account]
#[derive(InitSpace)]
pub struct AttestorAccount {
    pub authority: Pubkey,
    pub is_active: bool,
    pub bump: u8,
}