# FluxPool — инструкции разработки

## Доступные агенты, навыки и инструменты

Проверен каталог навыков текущей сессии Codex. Доступны роли Software Architect,
Frontend Developer, UI Designer, UX Architect, Security Engineer, Code Reviewer,
Technical Writer, SRE и общие навыки architecture, testing-patterns,
frontend-design, react-patterns, documentation-writer, deployment-procedures,
code-review, accessibility-проверки в frontend-design. Специализированных навыков
Rust, Solana, Anchor и аудита смарт-контрактов в каталоге нет; API проверяются
по официальной документации закреплённых версий и исходникам crates.
Доступны shell, GitHub MCP, web, браузерная автоматизация и механизм субагентов.
Субагенты не запускались: реализация выполняется одним агентом.

Выбраны:
- architecture: простая архитектура без backend, PDA, инварианты и компромиссы.
- Security Engineer: модель недоверенного клиента, запрет подмены активов и полномочий.
- testing-patterns: независимые LiteSVM-тесты с точными балансами и проверкой отката.
- frontend-design: компактный русский финансовый интерфейс, адаптивность и доступность.
- documentation-writer: русские инструкции, справка и объяснение экономики;
  структура документов уже утверждена исходным заданием пользователя.
- playwright: реальный браузер, desktop/mobile, клавиатура, пустые состояния.
- deployment-procedures: сборка и тесты перед Devnet, проверка реальных транзакций.

## Правила проекта

- Только этот отдельный репозиторий; учебный репозиторий используется для чтения.
- Никакого backend, Mainnet, админского вывода или фиктивных транзакций.
- Все финансовые ограничения проверяются on-chain; клиентские quote только справочные.
- Token-2022: только mint без расширений и freeze authority.
- Пары сортируются по байтам pubkey; authority vault и LP — pool PDA.
- Checked u128, округление в пользу пула, slippage на всех финансовых операциях.
- Имена кода английские; UI, документация и комментарии русские.
- Ключи не читать в вывод инструментов и не коммитить. Devnet кошелёк задаётся локально.
- Проверять документацию версий, не изобретать API и результаты проверок.

## Проверка (macOS zsh/bash)

```bash
anchor build
cargo test --workspace --locked
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --locked -- -D warnings
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```
