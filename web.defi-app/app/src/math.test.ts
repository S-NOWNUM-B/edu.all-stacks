import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseAmount,
  formatAmount,
  sqrt,
  swapQuote,
  depositQuote,
  withdrawQuote,
  minimum,
  U64_MAX,
} from "./math";
import { explainError } from "./errors";
import { ammInstruction, derivePool, PROGRAM_ID } from "./client";

test("decimal input preserves u64 precision", () => {
  assert.equal(parseAmount("18446744073709.551615"), U64_MAX);
  assert.equal(parseAmount("1,000001"), 1000001n);
  for (const value of [
    "-1",
    "1e6",
    "NaN",
    "0",
    "0.0000001",
    "18446744073709.551616",
  ])
    assert.throws(() => parseAmount(value));
