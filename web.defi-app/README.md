# FluxPool

Учебный constant-product AMM на Solana Devnet. Два Token-2022 актива, выпуск LP,
добавление и вывод ликвидности, обмен exact-input. Интерфейс на русском.

**Статус:** программа собирается и проверяется в LiteSVM; frontend собирается.
Деплой Devnet и ручной поток с браузерным кошельком ещё не подтверждены:
на рабочем Mac отсутствует существующий Solana wallet по стандартному пути.
Это не завершённое доказательство выполнения Devnet-части задания.

## Область проекта

Это университетский MVP, без backend, базы данных, авторизации, Mainnet,
фарминга, управления протоколом и произвольного административного вывода.
Используйте только тестовые активы. Профессионального аудита нет.

## Архитектура

```mermaid
flowchart LR
  A[Браузер: React + Vite] --> B[Кошелёк: Wallet Standard]
  B --> C[Solana RPC: Devnet]
  C --> D[Anchor AMM]
  D --> E[Token-2022]
```

Браузер получает одну согласованную RPC-снимку резервов и supply через
`getMultipleAccounts`, рассчитывает предварительные значения на `bigint`,
формирует инструкции по сгенерированному Anchor IDL. Кошелёк подписывает
version-0 транзакцию. Клиент отправляет её с preflight, проверяет `err` и статус
`confirmed`/`finalized`, затем обновляет балансы. Подписи показываются только
после настоящей отправки; неподтверждённая операция не объявляется успешной.
Все суммы и проверки повторно вычисляются программой.

## Зафиксированный стек

| Компонент | Версия |
|---|---|
| Anchor CLI / anchor-lang / anchor-spl | 1.1.2 |
| Solana CLI (Agave) | 3.1.10 |
| Rust | 1.89.0 |
| LiteSVM | 0.10.0 |
| Node.js, проверенное окружение | 24.20.0 |
| pnpm | 12.3.4 |
| React / Vite / TypeScript | 19.3.0 / 8.3.0 / 5.9.3 |
| @solana/kit | 8.3.0 |
| @solana-program/token-2022 | 0.17.0 |
| Wallet Standard app / Solana features | 1.1.1 / 1.5.0 |

Rust-стек соответствует ветке `task/03-escrow` репозитория
[учебных заданий](https://github.com/S-NOWNUM-B/edu.solana-it-startup.2026/tree/task/03-escrow).
Изучены также `main`, `task/01-tests`, `task/02-burn`. Учебные программы и история
заданий сюда не перенесены. Более новый Anchor не нужен для требований MVP.

Использованные источники API:
[Anchor 1.1.2 CpiContext](https://docs.rs/anchor-lang/1.1.2/anchor_lang/context/struct.CpiContext.html),
[LiteSVM 0.10.0](https://docs.rs/litesvm/0.10.0/litesvm/),
[Solana Kit transactions](https://www.solanakit.com/docs/advanced-guides/transactions),
[Token-2022 JS client](https://github.com/solana-program/token-2022/tree/main/clients/js),
[Wallet Standard](https://github.com/anza-xyz/wallet-standard).
Типы SDK дополнительно проверены в установленных пакетах. Lockfiles фиксируют
транзитивные зависимости. `web3.js` и Anchor TypeScript client не используются.

## Инструкции программы

| Инструкция | Аргументы | Поведение |
|---|---|---|
| `initialize_pool` | нет | Создаёт pool, два vault и LP mint для переданной отсортированной пары |
| `add_liquidity` | `max_a, max_b, min_lp: u64` | Списывает пропорциональные суммы, выпускает LP; излишек лимита остаётся у пользователя |
| `remove_liquidity` | `lp_amount, min_a, min_b: u64` | Сжигает LP пользователя и переводит его долю обоих резервов |
| `swap_exact_in` | `a_to_b: bool, amount_in, min_amount_out: u64` | Берёт точный input, переводит рассчитанный output в выбранном направлении |

Суммы — целые минимальные единицы mint. LP имеет 6 decimals. Mint A/B могут иметь
другие decimals; они читаются из mint и передаются в `transfer_checked`.
Программа не принимает ожидаемые резервы, размер комиссии или произвольный
получатель выплаты от клиента. Все token accounts пользователя должны
принадлежать подписавшему кошельку. Для простоты `Trade` также требует LP token
account при swap; frontend создаёт ATA идемпотентно в той же транзакции.

## Аккаунты и PDA

Mint сортируются **по 32 байтам pubkey**, а не по строке base58. A строго меньше B.
Идентичная и перевёрнутая пара отклоняются. Один logical pool на пару и Program ID.

| Аккаунт | Seeds | Назначение и authority | Жизненный цикл |
|---|---|---|---|
| `PoolState` | `[b"pool", mint_a, mint_b]` | State: 5 pubkey, fee_bps, bump; принадлежит AMM | Создаётся один раз, не закрывается |
| `vault_a` | `[b"vault_a", pool]` | Резерв A, Token-2022 owner, authority = pool | Создаётся с пулом, не закрывается |
| `vault_b` | `[b"vault_b", pool]` | Резерв B, Token-2022 owner, authority = pool | Аналогично A |
| `lp_mint` | `[b"lp_mint", pool]` | Token-2022 mint, mint authority = pool, freeze отсутствует | Supply меняется только mint/burn; mint не закрывается |
| ATA пользователя | Стандартные Associated Token seeds с Token-2022 ID | Owner = кошелёк, mint = соответствующий актив | Создаётся по необходимости; вне state AMM |

Vault и LP не контролируются приватным ключом. CPI из vault и mint LP подписывают
seeds pool PDA с сохранённым bump. Rent создания платит инициатор, привилегий
управления чужой ликвидностью это ему не даёт.

## Экономическая модель

Резервы `x`, `y` читаются из Token-2022 vault, `supply` — из LP mint.
Промежуточные значения — checked `u128`, приведение к `u64` проверяется.

### Обмен

```text
net = floor(amount_in × 9970 / 10000)
amount_out = floor(reserve_out × net / (reserve_in + net))
```

В vault поступает весь `amount_in`. Разница `amount_in - net` остаётся LP.
Из-за целочисленного округления фактическая комиссия в минимальных единицах
может превышать ровно 0,30% на величину меньше одной единицы. Нулевой output
отклоняется. Произведение резервов после swap не уменьшается.

### Первое внесение

```text
shares = floor(sqrt(amount_a × amount_b))
```

Целочисленный `isqrt`, без float. Первый LP задаёт начальную цену. При нулевом
supply принимаются обе указанные суммы полностью. Посторонние переводы в vault
считаются пожертвованием: они не дают LP и достаются держателям LP, а при нулевом
supply — следующему первому LP. Не отправляйте токены в vault напрямую.

### Последующие внесения

```text
shares = min(floor(max_a × supply / reserve_a), floor(max_b × supply / reserve_b))
debit_a = ceil(shares × reserve_a / supply)
debit_b = ceil(shares × reserve_b / supply)
```

Списывается только необходимая пропорция. Округление входа вверх защищает
существующих LP от размывания; разница с точной пропорцией меньше одной
минимальной единицы каждого токена. Нулевой shares отклоняется.

### Вывод

```text
out_a = floor(lp_amount × reserve_a / supply)
out_b = floor(lp_amount × reserve_b / supply)
```

LP сжигаются до переводов. Нулевые суммы, нулевой supply и вывод выше supply
отклоняются; недостаток LP на token account отклоняет Token-2022. Последний LP
может вывести все резервы, после этого тот же пул можно наполнить заново.
Самостоятельное сжигание LP через Token-2022 без вызова AMM — безвозвратная
передача доли оставшимся LP; это не вывод ликвидности.

### Проскальзывание

On-chain сравниваются `min_lp`, `min_a`, `min_b`, `min_amount_out`. В интерфейсе
по умолчанию 0,5%, диапазон 0,01–5%. Клиент округляет минимум вниз и не отправляет
операцию с нулевым минимумом. Расчёты frontend справочные: RPC-снимок может
устареть до исполнения. Увеличение допуска повышает риск невыгодной цены.

## Безопасность

- `Signer` обязателен для пользователя; authority каждого его token account проверяется.
- State: PDA seeds и сохранённый bump, `has_one` для mint, vault и LP mint.
- Vault: независимые seeds, mint, PDA authority и Token-2022 owner.
- LP mint: seeds, Token-2022, mint authority = pool. Человек не может выпускать LP.
- Разрешён строго Token-2022 program ID. Критичных `UncheckedAccount` нет.
- Принимаются mint длиной 82 байта, без расширений и freeze authority.
  Transfer fee, hook, permanent delegate и заморозка исключены.
- Переводы только `transfer_checked`; вывод использует `burn_checked`.
- Нет инструкции admin withdrawal. Upgrade authority — отдельный риск ниже.
- Все деления, умножения, сложения и преобразования проверяются.
- Ошибка второго CPI откатывает первый перевод и все изменения state/LP.
  Комиссия сети при отказе может остаться списанной.
- Исходники, IDL и deployment.json содержат только публичные данные;
  program keypair и wallet файлы исключены из Git.

Подробности границ модели и сообщение об уязвимости: [SECURITY.md](SECURITY.md).

## Установка

Команды ниже — **macOS zsh/bash**. Требуются Xcode Command Line Tools,
Node.js 24.20.0, pnpm 12.3.4, Rust 1.89.0, Anchor CLI 1.1.2, Solana CLI 3.1.10
в `PATH`. При использовании fnm установите Node и pnpm (macOS zsh/bash):

```bash
fnm install 24.20.0
fnm use 24.20.0
npm install --global pnpm@12.3.4
```

Это также обходит обнаруженную несовместимость старого Homebrew Corepack с
новым именем entrypoint pnpm 12. Закреплённые CLI можно установить из корня checkout (macOS zsh/bash):

```bash
bash scripts/setup-macos.sh
export PATH="$HOME/.cargo/bin:$HOME/.local/share/fluxpool-toolchain/bin:$HOME/.local/share/fluxpool-toolchain/solana-release/bin:$PATH"
```

Скрипт скачивает официальные релизы и не меняет shell config или кошельки.
Установка Rust/Anchor/Solana также описана в
[официальном руководстве](https://www.anchor-lang.com/docs/installation):
выбирайте именно закреплённые версии, не `latest`.

```bash
git clone https://github.com/S-NOWNUM-B/web.defi-app.git
cd web.defi-app
pnpm install --frozen-lockfile
anchor build
cargo test --workspace --locked
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --locked -- -D warnings
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm dev
```

Откройте `http://127.0.0.1:5173`. `pnpm build` создаёт статический сайт в `app/dist`;
сервер приложения не требуется. Шрифты входят в сборку.

Локальный тестовый кошелёк, RPC и Devnet SOL для Rust-тестов не требуются.
LiteSVM загружает `target/deploy/amm.so`, поэтому сначала нужен `anchor build`.
Секция `programs.localnet` сохраняет ID при первом build: без неё Anchor 1.1.2
автоматически вызывает keys sync, если target/deploy ещё не существует. Клиент
при этом всё равно работает только с Devnet. Anchor 1.1.2 может предупредить о несовпадении автоматически созданного local
program keypair с публичным ID; сборке и LiteSVM это не мешает. **Не меняйте ID
при обычном запуске клиента или тестов существующей программы.**

После изменения программы выполните `anchor build && pnpm sync-idl`, затем
проверьте diff `app/src/amm.json`. Не редактируйте discriminator вручную.

## Тесты

16 сценариев в `programs/amm/tests/amm.rs` + стандартный `test_id`:

1. Инициализация state, vault, LP authority и supply.
2. Первый депозит с точными резервами и `sqrt` shares.
3. Повторный депозит с сохранением лишних токенов у пользователя.
4. A → B: расчёт output, комиссия и рост `k`.
5. B → A: точные изменения балансов.
6. Вывод, burn LP, полный выход и повторное наполнение.
7. Нули во всех финансовых инструкциях.
8. Подмена mint.
9. Подмена vault.
10. Чужой token account.
11. Slippage при swap, deposit и withdrawal.
12. Недостаток второго токена: откат первого CPI; недостаток input swap.
13. Перевёрнутые и одинаковые mint.
14. Недостаток личных LP при достаточном общем supply; нулевой output.
15. Границы `u64/u128`, округление и обмен в пустом пуле.
16. Отсутствующая подпись пользователя и подмена Token-2022 на legacy program.

Негативные сценарии проверяют конкретный код отказа и полное содержимое
задействованных аккаунтов до/после (кроме отдельного fee payer). Тесты независимы.
Четыре TypeScript-теста проверяют точность decimal/u64, экономические quote,
русские ошибки и каноническую пару/кодирование по IDL.

## Devnet

Публичный Program ID, соответствующий локально созданному program keypair:
`FwsExd3P3uUXGhLjBjd7d28r31ovwTyrfbi7YgfhQaC2`.
Cluster: **devnet**. [Страница адреса в Explorer](https://explorer.solana.com/address/FwsExd3P3uUXGhLjBjd7d28r31ovwTyrfbi7YgfhQaC2?cluster=devnet).
Это ссылка на адрес, **не подтверждение деплоя**. Адрес пула и transaction
signatures отсутствуют: реальный деплой пока не выполнен. В deployment.json
хранятся `null`, а интерфейс честно предлагает выбрать mint.

### Развёртывание своим кошельком

Нужен существующий локальный Devnet keypair и тестовый SOL. Не отправляйте ключи
в чат и не добавляйте их в Git. Все команды — macOS zsh/bash.

```bash
export SOLANA_WALLET="$HOME/.config/solana/id.json"
solana balance --url devnet --keypair "$SOLANA_WALLET"
bash scripts/deploy.sh
pnpm demo run
```

`deploy.sh` сначала выполняет проверки, затем сверяет local program keypair с IDL
и разворачивает программу строго с `--url devnet`. Для **своего нового деплоя из
чистого checkout** program keypair создаст `anchor build`; после этого выполните:

```bash
anchor keys sync
anchor build
pnpm sync-idl
bash scripts/deploy.sh
pnpm demo run
```

Новый Program ID будет отличаться. Не заменяйте существующий keypair при обновлении
уже развёрнутой программы. Сохраните локальный program keypair вне Git для
дальнейших upgrade; wallet остаётся upgrade authority.

`pnpm demo run` проверяет genesis hash Devnet и наличие executable программы,
создаёт два mint без расширений, ATA, выпускает тестовые токены, создаёт пул,
вносит ликвидность, меняет A → B и B → A, выводит часть LP. После каждого шага
сохраняет публичные адреса и реальные подписи в `app/src/deployment.json`.
Сверяет резервы, LP supply и `meta.err` каждой транзакции. Повторный `run` создаёт
новую демонстрационную пару; старые пулы остаются в Devnet.

Для выдачи токенов подключённому браузерному кошельку выполните
`pnpm demo fund <публичный адрес кошелька>` в macOS zsh/bash. Подписывает локальный
mint authority; это демо-скрипт, не привилегия AMM. Получателю отдельно нужен Devnet
SOL из [официального faucet](https://faucet.solana.com/). После обновления
deployment.json перезапустите frontend или повторите `pnpm build`.

### Ручная проверка

Подключите Phantom/Solflare с Wallet Standard и выберите Devnet. Загрузите пул,
проверьте личные балансы, внесите ликвидность, проверьте рост LP, обменяйте в обе
стороны, выведите LP и откройте настоящую подпись в Explorer. Проверьте отказ
подписи, слишком большой input и slippage при изменении резервов до исполнения.
Этот поток не считается проверенным до фактического выполнения с кошельком.

## Риски

- **Impermanent loss:** стоимость доли LP может отстать от хранения активов.
- **Price impact:** крупный обмен в малом пуле существенно меняет цену.
- **MEV/front-running:** min-out ограничивает результат, но не устраняет sandwich.
- **Низкая ликвидность и округление:** минимальные единицы важны для маленьких сумм.
- **Первоначальная цена:** первый LP задаёт соотношение резервов; oracle отсутствует.
- **Mint authority:** создатель demo-токенов может допечатывать их; LP mint ему недоступен.
- **Прямые пожертвования и burn:** не возвращаются по запросу отправителя.
- **Upgrade authority:** владелец ключа обновления способен заменить код программы.
  Отсутствие admin withdrawal не защищает от злонамеренного upgrade.
- **Token-2022:** поддерживается только узкое подмножество без расширений.
- **RPC/Devnet:** ограничения запросов, задержки, сброс состояния и отсутствие SLA.
- **Аудит:** код не проходил независимый профессиональный аудит.

## Ограничения Mainnet

Нужны независимый аудит, property/fuzz и длительные invariant-тесты,
экономическое моделирование (в том числе donation/initial-liquidity attacks),
анализ MEV, политика upgrade authority, production RPC, мониторинг и отдельная
модель безопасности каждого разрешаемого Token-2022 extension.
Проект намеренно не предоставляет Mainnet-переключатель.

## Соответствие требованиям

| Требование | Реализация | Подтверждение |
|---|---|---|
| Подключение кошелька | Wallet Standard, `wallet.ts` | Код; ручная проверка с кошельком ожидается |
| PDA state | `PoolState`, `contexts.rs` | LiteSVM initialize |
| SPL integration | Token-2022, checked CPI | Все интеграционные тесты |
| Добавление ликвидности | `add_liquidity` | LiteSVM; Devnet ожидается |
| Вывод ликвидности | `remove_liquidity` | LiteSVM; Devnet ожидается |
| Swap | `swap_exact_in` | Обе стороны в LiteSVM; Devnet ожидается |
| Комиссия | Константа 30 bps | Расчёт балансов и `k` |
| Safe arithmetic | checked u128, `isqrt` | Граничный тест |
| 5+ тестов | 16 сценариев LiteSVM | `cargo test --workspace --locked` |
| 2+ negative | Нули, подмены, баланс, slippage, rollback | Точные коды и снимки аккаунтов |
| Русский интерфейс | React, responsive CSS | Desktop/mobile browser inspection |
| Devnet | Скрипты deploy/demo | Не выполнено: требуется локальный wallet |

## Навигация по коду

- `programs/amm/src/contexts.rs` — ограничения аккаунтов, основная граница безопасности.
- `programs/amm/src/math.rs` — формулы и округление.
- `programs/amm/src/lib.rs` — инструкции и CPI.
- `programs/amm/tests/amm.rs` — исполняемые интеграционные сценарии.
- `app/src/client.ts`, `wallet.ts` — RPC, IDL и подпись кошельком.
- `app/src/App.tsx`, `style.css` — русские формы и визуальная система.
- `scripts/deploy.sh`, `scripts/devnet.ts` — воспроизводимые Devnet-операции.
- [AGENTS.md](AGENTS.md) — навыки, правила и проверки.
- [DEMO.md](DEMO.md) — сценарий защиты на 3–5 минут.

Полные результаты проверок и оставшиеся блокеры: [VERIFICATION.md](VERIFICATION.md).
