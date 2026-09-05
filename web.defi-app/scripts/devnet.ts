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
