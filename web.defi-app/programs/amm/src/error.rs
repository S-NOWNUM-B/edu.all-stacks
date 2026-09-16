use anchor_lang::prelude::*;

#[error_code]
pub enum AmmError {
    #[msg("Amount must be positive")]
    AmountMustBePositive,
    #[msg("Mints must be distinct and sorted")]
    InvalidMintPair,
    #[msg("Only basic Token-2022 mints without freeze authority are supported")]
    UnsupportedMint,
    #[msg("Invalid Token-2022 program")]
    InvalidTokenProgram,
    #[msg("Arithmetic overflow or division by zero")]
    ArithmeticOverflow,
    #[msg("Not enough pool liquidity")]
    InsufficientLiquidity,
    #[msg("Minimum output not met")]
    SlippageExceeded,
    #[msg("Output rounds to zero")]
    ZeroOutput,
    #[msg("Invalid pool mint")]
    InvalidMint,
    #[msg("Invalid pool vault")]
    InvalidVault,
    #[msg("Invalid LP mint")]
    InvalidLpMint,
}
