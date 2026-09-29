# План реализации и решения

1. Исследование: ветки main, task/01-tests, task/02-burn, task/03-escrow прочитаны;
   Anchor 1.1.2 / Solana 3.1.10 / Rust 1.89.0 / LiteSVM 0.10.0 сохраняются.
2. Программа: pool [pool, mint_a, mint_b], vault [vault_a|vault_b, pool],
   LP mint [lp_mint, pool]. Mint A строго меньше B по байтам. Один пул на пару.
3. Четыре инструкции: initialize_pool, add_liquidity, remove_liquidity,
   swap_exact_in. Общая типизированная группа торговых аккаунтов делает ограничения
   явными. Нет произвольных remaining_accounts и UncheckedAccount.
4. Экономика: swap fee 30 bps остаётся LP; sqrt(a*b) при первом депозите.
   Последующие shares=min(floor(max_a*supply/a),floor(max_b*supply/b));
   списания ceil(shares*reserve/supply). Withdrawal округляется вниз.
   Нулевой результат отклоняется. Первый вклад игнорирует пожертвования при
   расчёте shares; существующие резервы достаются первому LP. Пользователь
   защищён min_lp. Пул можно полностью опустошить и повторно наполнить.
5. Безопасность: signer, PDA, stored bump, has_one, mint, authority, Token-2022,
   checked arithmetic, min outputs. Пользователь не может подписать за pool PDA.
   LP supply берётся из mint, резервы — из vault. Ошибка CPI откатывает транзакцию.
6. LiteSVM: 6 позитивных потоков, нули, подмена mint/vault/authority, slippage,
   недостаточный баланс (отказ второго CPI), reversed/identical mint, границы.
7. React + Vite; прямой Solana RPC, Wallet Standard, @solana/kit, без SSR.
   Flat layout: обзор резервов, обмен и ликвидность, история последней транзакции.
8. Проверки, Devnet deploy и четыре операции с реальными Explorer evidence,
   затем русские README/SECURITY/DEMO и проверка clean checkout.

## Компромиссы

- Token-2022 без расширений вместо сложной поддержки transfer fee/hooks:
  сохраняет точные балансы и ограничивает площадь атаки.
- Proportional ceil вместо отказа по строгому ratio: лишние токены остаются у
  пользователя; максимально одна минимальная единица округления на актив.
- Vite вместо Next.js: серверные функции не нужны, статический клиент проще.
- Совместимость с курсом важнее обновления Anchor до последнего major/minor.
