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
    }

    pub fn add_liquidity(ctx: Context<Trade>, max_a: u64, max_b: u64, min_lp: u64) -> Result<()> {
        let a = ctx.accounts;
        let (amount_a, amount_b, shares) = math::deposit(
            max_a,
            max_b,
            a.vault_a.amount,
            a.vault_b.amount,
            a.lp_mint.supply,
        )?;
        require!(shares >= min_lp, AmmError::SlippageExceeded);
        transfer(
            a.token_program.key(),
            &a.user_a,
            &a.mint_a,
            &a.vault_a,
            &a.user.to_account_info(),
            amount_a,
            &[],
        )?;
        transfer(
            a.token_program.key(),
            &a.user_b,
            &a.mint_b,
            &a.vault_b,
            &a.user.to_account_info(),
            amount_b,
            &[],
        )?;
        let seeds: &[&[u8]] = &[
            b"pool",
            a.pool.mint_a.as_ref(),
            a.pool.mint_b.as_ref(),
            &[a.pool.bump],
        ];
        token_interface::mint_to(
            CpiContext::new_with_signer(
                a.token_program.key(),
                MintTo {
                    mint: a.lp_mint.to_account_info(),
                    to: a.user_lp.to_account_info(),
                    authority: a.pool.to_account_info(),
                },
                &[seeds],
            ),
            shares,
        )
    }

    pub fn remove_liquidity(
        ctx: Context<Trade>,
        lp_amount: u64,
        min_a: u64,
        min_b: u64,
    ) -> Result<()> {
        let a = ctx.accounts;
        let (out_a, out_b) = math::withdraw(
            lp_amount,
            a.vault_a.amount,
            a.vault_b.amount,
            a.lp_mint.supply,
        )?;
        require!(out_a >= min_a && out_b >= min_b, AmmError::SlippageExceeded);
        token_interface::burn_checked(
            CpiContext::new(
                a.token_program.key(),
                BurnChecked {
                    mint: a.lp_mint.to_account_info(),
                    from: a.user_lp.to_account_info(),
                    authority: a.user.to_account_info(),
                },
            ),
            lp_amount,
            a.lp_mint.decimals,
        )?;
        let seeds: &[&[u8]] = &[
            b"pool",
            a.pool.mint_a.as_ref(),
            a.pool.mint_b.as_ref(),
            &[a.pool.bump],
        ];
        transfer(
            a.token_program.key(),
            &a.vault_a,
            &a.mint_a,
            &a.user_a,
            &a.pool.to_account_info(),
            out_a,
            &[seeds],
        )?;
        transfer(
            a.token_program.key(),
            &a.vault_b,
            &a.mint_b,
            &a.user_b,
            &a.pool.to_account_info(),
            out_b,
            &[seeds],
        )
    }

    pub fn swap_exact_in(
        ctx: Context<Trade>,
        a_to_b: bool,
        amount_in: u64,
        min_amount_out: u64,
    ) -> Result<()> {
        let a = ctx.accounts;
        require!(a.lp_mint.supply > 0, AmmError::InsufficientLiquidity);
        let (source, destination, vault_in, vault_out, mint_in, mint_out) = if a_to_b {
            (
                &a.user_a, &a.user_b, &a.vault_a, &a.vault_b, &a.mint_a, &a.mint_b,
            )
        } else {
            (
                &a.user_b, &a.user_a, &a.vault_b, &a.vault_a, &a.mint_b, &a.mint_a,
            )
        };
        let output = math::swap(amount_in, vault_in.amount, vault_out.amount)?;
        require!(output >= min_amount_out, AmmError::SlippageExceeded);
        transfer(
            a.token_program.key(),
            source,
            mint_in,
            vault_in,
            &a.user.to_account_info(),
            amount_in,
            &[],
        )?;
        let seeds: &[&[u8]] = &[
            b"pool",
            a.pool.mint_a.as_ref(),
            a.pool.mint_b.as_ref(),
            &[a.pool.bump],
        ];
        transfer(
            a.token_program.key(),
            vault_out,
            mint_out,
            destination,
            &a.pool.to_account_info(),
            output,
            &[seeds],
        )
    }
}

fn transfer<'info>(
    program: Pubkey,
    from: &InterfaceAccount<'info, token_interface::TokenAccount>,
    mint: &InterfaceAccount<'info, token_interface::Mint>,
    to: &InterfaceAccount<'info, token_interface::TokenAccount>,
    authority: &AccountInfo<'info>,
    amount: u64,
    seeds: &[&[&[u8]]],
) -> Result<()> {
    token_interface::transfer_checked(
        CpiContext::new_with_signer(
            program,
            TransferChecked {
                from: from.to_account_info(),
                mint: mint.to_account_info(),
                to: to.to_account_info(),
                authority: authority.clone(),
            },
            seeds,
        ),
        amount,
        mint.decimals,
    )
}
