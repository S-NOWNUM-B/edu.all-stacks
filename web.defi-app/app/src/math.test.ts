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
  assert.equal(formatAmount(123456789n), "123,456789");
});
test("quotes match independent integer examples", () => {
  assert.equal(sqrt(U64_MAX * U64_MAX), U64_MAX);
  assert.deepEqual(swapQuote(1000000n, 10000000n, 40000000n), {
    output: (40000000n * 997000n) / 10997000n,
    fee: 3000n,
  });
  assert.deepEqual(
    depositQuote(5000000n, 30000000n, 10000000n, 40000000n, 20000000n),
    { a: 5000000n, b: 20000000n, shares: 10000000n },
  );
  assert.deepEqual(withdrawQuote(5000000n, 10000000n, 40000000n, 20000000n), {
    a: 2500000n,
    b: 10000000n,
  });
  assert.equal(minimum(10000n, 50), 9950n);
  assert.throws(() => minimum(1n, 50));
});
test("Russian error mapping covers slippage and rejection", () => {
  assert.match(
    explainError(new Error("custom program error: 0x1776")).message,
    /проскальзывания/,
  );
  assert.match(explainError(new Error("User rejected")).message, /отклонили/);
  assert.match(explainError(new Error("Failed to fetch")).message, /RPC/);
});
test("canonical mint order and IDL instruction encoding", async () => {
  const a = "So11111111111111111111111111111111111111112",
    b = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
  const p = await derivePool(a, b);
  assert.deepEqual(p, await derivePool(b, a));
  const instruction = await ammInstruction("swap_exact_in", p, PROGRAM_ID, [
    true,
    100n,
    90n,
  ]);
  assert.equal(instruction.data?.length, 25);
  assert.equal(instruction.accounts?.length, 11);
  assert.equal(instruction.data?.[8], 1);
  assert.equal(instruction.data?.[9], 100);
});
