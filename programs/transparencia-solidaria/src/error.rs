use anchor_lang::prelude::*;

#[error_code]
pub enum ErrorCode {
    #[msg("The donation amount must be greater than zero")]
    InvalidAmount,
    #[msg("The reference must contain between 1 and 100 characters")]
    InvalidReference,
    #[msg("The donation is already inactive")]
    DonationInactive,
}
