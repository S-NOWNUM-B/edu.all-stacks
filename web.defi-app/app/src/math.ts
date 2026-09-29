export const U64_MAX = (1n << 64n) - 1n;
export function parseAmount(text: string, decimals = 6): bigint {
  const normalized = text.trim().replace(",", ".");
  if (!/^\d+(\.\d*)?$/.test(normalized))
    throw new Error("Введите положительное число.");
  const [whole, fraction = ""] = normalized.split(".");
  if (fraction.length > decimals)
    throw new Error(`Допустимо не более ${decimals} знаков после запятой.`);
  const value =
    BigInt(whole) * 10n ** BigInt(decimals) +
    BigInt(fraction.padEnd(decimals, "0") || "0");
  if (value <= 0n || value > U64_MAX)
    throw new Error("Количество должно быть больше нуля и помещаться в u64.");
  return value;
}
export function formatAmount(value: bigint, decimals = 6): string {
  const scale = 10n ** BigInt(decimals);
  const whole = (value / scale)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const fraction = (value % scale)
    .toString()
    .padStart(decimals, "0")
    .replace(/0+$/, "");
  return whole + (fraction ? "," + fraction : "");
}
export function sqrt(n: bigint): bigint {
  if (n < 0n) throw new Error("Отрицательное значение.");
  if (n < 2n) return n;
  let x = n,
    y = (x + 1n) / 2n;
  while (y < x) {
    x = y;
    y = (x + n / x) / 2n;
  }
  return x;
}
export function swapQuote(
  input: bigint,
  reserveIn: bigint,
  reserveOut: bigint,
) {
  if (input <= 0n || reserveIn <= 0n || reserveOut <= 0n)
    throw new Error("Недостаточно ликвидности.");
  const net = (input * 9970n) / 10000n;
  return { output: (reserveOut * net) / (reserveIn + net), fee: input - net };
}
export function depositQuote(
  a: bigint,
  b: bigint,
  reserveA: bigint,
  reserveB: bigint,
  supply: bigint,
) {
  if (a <= 0n || b <= 0n) throw new Error("Введите количество обоих токенов.");
  if (supply === 0n) return { a, b, shares: sqrt(a * b) };
  if (reserveA <= 0n || reserveB <= 0n)
    throw new Error("Недостаточно ликвидности.");
  const shares =
    (a * supply) / reserveA < (b * supply) / reserveB
      ? (a * supply) / reserveA
      : (b * supply) / reserveB;
  return {
    a: (shares * reserveA + supply - 1n) / supply,
    b: (shares * reserveB + supply - 1n) / supply,
    shares,
  };
}
export function withdrawQuote(
  shares: bigint,
  a: bigint,
  b: bigint,
  supply: bigint,
) {
  if (shares <= 0n || supply <= 0n || shares > supply)
    throw new Error("Недостаточно LP для вывода.");
  return { a: (shares * a) / supply, b: (shares * b) / supply };
}
export function minimum(amount: bigint, bps: number) {
  if (!Number.isInteger(bps) || bps < 1 || bps > 500)
    throw new Error("Проскальзывание должно быть от 0,01% до 5%.");
  const min = (amount * BigInt(10000 - bps)) / 10000n;
  if (min <= 0n)
    throw new Error("Сумма слишком мала: результат округляется до нуля.");
  return min;
}
