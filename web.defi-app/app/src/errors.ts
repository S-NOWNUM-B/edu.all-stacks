export function explainError(error: unknown): {
  message: string;
  details: string;
} {
  const details =
    error instanceof Error
      ? `${error.message}\n${JSON.stringify(error, (_, v) => (typeof v === "bigint" ? v.toString() : v))}`
      : String(error);
  const text = details.toLowerCase();
  const match =
    text.match(/custom program error: (0x[0-9a-f]+)/) ??
    text.match(/custom[^0-9]*(\d+)/);
  const code = match ? Number(match[1]) : 0;
  let message = "Операция не выполнена. Проверьте данные и повторите попытку.";
