import {
  address,
  getAddressEncoder,
  getProgramDerivedAddress,
  getUtf8Encoder,
  createSolanaRpc,
  AccountRole,
  getU64Encoder,
  getBase64Encoder,
  getAddressDecoder,
  getU64Decoder,
  type Address,
  type Instruction,
  type TransactionSigner,
} from "@solana/kit";
import {
  TOKEN_2022_PROGRAM_ADDRESS,
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstructionAsync,
  getMintDecoder,
  getTokenDecoder,
} from "@solana-program/token-2022";
import idl from "./amm.json";

export const PROGRAM_ID = address(idl.address);
export const RPC_URL = "https://api.devnet.solana.com";
export const rpc = createSolanaRpc(RPC_URL);
export const explorer = (value: string, type: "tx" | "address" = "tx") =>
  `https://explorer.solana.com/${type}/${value}?cluster=devnet`;
export const short = (value: string) =>
  `${value.slice(0, 4)}…${value.slice(-4)}`;
const SYSTEM = address("11111111111111111111111111111111");
export type PoolAddresses = Awaited<ReturnType<typeof derivePool>>;
export async function derivePool(first: string, second: string) {
  const enc = getAddressEncoder();
  const sorted = [address(first.trim()), address(second.trim())].sort(
    (a, b) => {
      const x = enc.encode(a),
        y = enc.encode(b);
      for (let i = 0; i < 32; i++) if (x[i] !== y[i]) return x[i] - y[i];
      return 0;
    },
  );
  const [mintA, mintB] = sorted;
  if (mintA === mintB) throw new Error("Выберите два разных mint.");
  const pda = async (seeds: readonly Uint8Array[]) =>
    (
      await getProgramDerivedAddress({
        programAddress: PROGRAM_ID,
        seeds: [...seeds],
      })
    )[0];
  const bytes = (a: Address) => new Uint8Array(enc.encode(a));
  const text = (s: string) => new Uint8Array(getUtf8Encoder().encode(s));
  const pool = await pda([text("pool"), bytes(mintA), bytes(mintB)]);
  const [vaultA, vaultB, lpMint] = await Promise.all(
    ["vault_a", "vault_b", "lp_mint"].map((seed) =>
      pda([text(seed), bytes(pool)]),
    ),
  );
  return { pool, mintA, mintB, vaultA, vaultB, lpMint };
}
export async function userAccounts(p: PoolAddresses, owner: Address) {
  return Promise.all(
    [p.mintA, p.mintB, p.lpMint].map(
      async (mint) =>
        (
          await findAssociatedTokenPda({
            owner,
            mint,
            tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
          })
        )[0],
    ),
  );
}
export async function ensureAccounts(
  p: PoolAddresses,
  signer: TransactionSigner,
) {
  return Promise.all(
    [p.mintA, p.mintB, p.lpMint].map((mint) =>
      getCreateAssociatedTokenIdempotentInstructionAsync({
        payer: signer,
        owner: signer.address,
        mint,
        tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
      }),
    ),
  );
}
export async function ammInstruction(
  name:
    "initialize_pool" | "add_liquidity" | "remove_liquidity" | "swap_exact_in",
  p: PoolAddresses,
  user: Address,
  args: readonly (bigint | boolean)[] = [],
): Promise<Instruction> {
  const def = idl.instructions.find((i) => i.name === name)!;
  const [userA, userB, userLp] = await userAccounts(p, user);
  const keys: Record<string, Address> = {
    user,
    pool: p.pool,
    mint_a: p.mintA,
    mint_b: p.mintB,
    vault_a: p.vaultA,
    vault_b: p.vaultB,
    lp_mint: p.lpMint,
    user_a: userA,
    user_b: userB,
    user_lp: userLp,
    token_program: TOKEN_2022_PROGRAM_ADDRESS,
    system_program: SYSTEM,
  };
  if (args.length !== def.args.length)
    throw new Error("Некорректное число аргументов инструкции.");
  const data = [...def.discriminator];
  for (const arg of args)
    data.push(
      ...(typeof arg === "boolean"
        ? [Number(arg)]
        : getU64Encoder().encode(arg)),
    );
  return {
    programAddress: PROGRAM_ID,
    data: new Uint8Array(data),
    accounts: def.accounts.map((a) => ({
      address: keys[a.name],
      role:
        "signer" in a && a.signer
          ? "writable" in a && a.writable
            ? AccountRole.WRITABLE_SIGNER
            : AccountRole.READONLY_SIGNER
          : "writable" in a && a.writable
            ? AccountRole.WRITABLE
            : AccountRole.READONLY,
    })),
  };
}
export async function loadPool(p: PoolAddresses, owner?: Address) {
  const users = owner ? await userAccounts(p, owner) : [];
  const keys = [
    p.pool,
    p.mintA,
    p.mintB,
    p.vaultA,
    p.vaultB,
    p.lpMint,
    ...users,
  ];
  const response = await rpc
    .getMultipleAccounts(keys, { encoding: "base64", commitment: "confirmed" })
    .send();
  const raw = response.value.map((a) =>
    a ? new Uint8Array(getBase64Encoder().encode(a.data[0])) : null,
  );
  for (const index of [1, 2]) {
    if (
      !raw[index] ||
      response.value[index]?.owner !== TOKEN_2022_PROGRAM_ADDRESS
    )
      throw new Error("Mint не найден или не принадлежит Token-2022.");
    const mint = getMintDecoder().decode(raw[index]!);
    if (raw[index]!.length !== 82 || mint.freezeAuthority.__option === "Some")
      throw new Error("Поддерживаются только mint без расширений и заморозки.");
  }
  if (raw[0]) {
    if (response.value[0]?.owner !== PROGRAM_ID || raw[0].length !== 171)
      throw new Error("Некорректный аккаунт пула.");
    const discriminator = idl.accounts.find(
      (a) => a.name === "PoolState",
    )!.discriminator;
    if (!discriminator.every((v, i) => raw[0]![i] === v))
      throw new Error("Некорректный тип аккаунта пула.");
    const stored = [p.mintA, p.mintB, p.vaultA, p.vaultB, p.lpMint];
    stored.forEach((key, i) => {
      if (
        getAddressDecoder().decode(raw[0]!.slice(8 + i * 32, 40 + i * 32)) !==
        key
      )
        throw new Error("Аккаунты пула не совпадают.");
    });
  }
  const balance = (i: number) => {
    if (!raw[i]) return 0n;
    if (response.value[i]?.owner !== TOKEN_2022_PROGRAM_ADDRESS)
      throw new Error("Некорректный владелец токен-аккаунта.");
    return getTokenDecoder().decode(raw[i]!).amount;
  };
  return {
    initialized: !!raw[0],
    decimalsA: getMintDecoder().decode(raw[1]!).decimals,
    decimalsB: getMintDecoder().decode(raw[2]!).decimals,
    reserveA: balance(3),
    reserveB: balance(4),
    supply: raw[5] ? getU64Decoder().decode(raw[5]!.slice(36, 44)) : 0n,
    balanceA: balance(6),
    balanceB: balance(7),
    balanceLp: balance(8),
    slot: response.context.slot,
  };
}
export type PoolSnapshot = Awaited<ReturnType<typeof loadPool>>;
