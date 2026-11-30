use anchor_lang::prelude::*;
use crate::{
    constants::{DONATION_SEED, MAX_REFERENCE_LENGTH},
    error::ErrorCode,
    state::DonationRecord,
};

#[derive(Accounts)]
pub struct UpdateDonation<'info> {
    #[account(
        mut,
        has_one = authority,
        seeds = [
            DONATION_SEED,
            authority.key().as_ref(),
            &donation.donation_id.to_le_bytes()
        ],
        bump = donation.bump,
        constraint = donation.is_active @ ErrorCode::DonationInactive
    )]
    pub donation: Account<'info, DonationRecord>,
    pub authority: Signer<'info>,
}

pub fn handle_update_donation(
    ctx: Context<UpdateDonation>,
    amount_centavos: u64,
    reference: String,
) -> Result<()> {
    require!(amount_centavos > 0, ErrorCode::InvalidAmount);
    require!(
        !reference.trim().is_empty()
            && reference.len() <= MAX_REFERENCE_LENGTH,
        ErrorCode::InvalidReference
    );

    let donation = &mut ctx.accounts.donation;
    donation.amount_centavos = amount_centavos;
    donation.reference = reference;

    msg!("Donation updated successfully");
    Ok(())
}
