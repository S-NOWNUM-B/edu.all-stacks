<div align="center">

# All Stacks

**Сборник учебных материалов и практических заданий по разным языкам и технологиям**

</div>

---

## Содержание

- [Учебные курсы](#учебные-курсы)
- [Веб-проекты](#веб-проекты)
- [Solana-курс](#solana-курс)
- [Быстрый старт](#быстрый-старт)

---

## Учебные курсы

| Папка | Что внутри |
| :-- | :-- |
| [edu.javascript](edu.javascript/) | Упражнения на чистом JavaScript |
| [edu.typescript](edu.typescript/) | Упражнения по типизации и итоговый консольный проект |
| [edu.layout](edu.layout/) | Практика вёрстки: Flexbox, Grid, макеты |
| [edu.react](edu.react/) | Теория и практические проекты на React |
| [edu.react.2025](edu.react.2025/) | Аудиторные, домашние и рубежные работы по React |
| [edu.front-react.2026](edu.front-react.2026/) | Лабораторные по React, TypeScript, Vite, Next.js и мобильной разработке |
| [edu.js-advanced.2026](edu.js-advanced.2026/) | Лабораторные по продвинутому JavaScript и паттернам |
| [edu.next-js](edu.next-js/) | Теория и практический проект на Next.js |
| [edu.java](edu.java/) | Теория и задания на Java 17: от основ до Spring |
| [edu.python](edu.python/) | Десять консольных программ на Python |
| [edu.solana-it-startup.2026](edu.solana-it-startup.2026/) | Задания по Solana: Rust, Anchor, клиенты и программы |

## Веб-проекты

| Папка | Что внутри | Основной стек |
| :-- | :-- | :-- |
| [web.cinema](web.cinema/) | Онлайн-кинотеатр | Next.js, React, TypeScript, Tailwind CSS |
| [web.defi-app](web.defi-app/) | FluxPool: учебный AMM в Solana Devnet | Anchor, Rust, React, Vite |
| [web.fullstackforge](web.fullstackforge/) | Сайт-портфолио | Next.js, React, TypeScript, Firebase |

---

## Solana-курс

Задания курса Superteam KZ. Каждая папка собирается отдельно.

| Папка | Задания | README |
| :-- | :-- | :-- |
| `platform_01-03` | Задания платформы: тесты токен-программы, сжигание, escrow | [открыть](edu.solana-it-startup.2026/platform_01-03/README.md) |
| `task_03_rust-cli` | Консольный учёт кошельков на стандартной библиотеке Rust | [открыть](edu.solana-it-startup.2026/task_03_rust-cli/README.md) |
| `task_04_hello-devnet` | Первая программа в Devnet | [открыть](edu.solana-it-startup.2026/task_04_hello-devnet/README.md) |
| `task_05-14_vault` | Счётчик, профиль, SPL-токен, DeFi, RPC-дашборд, CPI, платежи и liquidity vault | [открыть](edu.solana-it-startup.2026/task_05-14_vault/README.md) |

Курс перенесён из форка [edu.solana-it-startup.2026](https://github.com/S-NOWNUM-B/edu.solana-it-startup.2026) вместе с историей коммитов и авторами. Исходный starter-проект принадлежит [SuperteamKZ/education](https://github.com/SuperteamKZ/education); отдельной лицензии в нём нет.

Команды внутри README курса ссылаются на ветки исходного форка.

---

## Быстрый старт

```bash
git clone https://github.com/S-NOWNUM-B/edu.all-stacks.git
cd edu.all-stacks
```

Общей сборки у репозитория нет: зависимости ставятся в папке конкретного проекта, подробности — в его README.

| Стек | Что нужно | Пример |
| :-- | :-- | :-- |
| JavaScript, TypeScript, React, Next.js | Node.js, pnpm | `cd web.cinema/web && pnpm install && pnpm dev` |
| Java | JDK 17, установленный Gradle | `cd edu.java/practical-tasks/01-basics && gradle build` |
| Python | Python 3 | `python3 edu.python/001_calculator/main.py` |
| Solana | Rust, Solana CLI, Anchor | `cd edu.solana-it-startup.2026/task_05-14_vault && anchor build --ignore-keys` |

Секреты в репозиторий не добавляются: настройки задаются локально в `.env`-файлах.
