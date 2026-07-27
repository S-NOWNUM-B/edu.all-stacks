use anchor_lang::prelude::*;

#[error_code]
pub enum AmmError {
    #[msg("Amount must be positive")]
    AmountMustBePositive,
