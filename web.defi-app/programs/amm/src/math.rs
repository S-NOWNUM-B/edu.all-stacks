use crate::error::AmmError;
use anchor_lang::prelude::*;

pub const FEE_BPS: u16 = 30;

fn narrow(value: u128) -> Result<u64> {
    u64::try_from(value).map_err(|_| error!(AmmError::ArithmeticOverflow))
}

pub fn mul_div(a: u64, b: u64, denominator: u64, ceil: bool) -> Result<u64> {
    let product = u128::from(a)
        .checked_mul(u128::from(b))
        .ok_or(AmmError::ArithmeticOverflow)?;
