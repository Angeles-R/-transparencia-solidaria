use anchor_lang::prelude::*;
use crate::{
    constants::DONATION_SEED,
    error::ErrorCode,
    state::DonationRecord,
};

#[derive(Accounts)]
pub struct CancelDonation<'info> {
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

pub fn handle_cancel_donation(ctx: Context<CancelDonation>) -> Result<()> {
    let donation = &mut ctx.accounts.donation;
    donation.is_active = false;

    msg!("Donation cancelled; record preserved for traceability");
    Ok(())
}
