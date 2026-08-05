export const U64_MAX = (1n << 64n) - 1n;
export function parseAmount(text: string, decimals = 6): bigint {
  const normalized = text.trim().replace(",", ".");
  if (!/^\d+(\.\d*)?$/.test(normalized))
    throw new Error("Введите положительное число.");
  const [whole, fraction = ""] = normalized.split(".");
