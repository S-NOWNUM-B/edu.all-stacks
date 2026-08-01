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
    let d = u128::from(denominator);
    let quotient = product.checked_div(d).ok_or(AmmError::ArithmeticOverflow)?;
    let remainder = product.checked_rem(d).ok_or(AmmError::ArithmeticOverflow)?;
    narrow(
        quotient
            .checked_add(u128::from(ceil && remainder != 0))
            .ok_or(AmmError::ArithmeticOverflow)?,
    )
}

pub fn deposit(
    a: u64,
    b: u64,
    reserve_a: u64,
    reserve_b: u64,
    supply: u64,
) -> Result<(u64, u64, u64)> {
    require!(a > 0 && b > 0, AmmError::AmountMustBePositive);
    if supply == 0 {
        let product = u128::from(a)
            .checked_mul(u128::from(b))
            .ok_or(AmmError::ArithmeticOverflow)?;
        // Целочисленный корень округляется вниз; максимальное произведение u64 помещается в u128.
        let shares = narrow(product.isqrt())?;
        require!(shares > 0, AmmError::ZeroOutput);
        return Ok((a, b, shares));
    }
    require!(
        reserve_a > 0 && reserve_b > 0,
        AmmError::InsufficientLiquidity
    );
    let shares = mul_div(a, supply, reserve_a, false)?.min(mul_div(b, supply, reserve_b, false)?);
    require!(shares > 0, AmmError::ZeroOutput);
    // Округление входа вверх не позволяет размывать долю существующих LP.
    Ok((
        mul_div(shares, reserve_a, supply, true)?,
        mul_div(shares, reserve_b, supply, true)?,
        shares,
    ))
}

pub fn withdraw(shares: u64, a: u64, b: u64, supply: u64) -> Result<(u64, u64)> {
    require!(shares > 0, AmmError::AmountMustBePositive);
    require!(
        supply > 0 && shares <= supply,
        AmmError::InsufficientLiquidity
    );
    let out_a = mul_div(shares, a, supply, false)?;
    let out_b = mul_div(shares, b, supply, false)?;
    require!(out_a > 0 && out_b > 0, AmmError::ZeroOutput);
    Ok((out_a, out_b))
}

pub fn swap(input: u64, reserve_in: u64, reserve_out: u64) -> Result<u64> {
    require!(input > 0, AmmError::AmountMustBePositive);
    require!(
        reserve_in > 0 && reserve_out > 0,
        AmmError::InsufficientLiquidity
    );
    let net = mul_div(input, 10_000 - u64::from(FEE_BPS), 10_000, false)?;
    let denominator = u128::from(reserve_in)
        .checked_add(u128::from(net))
        .ok_or(AmmError::ArithmeticOverflow)?;
    let output = narrow(
        u128::from(reserve_out)
            .checked_mul(u128::from(net))
            .and_then(|n| n.checked_div(denominator))
            .ok_or(AmmError::ArithmeticOverflow)?,
    )?;
    require!(output > 0, AmmError::ZeroOutput);
    Ok(output)
}
