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
