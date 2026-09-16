import { readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { strict as assert } from "node:assert";
import {
  address,
  signature as parseSignature,
  createKeyPairSignerFromBytes,
  generateKeyPairSigner,
  createTransactionMessage,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  appendTransactionMessageInstructions,
  signTransactionMessageWithSigners,
  getBase64EncodedWireTransaction,
  getSignatureFromTransaction,
  pipe,
  type Instruction,
} from "@solana/kit";
import { getCreateAccountInstruction } from "@solana-program/system";
import {
  getInitializeMint2Instruction,
  getMintToCheckedInstruction,
  TOKEN_2022_PROGRAM_ADDRESS,
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstructionAsync,
} from "@solana-program/token-2022";
import {
  ammInstruction,
  derivePool,
  ensureAccounts,
  explorer,
  loadPool,
  PROGRAM_ID,
  rpc,
} from "../app/src/client";
import { confirm } from "../app/src/wallet";
import { swapQuote, withdrawQuote } from "../app/src/math";

const walletPath =
  process.env.SOLANA_WALLET ?? `${homedir()}/.config/solana/id.json`;
const signer = await createKeyPairSignerFromBytes(
  new Uint8Array(JSON.parse(await readFile(walletPath, "utf8"))),
);
if (
  (await rpc.getGenesisHash().send()) !==
  "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG"
)
  throw new Error("Разрешён только Solana Devnet.");
console.log(`Кошелёк: ${signer.address}`);
async function send(instructions: readonly Instruction[]) {
  const { value: blockhash } = await rpc
    .getLatestBlockhash({ commitment: "confirmed" })
    .send();
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayerSigner(signer, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash(blockhash, m),
    (m) => appendTransactionMessageInstructions(instructions, m),
  );
  const tx = await signTransactionMessageWithSigners(message);
  const signature = getSignatureFromTransaction(tx);
  await rpc
    .sendTransaction(getBase64EncodedWireTransaction(tx), {
      encoding: "base64",
      preflightCommitment: "confirmed",
      skipPreflight: false,
      maxRetries: 3n,
    })
    .send();
  console.log(explorer(signature));
  await confirm(signature, blockhash.lastValidBlockHeight);
  return signature;
}
const file = new URL("../app/src/deployment.json", import.meta.url);
const mode = process.argv[2] ?? "run";
if (mode === "fund") {
  const config = JSON.parse(await readFile(file, "utf8"));
  if (!config.mintA || !config.mintB)
    throw new Error("Сначала запустите pnpm demo run.");
  const owner = address(process.argv[3] ?? signer.address);
  const instructions: Instruction[] = [];
  for (const mint of [address(config.mintA), address(config.mintB)]) {
    const [token] = await findAssociatedTokenPda({
      owner,
      mint,
      tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
    });
    instructions.push(
      await getCreateAssociatedTokenIdempotentInstructionAsync({
        payer: signer,
        owner,
        mint,
        tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
      }),
    );
    instructions.push(
      getMintToCheckedInstruction({
        mint,
        token,
        mintAuthority: signer,
        amount: 1_000_000_000n,
        decimals: 6,
      }),
    );
  }
  await send(instructions);
  console.log(`Выдано по 1000 демо-токенов: ${owner}`);
} else if (mode === "run") {
  const program = await rpc.getAccountInfo(PROGRAM_ID).send();
  if (!program.value?.executable)
    throw new Error("Сначала разверните AMM: bash scripts/deploy.sh");
  const mints = await Promise.all([
    generateKeyPairSigner(),
    generateKeyPairSigner(),
  ]);
  const mintIxs: Instruction[] = [];
  const rent = await rpc.getMinimumBalanceForRentExemption(82n).send();
  for (const mint of mints) {
    mintIxs.push(
      getCreateAccountInstruction({
        payer: signer,
        newAccount: mint,
        lamports: rent,
        space: 82n,
        programAddress: TOKEN_2022_PROGRAM_ADDRESS,
      }),
    );
    mintIxs.push(
      getInitializeMint2Instruction({
        mint: mint.address,
        decimals: 6,
        mintAuthority: signer.address,
        freezeAuthority: null,
      }),
    );
  }
  const mintTransaction = await send(mintIxs);
  const p = await derivePool(mints[0].address, mints[1].address);
  const transactions: Record<string, string> = { createMints: mintTransaction };
  const persist = () =>
    writeFile(
      file,
      JSON.stringify(
        {
          cluster: "devnet",
          programId: PROGRAM_ID,
          mintA: p.mintA,
          mintB: p.mintB,
          pool: p.pool,
          transactions,
        },
        null,
        2,
      ) + "\n",
    );
  await persist();
  transactions.initialize = await send([
    await ammInstruction("initialize_pool", p, signer.address),
  ]);
  await persist();
  const accounts: Instruction[] = await ensureAccounts(p, signer);
  for (const mint of [p.mintA, p.mintB]) {
    const [token] = await findAssociatedTokenPda({
      owner: signer.address,
      mint,
      tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
    });
    accounts.push(
      getMintToCheckedInstruction({
        mint,
        token,
        mintAuthority: signer,
        amount: 1_000_000_000n,
        decimals: 6,
      }),
    );
  }
  transactions.fund = await send(accounts);
  await persist();
  transactions.add = await send([
    await ammInstruction("add_liquidity", p, signer.address, [
      100_000_000n,
      400_000_000n,
      200_000_000n,
    ]),
  ]);
  await persist();
  let state = await loadPool(p, signer.address);
  assert.equal(state.supply, 200_000_000n);
  assert.equal(state.reserveA, 100_000_000n);
  assert.equal(state.reserveB, 400_000_000n);
  for (const direction of [true, false]) {
    const amount = 1_000_000n;
    const expected: bigint = swapQuote(
      amount,
      direction ? state.reserveA : state.reserveB,
      direction ? state.reserveB : state.reserveA,
    ).output;
    const before = state;
    transactions[direction ? "swapAtoB" : "swapBtoA"] = await send([
      await ammInstruction("swap_exact_in", p, signer.address, [
        direction,
        amount,
        expected,
      ]),
    ]);
    await persist();
    state = await loadPool(p, signer.address);
    assert.equal(
      direction ? state.reserveA : state.reserveB,
      (direction ? before.reserveA : before.reserveB) + amount,
    );
    assert.equal(
      direction ? state.reserveB : state.reserveA,
      (direction ? before.reserveB : before.reserveA) - expected,
    );
  }
  const lp = 20_000_000n;
  const outputs = withdrawQuote(
    lp,
    state.reserveA,
    state.reserveB,
    state.supply,
  );
  transactions.remove = await send([
    await ammInstruction("remove_liquidity", p, signer.address, [
      lp,
      outputs.a,
      outputs.b,
    ]),
  ]);
  await persist();
  const after = await loadPool(p, signer.address);
  assert.equal(after.supply, state.supply - lp);
  assert.equal(after.reserveA, state.reserveA - outputs.a);
  assert.equal(after.reserveB, state.reserveB - outputs.b);
  for (const signature of Object.values(transactions)) {
    const tx = await rpc
      .getTransaction(parseSignature(signature), {
        encoding: "json",
        commitment: "confirmed",
        maxSupportedTransactionVersion: 0,
      })
      .send();
    assert.ok(tx);
    assert.equal(tx.meta?.err, null);
  }
  console.log(`Проверено. Пул: ${explorer(p.pool, "address")}`);
} else {
  throw new Error("Команда: pnpm demo run | pnpm demo fund <адрес кошелька>");
}
