export function explainError(error: unknown): {
  message: string;
  details: string;
} {
  const details =
    error instanceof Error
      ? `${error.message}\n${JSON.stringify(error, (_, v) => (typeof v === "bigint" ? v.toString() : v))}`
