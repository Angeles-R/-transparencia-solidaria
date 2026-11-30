use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct DonationRecord {
    pub authority: Pubkey,
    pub donation_id: u64,
    pub amount_centavos: u64,
    #[max_len(100)]
    pub reference: String,
    pub created_at: i64,
    pub bump: u8,
    pub is_active: bool,
}
