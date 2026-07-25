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
