use anchor_lang::prelude::*;

#[constant]
pub const SEED: &str = "anchor";

#[constant]
pub const ADMIN_PUBKEY: &str = "EHAj6mun7mEjSkHHmgo9RqNd31MMgUCcpme82eRWXQgj";

pub fn tier_name(tier: u8) -> &'static str {
    match tier {
        1 => "First Contribution",
        2 => "Merged Contributor",
        3 => "Trusted Contributor",
        4 => "Core Contributor",
        _ => "Unknown Tier",
    }
}
