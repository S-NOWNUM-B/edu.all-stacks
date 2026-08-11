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
  if (/reject|denied|declined|4001/.test(text))
    message = "Вы отклонили подпись транзакции.";
  else if (code === 6006 || /slippage/.test(text))
    message = "Цена изменилась сильнее допустимого проскальзывания.";
  else if (
    /insufficient funds for (fee|rent)|insufficientfundsfor(rent|fee)/.test(
      text,
    )
  )
    message = "Недостаточно SOL для комиссии сети и создания аккаунтов.";
  else if (code === 1 || /insufficient funds|insufficientfunds/.test(text))
    message = "Недостаточно токенов на балансе.";
  else if (code === 3012 || /accountnotinitialized/.test(text))
    message = "Пул ещё не инициализирован.";
  else if (code === 6005) message = "Недостаточно ликвидности в пуле.";
  else if (code === 6007)
    message = "Сумма слишком мала: результат округляется до нуля.";
  else if (code === 6000) message = "Количество должно быть больше нуля.";
  else if (/timeout|expired|истекло/.test(text))
    message =
      "Время ожидания истекло. Проверьте транзакцию в Explorer перед повторной отправкой.";
  else if (/fetch|network|429|403|503|rpc/.test(text))
    message = "Не удалось связаться с Solana RPC. Повторите попытку позже.";
  else if (/simulation/.test(text))
    message =
      "Проверка транзакции не пройдена. Обновите балансы и проверьте суммы.";
  else if (/[а-яё]/i.test(details))
    message = error instanceof Error ? error.message : String(error);
  return { message, details };
}
