use anchor_lang::prelude::*;
use anchor_spl::token_interface::{self, BurnChecked, MintTo, TransferChecked};
pub mod contexts;
pub mod error;
pub mod math;
pub mod state;
use contexts::*;
use error::AmmError;

// ID синхронизируется с локальным program keypair; секрет никогда не входит в Git.
declare_id!("FwsExd3P3uUXGhLjBjd7d28r31ovwTyrfbi7YgfhQaC2");

#[program]
pub mod amm {
    use super::*;

    pub fn initialize_pool(ctx: Context<InitializePool>) -> Result<()> {
        let a = ctx.accounts;
        a.pool.set_inner(state::PoolState {
