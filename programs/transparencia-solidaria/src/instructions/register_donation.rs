use anchor_lang::prelude::*;

use crate::{
    constants::{DONATION_SEED, MAX_REFERENCE_LENGTH},
    error::ErrorCode,
    state::DonationRecord,
};

#[derive(Accounts)]
#[instruction(donation_id: u64)]
pub struct RegisterDonation<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        init,
        payer = authority,
        space = 8 + DonationRecord::INIT_SPACE,
        seeds = [
            DONATION_SEED,
            authority.key().as_ref(),
            &donation_id.to_le_bytes()
        ],
        bump
    )]
    pub donation: Account<'info, DonationRecord>,

    pub system_program: Program<'info, System>,
}

pub fn handle_register_donation(
    ctx: Context<RegisterDonation>,
    donation_id: u64,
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

    donation.authority = ctx.accounts.authority.key();
    donation.donation_id = donation_id;
    donation.amount_centavos = amount_centavos;
    donation.reference = reference;
    donation.created_at = Clock::get()?.unix_timestamp;
    donation.bump = ctx.bumps.donation;
    donation.is_active = true;

    msg!("Donation registered successfully");
    msg!("Donation ID: {}", donation_id);
    msg!("Amount in MXN cents: {}", amount_centavos);
    msg!("Authority: {}", donation.authority);

    Ok(())
}
