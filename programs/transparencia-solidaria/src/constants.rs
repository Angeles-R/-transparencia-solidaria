use anchor_lang::prelude::*;

#[constant]
pub const DONATION_SEED: &[u8] = b"donation";

pub const MAX_REFERENCE_LENGTH: usize = 100;
