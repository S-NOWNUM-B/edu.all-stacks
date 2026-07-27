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
            mint_a: a.mint_a.key(),
            mint_b: a.mint_b.key(),
            vault_a: a.vault_a.key(),
            vault_b: a.vault_b.key(),
            lp_mint: a.lp_mint.key(),
            fee_bps: math::FEE_BPS,
            bump: ctx.bumps.pool,
        });
        Ok(())
