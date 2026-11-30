pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;
pub use state::*;

declare_id!("9TWFRqedPxuPewgFYayhLyKB4p6xy3zMw4v5yVASkkVk");

#[program]
pub mod transparencia_solidaria {
    use super::*;

    pub fn register_donation(
        ctx: Context<RegisterDonation>,
        donation_id: u64,
        amount_centavos: u64,
        reference: String,
    ) -> Result<()> {
        instructions::register_donation::handle_register_donation(
            ctx,
            donation_id,
            amount_centavos,
            reference,
        )
    }

    pub fn update_donation(
        ctx: Context<UpdateDonation>,
        amount_centavos: u64,
        reference: String,
    ) -> Result<()> {
        instructions::update_donation::handle_update_donation(
            ctx,
            amount_centavos,
            reference,
        )
    }

    pub fn cancel_donation(ctx: Context<CancelDonation>) -> Result<()> {
        instructions::cancel_donation::handle_cancel_donation(ctx)
    }
}
