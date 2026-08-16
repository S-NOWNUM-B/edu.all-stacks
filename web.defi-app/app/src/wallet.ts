import { getWallets } from "@wallet-standard/app";
import {
  StandardConnect,
  StandardDisconnect,
  StandardEvents,
  type StandardConnectFeature,
  type StandardDisconnectFeature,
  type StandardEventsFeature,
} from "@wallet-standard/features";
import {
  SolanaSignTransaction,
  type SolanaSignTransactionFeature,
} from "@solana/wallet-standard-features";
import type { Wallet, WalletAccount } from "@wallet-standard/base";
import {
  address,
  appendTransactionMessageInstructions,
  compileTransaction,
  createTransactionMessage,
  getTransactionEncoder,
  getTransactionDecoder,
  getBase64EncodedWireTransaction,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  pipe,
  type Instruction,
  type Signature,
} from "@solana/kit";
import { rpc } from "./client";
export type CompatibleWallet = Wallet & {
  features: StandardConnectFeature &
    SolanaSignTransactionFeature &
    Partial<StandardDisconnectFeature & StandardEventsFeature>;
};
export function wallets(): CompatibleWallet[] {
  return getWallets()
    .get()
    .filter(
      (w): w is CompatibleWallet =>
        StandardConnect in w.features &&
        SolanaSignTransaction in w.features &&
        w.chains.includes("solana:devnet"),
    );
}
export const watchWallets = (update: () => void) => {
  const off1 = getWallets().on("register", update),
    off2 = getWallets().on("unregister", update);
  return () => {
    off1();
    off2();
  };
};
export async function connect(wallet: CompatibleWallet) {
  const result = await wallet.features[StandardConnect].connect();
  const account = result.accounts.find(
    (a) =>
      a.chains.includes("solana:devnet") &&
      a.features.includes(SolanaSignTransaction),
  );
  if (!account)
    throw new Error("Кошелёк не предоставил аккаунт Solana Devnet.");
  return account;
}
export async function disconnect(wallet: CompatibleWallet) {
  await wallet.features[StandardDisconnect]?.disconnect();
}
export function watchAccount(
  wallet: CompatibleWallet,
  update: (account?: WalletAccount) => void,
) {
  return wallet.features[StandardEvents]?.on("change", (event) => {
    if (event.accounts)
      update(
        event.accounts.find(
          (a) =>
            a.chains.includes("solana:devnet") &&
            a.features.includes(SolanaSignTransaction),
        ),
      );
  });
}
export type TxStatus = { phase: string; signature?: string };
export async function confirm(
  signature: Signature,
  lastValidBlockHeight: bigint,
) {
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    const result = await rpc
      .getSignatureStatuses([signature], { searchTransactionHistory: true })
      .send();
    const status = result.value[0];
    if (status?.err)
      throw new Error(`Ошибка транзакции: ${JSON.stringify(status.err)}`);
    if (
      status?.confirmationStatus === "confirmed" ||
      status?.confirmationStatus === "finalized"
    )
      return;
    if (
      (await rpc.getBlockHeight({ commitment: "confirmed" }).send()) >
      lastValidBlockHeight
    )
      throw new Error("Время действия транзакции истекло.");
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }
  throw new Error("Время ожидания подтверждения истекло.");
}
export async function sendWallet(
  wallet: CompatibleWallet,
  account: WalletAccount,
  instructions: readonly Instruction[],
  update: (state: TxStatus) => void,
) {
  update({ phase: "Подготовка транзакции" });
  const { value: latest } = await rpc
    .getLatestBlockhash({ commitment: "confirmed" })
    .send();
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayer(address(account.address), m),
    (m) => setTransactionMessageLifetimeUsingBlockhash(latest, m),
    (m) => appendTransactionMessageInstructions(instructions, m),
  );
  const transaction = new Uint8Array(
    getTransactionEncoder().encode(compileTransaction(message)),
  );
  update({ phase: "Ожидание подписи в кошельке" });
  const [signed] = await wallet.features[SolanaSignTransaction].signTransaction(
    { account, chain: "solana:devnet", transaction },
  );
  if (!signed) throw new Error("Кошелёк не вернул подписанную транзакцию.");
  const wire = getBase64EncodedWireTransaction(
    getTransactionDecoder().decode(signed.signedTransaction),
  );
  const signature = await rpc
    .sendTransaction(wire, {
      encoding: "base64",
      preflightCommitment: "confirmed",
      skipPreflight: false,
      maxRetries: 3n,
    })
    .send();
  update({ phase: "Транзакция отправлена", signature });
  update({ phase: "Подтверждение в сети", signature });
  await confirm(signature, latest.lastValidBlockHeight);
  update({ phase: "Транзакция подтверждена", signature });
  return signature;
}
