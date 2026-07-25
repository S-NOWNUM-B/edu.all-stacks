use crate::{error::AmmError, state::PoolState};
use anchor_lang::{prelude::*, solana_program::program_pack::Pack};
use anchor_spl::{
    token_2022::{self, spl_token_2022},
    token_interface::{Mint, TokenAccount, TokenInterface},
};

#[derive(Accounts)]
pub struct InitializePool<'info> {
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(mint::token_program = token_program,
        constraint = mint_a.key().to_bytes() < mint_b.key().to_bytes() @ AmmError::InvalidMintPair,
        constraint = mint_a.to_account_info().data_len() == spl_token_2022::state::Mint::LEN @ AmmError::UnsupportedMint,
        constraint = mint_a.freeze_authority.is_none() @ AmmError::UnsupportedMint)]
    pub mint_a: Box<InterfaceAccount<'info, Mint>>,
    #[account(mint::token_program = token_program,
        constraint = mint_b.to_account_info().data_len() == spl_token_2022::state::Mint::LEN @ AmmError::UnsupportedMint,
        constraint = mint_b.freeze_authority.is_none() @ AmmError::UnsupportedMint)]
    pub mint_b: Box<InterfaceAccount<'info, Mint>>,
    #[account(init, payer = user, space = 8 + PoolState::INIT_SPACE,
        seeds = [b"pool", mint_a.key().as_ref(), mint_b.key().as_ref()], bump)]
    pub pool: Box<Account<'info, PoolState>>,
    #[account(init, payer = user, seeds = [b"vault_a", pool.key().as_ref()], bump,
        token::mint = mint_a, token::authority = pool, token::token_program = token_program)]
    pub vault_a: Box<InterfaceAccount<'info, TokenAccount>>,
    #[account(init, payer = user, seeds = [b"vault_b", pool.key().as_ref()], bump,
        token::mint = mint_b, token::authority = pool, token::token_program = token_program)]
    pub vault_b: Box<InterfaceAccount<'info, TokenAccount>>,
    #[account(init, payer = user, seeds = [b"lp_mint", pool.key().as_ref()], bump,
        mint::decimals = 6, mint::authority = pool, mint::token_program = token_program)]
    pub lp_mint: Box<InterfaceAccount<'info, Mint>>,
    #[account(address = token_2022::ID @ AmmError::InvalidTokenProgram)]
    pub token_program: Interface<'info, TokenInterface>,
    pub system_program: Program<'info, System>,
}

// Общие ограничения всех финансовых операций. Box удерживает SBF-стек в пределах 4 KiB.
#[derive(Accounts)]
pub struct Trade<'info> {
    pub user: Signer<'info>,
    #[account(seeds = [b"pool", pool.mint_a.as_ref(), pool.mint_b.as_ref()], bump = pool.bump,
        has_one = mint_a @ AmmError::InvalidMint, has_one = mint_b @ AmmError::InvalidMint,
        has_one = vault_a @ AmmError::InvalidVault, has_one = vault_b @ AmmError::InvalidVault,
        has_one = lp_mint @ AmmError::InvalidLpMint)]
    pub pool: Box<Account<'info, PoolState>>,
    #[account(mint::token_program = token_program)]
    pub mint_a: Box<InterfaceAccount<'info, Mint>>,
    #[account(mint::token_program = token_program)]
    pub mint_b: Box<InterfaceAccount<'info, Mint>>,
    #[account(mut, seeds = [b"vault_a", pool.key().as_ref()], bump,
        token::mint = mint_a, token::authority = pool, token::token_program = token_program)]
    pub vault_a: Box<InterfaceAccount<'info, TokenAccount>>,
    #[account(mut, seeds = [b"vault_b", pool.key().as_ref()], bump,
        token::mint = mint_b, token::authority = pool, token::token_program = token_program)]
    pub vault_b: Box<InterfaceAccount<'info, TokenAccount>>,
    #[account(mut, seeds = [b"lp_mint", pool.key().as_ref()], bump,
        mint::authority = pool, mint::token_program = token_program)]
    pub lp_mint: Box<InterfaceAccount<'info, Mint>>,
    #[account(mut, token::mint = mint_a, token::authority = user, token::token_program = token_program)]
    pub user_a: Box<InterfaceAccount<'info, TokenAccount>>,
    #[account(mut, token::mint = mint_b, token::authority = user, token::token_program = token_program)]
    pub user_b: Box<InterfaceAccount<'info, TokenAccount>>,
    #[account(mut, token::mint = lp_mint, token::authority = user, token::token_program = token_program)]
    pub user_lp: Box<InterfaceAccount<'info, TokenAccount>>,
    #[account(address = token_2022::ID @ AmmError::InvalidTokenProgram)]
    pub token_program: Interface<'info, TokenInterface>,
}
