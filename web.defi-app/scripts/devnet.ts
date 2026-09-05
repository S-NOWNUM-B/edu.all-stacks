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
