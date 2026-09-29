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
        let mut svm = LiteSVM::new();
        svm.add_program(ID, bytes).unwrap();
        let payer = Keypair::new();
        let user = Keypair::new();
        svm.airdrop(&payer.pubkey(), 20_000_000_000).unwrap();
        svm.airdrop(&user.pubkey(), 2_000_000_000).unwrap();
        let mut f = Self {
            svm,
            payer,
            user,
            mints: [Pubkey::default(); 2],
            pool: Pubkey::default(),
            vaults: [Pubkey::default(); 2],
            lp: Pubkey::default(),
            tokens: [Pubkey::default(); 3],
        };
        let mut keys = [Keypair::new(), Keypair::new()];
        keys.sort_by_key(|k| k.pubkey().to_bytes());
        for (i, key) in keys.iter().enumerate() {
            let create = solana_system_interface::instruction::create_account(
                &f.payer.pubkey(),
                &key.pubkey(),
                f.svm.minimum_balance_for_rent_exemption(Mint::LEN),
                Mint::LEN as u64,
                &token_2022::ID,
            );
            let init = spl_token_2022::instruction::initialize_mint2(
                &token_2022::ID,
                &key.pubkey(),
                &f.user.pubkey(),
                None,
                6,
            )
            .unwrap();
            let tx = Transaction::new(
                &[&f.payer, key],
                Message::new(&[create, init], Some(&f.payer.pubkey())),
                f.svm.latest_blockhash(),
            );
            f.svm.send_transaction(tx).unwrap();
            f.mints[i] = key.pubkey();
        }
        f.pool =
            Pubkey::find_program_address(&[b"pool", f.mints[0].as_ref(), f.mints[1].as_ref()], &ID)
                .0;
        f.vaults = [b"vault_a", b"vault_b"]
            .map(|seed| Pubkey::find_program_address(&[seed, f.pool.as_ref()], &ID).0);
        f.lp = Pubkey::find_program_address(&[b"lp_mint", f.pool.as_ref()], &ID).0;
        f.tokens = [f.mints[0], f.mints[1], f.lp].map(|m| {
            get_associated_token_address_with_program_id(&f.user.pubkey(), &m, &token_2022::ID)
        });
        f
    }
    fn send(
        &mut self,
        instructions: &[Instruction],
    ) -> Result<(), Box<litesvm::types::FailedTransactionMetadata>> {
        self.svm.expire_blockhash();
        let tx = Transaction::new(
            &[&self.payer, &self.user],
            Message::new(instructions, Some(&self.payer.pubkey())),
            self.svm.latest_blockhash(),
        );
        self.svm.send_transaction(tx).map(|_| ()).map_err(Box::new)
    }
    fn initialize(&self) -> Instruction {
        ix(
            accounts::InitializePool {
                user: self.user.pubkey(),
                mint_a: self.mints[0],
                mint_b: self.mints[1],
                pool: self.pool,
                vault_a: self.vaults[0],
                vault_b: self.vaults[1],
                lp_mint: self.lp,
                token_program: token_2022::ID,
                system_program: anchor_lang::system_program::ID,
            },
            instruction::InitializePool {},
        )
    }
    fn accounts(&self) -> accounts::Trade {
        accounts::Trade {
            user: self.user.pubkey(),
            pool: self.pool,
            mint_a: self.mints[0],
            mint_b: self.mints[1],
            vault_a: self.vaults[0],
            vault_b: self.vaults[1],
            lp_mint: self.lp,
            user_a: self.tokens[0],
            user_b: self.tokens[1],
            user_lp: self.tokens[2],
            token_program: token_2022::ID,
        }
    }
    fn add(&self, a: u64, b: u64, min: u64) -> Instruction {
        ix(
            self.accounts(),
            instruction::AddLiquidity {
                max_a: a,
                max_b: b,
                min_lp: min,
            },
        )
    }
    fn swap(&self, direction: bool, input: u64, min: u64) -> Instruction {
        ix(
            self.accounts(),
            instruction::SwapExactIn {
                a_to_b: direction,
                amount_in: input,
                min_amount_out: min,
            },
        )
    }
    fn remove(&self, shares: u64, min_a: u64, min_b: u64) -> Instruction {
        ix(
            self.accounts(),
            instruction::RemoveLiquidity {
                lp_amount: shares,
                min_a,
                min_b,
            },
        )
    }
    fn ready() -> Self {
        let mut f = Self::new();
        f.send(&[f.initialize()]).unwrap();
        for mint in [f.mints[0], f.mints[1], f.lp] {
            let create = spl_associated_token_account::instruction::create_associated_token_account(
                &f.user.pubkey(),
                &f.user.pubkey(),
                &mint,
                &token_2022::ID,
            );
            f.send(&[create]).unwrap();
        }
        for i in 0..2 {
            let mint = spl_token_2022::instruction::mint_to_checked(
                &token_2022::ID,
                &f.mints[i],
                &f.tokens[i],
                &f.user.pubkey(),
                &[],
                INITIAL,
                6,
            )
            .unwrap();
            f.send(&[mint]).unwrap();
        }
        f
    }
    fn foreign_ata(&mut self, mint: Pubkey) -> Pubkey {
        let owner = Keypair::new().pubkey();
        let key = get_associated_token_address_with_program_id(&owner, &mint, &token_2022::ID);
        let create = spl_associated_token_account::instruction::create_associated_token_account(
            &self.user.pubkey(),
            &owner,
            &mint,
            &token_2022::ID,
        );
        self.send(&[create]).unwrap();
        key
    }
    fn funded() -> Self {
        let mut f = Self::ready();
        f.send(&[f.add(10_000_000, 40_000_000, 20_000_000)])
            .unwrap();
        f
    }
    fn balance(&self, key: Pubkey) -> u64 {
        spl_token_2022::extension::StateWithExtensions::<TokenAccount>::unpack(
            &self.svm.get_account(&key).unwrap().data,
        )
        .unwrap()
        .base
        .amount
    }
    fn supply(&self) -> u64 {
        Mint::unpack(&self.svm.get_account(&self.lp).unwrap().data)
            .unwrap()
            .supply
    }
    fn reject(&mut self, instruction: Instruction, code: u32) {
        let mut keys: Vec<_> = instruction.accounts.iter().map(|a| a.pubkey).collect();
        keys.extend(self.tokens);
        keys.extend(self.vaults);
        keys.extend(self.mints);
        keys.extend([self.pool, self.lp]);
        keys.sort();
        keys.dedup();
        keys.retain(|k| *k != self.payer.pubkey());
        let before: Vec<_> = keys.iter().map(|k| self.svm.get_account(k)).collect();
        let failure = self.send(&[instruction]).expect_err("must reject");
        assert_eq!(
            failure.err,
            TransactionError::InstructionError(0, InstructionError::Custom(code)),
            "{:?}",
            failure.meta.logs
        );
        for (key, expected) in keys.iter().zip(before) {
            assert_eq!(self.svm.get_account(key), expected, "changed {key}");
        }
    }
}
#[test]
fn initialize_pool() {
    let mut f = Fixture::new();
    f.send(&[f.initialize()]).unwrap();
    let account = f.svm.get_account(&f.pool).unwrap();
    assert_eq!(account.owner, ID);
    let p = PoolState::try_deserialize(&mut account.data.as_slice()).unwrap();
    assert_eq!([p.mint_a, p.mint_b], f.mints);
    assert_eq!([p.vault_a, p.vault_b], f.vaults);
    assert_eq!(p.lp_mint, f.lp);
    assert_eq!(p.fee_bps, 30);
    let lp = Mint::unpack(&f.svm.get_account(&f.lp).unwrap().data).unwrap();
    assert_eq!(lp.mint_authority.unwrap(), f.pool);
    assert!(lp.freeze_authority.is_none());
    assert_eq!(lp.supply, 0);
    for key in f.vaults {
        let a = f.svm.get_account(&key).unwrap();
        assert_eq!(a.owner, token_2022::ID);
        let t = TokenAccount::unpack(&a.data).unwrap();
        assert_eq!(t.owner, f.pool);
        assert_eq!(t.amount, 0);
    }
}
#[test]
fn initial_liquidity() {
    let f = Fixture::funded();
    assert_eq!(f.supply(), 20_000_000);
    assert_eq!(f.balance(f.tokens[2]), 20_000_000);
    assert_eq!(f.balance(f.vaults[0]), 10_000_000);
    assert_eq!(f.balance(f.vaults[1]), 40_000_000);
    assert_eq!(f.balance(f.tokens[0]), 90_000_000);
    assert_eq!(f.balance(f.tokens[1]), 60_000_000);
}
#[test]
fn proportional_deposit_keeps_unused_tokens() {
    let mut f = Fixture::funded();
    f.send(&[f.add(5_000_000, 30_000_000, 10_000_000)]).unwrap();
    assert_eq!(f.supply(), 30_000_000);
    assert_eq!(f.balance(f.vaults[0]), 15_000_000);
    assert_eq!(f.balance(f.vaults[1]), 60_000_000);
    assert_eq!(f.balance(f.tokens[1]), 40_000_000);
}
#[test]
fn swap_a_to_b_retains_fee_and_increases_k() {
    let mut f = Fixture::funded();
    let expected = 40_000_000u128 * 997_000 / 10_997_000;
    f.send(&[f.swap(true, 1_000_000, expected as u64)]).unwrap();
    assert_eq!(f.balance(f.vaults[0]), 11_000_000);
    assert_eq!(f.balance(f.vaults[1]), 40_000_000 - expected as u64);
    assert_eq!(f.balance(f.tokens[1]), 60_000_000 + expected as u64);
    assert_eq!(f.supply(), 20_000_000);
    assert!(
        u128::from(f.balance(f.vaults[0])) * u128::from(f.balance(f.vaults[1]))
            >= 400_000_000_000_000
    );
}
#[test]
fn swap_b_to_a() {
    let mut f = Fixture::funded();
    let expected = 10_000_000u128 * 997_000 / 40_997_000;
    f.send(&[f.swap(false, 1_000_000, expected as u64)])
        .unwrap();
    assert_eq!(f.balance(f.vaults[1]), 41_000_000);
    assert_eq!(f.balance(f.tokens[0]), 90_000_000 + expected as u64);
}
#[test]
fn withdraw_burns_shares_and_can_empty_pool() {
    let mut f = Fixture::funded();
    f.send(&[f.remove(5_000_000, 2_500_000, 10_000_000)])
        .unwrap();
    assert_eq!(f.supply(), 15_000_000);
    assert_eq!(f.balance(f.tokens[2]), 15_000_000);
    assert_eq!(f.balance(f.tokens[0]), 92_500_000);
    f.send(&[f.remove(15_000_000, 7_500_000, 30_000_000)])
        .unwrap();
    assert_eq!(f.supply(), 0);
    assert_eq!(f.balance(f.vaults[0]), 0);
    assert_eq!(f.balance(f.vaults[1]), 0);
    f.send(&[f.add(1_000_000, 1_000_000, 1_000_000)]).unwrap();
    assert_eq!(f.supply(), 1_000_000);
}
#[test]
fn zero_amounts_rejected() {
    let mut f = Fixture::funded();
    for instruction in [f.add(0, 1, 0), f.swap(true, 0, 0), f.remove(0, 0, 0)] {
        f.reject(instruction, AmmError::AmountMustBePositive.into());
    }
}
#[test]
fn wrong_mint_rejected() {
    let mut f = Fixture::funded();
    let mut a = f.accounts();
    a.mint_a = f.mints[1];
    f.reject(
        ix(
            a,
            instruction::SwapExactIn {
                a_to_b: true,
                amount_in: 1_000,
                min_amount_out: 0,
            },
        ),
        AmmError::InvalidMint.into(),
    );
}
#[test]
fn wrong_vault_rejected() {
    let mut f = Fixture::funded();
    let fake = f.foreign_ata(f.mints[0]);
    let mut a = f.accounts();
    a.vault_a = fake;
    f.reject(
        ix(
            a,
            instruction::SwapExactIn {
                a_to_b: true,
                amount_in: 1_000,
                min_amount_out: 0,
            },
        ),
        AmmError::InvalidVault.into(),
    );
}
#[test]
fn another_users_account_rejected() {
    let mut f = Fixture::funded();
    let fake = f.foreign_ata(f.mints[0]);
    let mut a = f.accounts();
    a.user_a = fake;
    f.reject(
        ix(
            a,
            instruction::SwapExactIn {
                a_to_b: true,
                amount_in: 1_000,
                min_amount_out: 0,
            },
        ),
        anchor_lang::error::ErrorCode::ConstraintTokenOwner.into(),
    );
}
#[test]
fn slippage_enforced_for_all_operations() {
    let mut f = Fixture::funded();
    for instruction in [
        f.swap(true, 1_000_000, 40_000_000),
        f.add(1_000_000, 4_000_000, 2_000_001),
        f.remove(1_000_000, 500_001, 0),
    ] {
        f.reject(instruction, AmmError::SlippageExceeded.into());
    }
}
#[test]
fn second_transfer_failure_rolls_back_first() {
    let mut f = Fixture::funded();
    f.reject(f.add(20_000_000, 80_000_000, 0), 1);
    f.reject(f.swap(true, INITIAL, 0), 1);
}
#[test]
fn reversed_and_identical_mints_rejected() {
    for identical in [false, true] {
        let mut f = Fixture::new();
        let mut instruction = f.initialize();
        instruction.accounts[1].pubkey = f.mints[1];
        instruction.accounts[2].pubkey = if identical { f.mints[1] } else { f.mints[0] };
        let pool = Pubkey::find_program_address(
            &[
                b"pool",
                instruction.accounts[1].pubkey.as_ref(),
                instruction.accounts[2].pubkey.as_ref(),
            ],
            &ID,
        )
        .0;
        instruction.accounts[3].pubkey = pool;
        for (index, seed) in [
            (4, b"vault_a".as_slice()),
            (5, b"vault_b".as_slice()),
            (6, b"lp_mint".as_slice()),
        ] {
            instruction.accounts[index].pubkey =
                Pubkey::find_program_address(&[seed, pool.as_ref()], &ID).0;
        }
        f.reject(instruction, AmmError::InvalidMintPair.into());
    }
}
#[test]
fn cannot_withdraw_without_lp_and_zero_output_rejected() {
    let mut f = Fixture::funded();
    let other = f.foreign_ata(f.lp);
    let move_lp = spl_token_2022::instruction::transfer_checked(
        &token_2022::ID,
        &f.tokens[2],
        &f.lp,
        &other,
        &f.user.pubkey(),
        &[],
        19_000_000,
        6,
    )
    .unwrap();
    f.send(&[move_lp]).unwrap();
    f.reject(f.remove(1_000_001, 0, 0), 1);
    f.reject(f.swap(true, 1, 0), AmmError::ZeroOutput.into());
}
#[test]
fn arithmetic_extremes_and_rounding() {
    assert_eq!(
        amm::math::deposit(u64::MAX, u64::MAX, 0, 0, 0).unwrap(),
        (u64::MAX, u64::MAX, u64::MAX)
    );
    assert_eq!(
        amm::math::mul_div(u64::MAX, u64::MAX, u64::MAX, true).unwrap(),
        u64::MAX
    );
    assert!(amm::math::mul_div(u64::MAX, u64::MAX, 1, false).is_err());
    assert!(amm::math::mul_div(1, 1, 0, false).is_err());
    assert_eq!(amm::math::deposit(2, 4, 3, 7, 5).unwrap(), (2, 3, 2));
    let mut f = Fixture::ready();
    f.reject(f.swap(true, 100, 0), AmmError::InsufficientLiquidity.into());
}

#[test]
fn signature_required_and_legacy_program_rejected() {
    let mut f = Fixture::funded();
    let mut instruction = f.swap(true, 1000, 0);
    instruction.accounts[0].is_signer = false;
    let keys = [
        f.pool,
        f.lp,
        f.vaults[0],
        f.vaults[1],
        f.tokens[0],
        f.tokens[1],
        f.tokens[2],
    ];
    let before: Vec<_> = keys.iter().map(|k| f.svm.get_account(k)).collect();
    f.svm.expire_blockhash();
    let tx = Transaction::new(
        &[&f.payer],
        Message::new(&[instruction], Some(&f.payer.pubkey())),
        f.svm.latest_blockhash(),
    );
    let failure = f.svm.send_transaction(tx).unwrap_err();
    assert_eq!(
        failure.err,
        TransactionError::InstructionError(
            0,
            InstructionError::Custom(anchor_lang::error::ErrorCode::AccountNotSigner.into())
        )
    );
    for (key, original) in keys.iter().zip(before) {
        assert_eq!(f.svm.get_account(key), original);
    }
    let mut a = f.accounts();
    a.token_program = anchor_spl::token::ID;
    f.reject(
        ix(
            a,
            instruction::SwapExactIn {
                a_to_b: true,
                amount_in: 1000,
                min_amount_out: 0,
            },
        ),
        anchor_lang::error::ErrorCode::ConstraintMintTokenProgram.into(),
    );
}
