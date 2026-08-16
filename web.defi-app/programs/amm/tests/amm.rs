use amm::{accounts, error::AmmError, instruction, state::PoolState, ID};
use anchor_lang::{
    prelude::Pubkey, solana_program::program_pack::Pack, AccountDeserialize, InstructionData,
    ToAccountMetas,
};
use anchor_spl::{
    associated_token::{
        get_associated_token_address_with_program_id, spl_associated_token_account,
    },
    token_2022::{
        self,
        spl_token_2022::{
            self,
            state::{Account as TokenAccount, Mint},
        },
    },
};
use litesvm::LiteSVM;
use solana_keypair::Keypair;
use solana_message::{Instruction, Message};
use solana_signer::Signer;
use solana_transaction::{InstructionError, Transaction, TransactionError};
use std::{fs, path::PathBuf, sync::OnceLock};

const INITIAL: u64 = 100_000_000;
struct Fixture {
    svm: LiteSVM,
    payer: Keypair,
    user: Keypair,
    mints: [Pubkey; 2],
    pool: Pubkey,
    vaults: [Pubkey; 2],
    lp: Pubkey,
    tokens: [Pubkey; 3],
}
fn ix(a: impl ToAccountMetas, d: impl InstructionData) -> Instruction {
    Instruction {
        program_id: ID,
        accounts: a.to_account_metas(None),
        data: d.data(),
    }
}
impl Fixture {
    fn new() -> Self {
        static BYTES: OnceLock<Vec<u8>> = OnceLock::new();
        let bytes = BYTES.get_or_init(|| {
            fs::read(PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../target/deploy/amm.so"))
                .expect("Run anchor build")
        });
