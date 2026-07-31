use crate::error::AmmError;
use anchor_lang::prelude::*;

pub const FEE_BPS: u16 = 30;

fn narrow(value: u128) -> Result<u64> {
