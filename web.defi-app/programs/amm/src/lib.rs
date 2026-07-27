use anchor_lang::prelude::*;
use anchor_spl::token_interface::{self, BurnChecked, MintTo, TransferChecked};
pub mod contexts;
pub mod error;
pub mod math;
pub mod state;
use contexts::*;
use error::AmmError;

