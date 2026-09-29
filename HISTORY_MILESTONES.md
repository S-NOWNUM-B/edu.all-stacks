# Проверяемые этапы проектов

Эти этапы составлены по сохранившимся коммитам и текущему коду. Указанные даты
относятся **только к подлинным коммитам**. Порядок внутри единственного коммита
DeFi показывает зависимости модулей, а не доказанную последовательность работы.
Датированные коммиты реконструкции повторно собирают итоговый код и не меняют
датировку подтверждённых этапов.

## web.cinema

| Подтверждённая дата | Этап | Основание |
| --- | --- | --- |
| 1 мая 2026 | Созданы каркас Next.js/TypeScript, pnpm-конфигурация и базовые стили. | `web.cinema/web/package.json`, `web.cinema/web/tsconfig.json`, `web.cinema/web/src/app/global.css`; исходные коммиты `83fd2dec`, `66ce46f6`. |
| 1–2 мая 2026 | Описаны Prisma-модели сериалов, сезонов, эпизодов и жанров, затем SQL-миграции и ограничение уникальности эпизода в сезоне. | `web.cinema/web/prisma/schema/`, `web.cinema/web/prisma/migrations/`; `fb539c03`, `b87ede6a`, `1b71ebf6`, `1eeaf10f`, `a5c684f3`. |
| 2–4 мая 2026 | Добавлены Prisma-клиент, seed с сериалами и медиафайлы. | `web.cinema/web/src/lib/prisma/prisma.ts`, `web.cinema/web/prisma/seed.ts`, `web.cinema/web/public/images/`; `cd7825ae`, `d49e40c`. |
| 15 июня 2026 | Приложение перенесено в `web/`, добавлены Dockerfile и Compose. | `web.cinema/web/Dockerfile`, `web.cinema/web/docker-compose.yml`; `dbb83eae`, `c891cff6`. |
| 15 июня 2026 | Добавлены главная страница каталога и страница сериала по slug с метаданными. | `web.cinema/web/src/app/page.tsx`, `web.cinema/web/src/app/series/[slug]/page.tsx`; `c891cff6`. |
| 15 июня 2026 | Добавлены hero-блок, карусель эпизодов, модальное видео и локальный индикатор прогресса. | `web.cinema/web/src/features/`, `web.cinema/web/src/components/VideoJs.tsx`; `c891cff6`. |

Последний подтверждённый коммит проекта датирован 15 июня. В текущем коде
обнаружены несогласованные пути импортов и обращение к `series.episodes` при
схеме с эпизодами у сезона; работоспособность всего приложения этим журналом
не подтверждается.

## web.fullstackforge

| Подтверждённая дата | Этап | Основание |
| --- | --- | --- |
| 7–8 января 2026 | Отработаны редактирование проектов, публичный каталог, поиск и фильтры. | `web.fullstackforge/src/app/admin/components/ProjectEditor.tsx`, `web.fullstackforge/src/app/(page)/Projects/page.tsx`; `f08f301`, `15376a5`, `5523602`. |
| 18 января 2026 | Добавлено скачивание PDF-резюме на странице About. | `web.fullstackforge/src/app/(page)/About/page.tsx`, `web.fullstackforge/public/resume.pdf`; `919aa61`. |
| 2 февраля 2026 | Хранение данных проектов переведено на Firestore, дополнены проверки и обработка ошибок API. | `web.fullstackforge/src/lib/firebase.ts`, `web.fullstackforge/src/app/api/projects/`; `e92801f`, `bc8e653`. |
| 2 февраля 2026 | Добавлена админ-панель с формами создания и редактирования проектов. | `web.fullstackforge/src/app/admin/AdminDashboard.tsx`, `web.fullstackforge/src/app/admin/components/ProjectEditor.tsx`; `26523db`. |
| 28 февраля 2026 | Добавлены вход администратора через NextAuth, защита маршрутов и настройка/сброс пароля. | `web.fullstackforge/src/config/auth.ts`, `web.fullstackforge/src/proxy.ts`, `web.fullstackforge/src/app/api/admin/security/`; `febef29`, `503e0a3`, `60f6e37`. |
| 28 февраля — 6 марта 2026 | Добавлены API фильтров, загрузка изображений, галерея и управление технологиями. | `web.fullstackforge/src/app/api/projects/filters/route.ts`, `web.fullstackforge/src/app/admin/components/GalleryUpload.tsx`, `web.fullstackforge/src/app/admin/components/TechnologyManager.tsx`; `a6e402e`, `a32ed0d`, `abf421a`. |
| 14 марта 2026 | Docker и Firebase-конфигурации вынесены в `infra/`. | `web.fullstackforge/infra/docker/`, `web.fullstackforge/infra/firebase/`; `d02fda8`. |
| 6 апреля 2026 | Обновлён файл резюме. | `web.fullstackforge/public/resume.pdf`; `1a06655`. |

Последний подтверждённый коммит проекта датирован 6 апреля. Старая история
содержала `.env.production` с секретами; при переносе в корневой репозиторий
этот файл исключён из всех ревизий.

## web.defi-app

Все перечисленные ниже компоненты зафиксированы **одним** исходным коммитом
`9d43e8d7` от 16 сентября 2026 года. Отдельные даты появления компонентов
не сохранились.

1. Описаны Rust workspace, Anchor-программа, состояние пула, канонический
   порядок mint и ограничения Token-2022 в `web.defi-app/programs/amm/src/`.
2. Реализованы целочисленные расчёты LP, депозитов, выводов и обмена с
   контролем округления в `web.defi-app/programs/amm/src/math.rs`.
3. Реализованы инструкции и проверки аккаунтов пула, включая PDA, slippage
   и CPI-переводы, в `web.defi-app/programs/amm/src/lib.rs` и `contexts.rs`.
4. Добавлены LiteSVM-проверки балансов и негативных сценариев в
   `web.defi-app/programs/amm/tests/amm.rs`.
5. Добавлены клиентское кодирование инструкций, чтение RPC, расчёт котировок
   и подключение кошелька в `web.defi-app/app/src/client.ts`, `math.ts`,
   `wallet.ts`.
6. Добавлены русские формы обмена и ликвидности, сообщения об ошибках и
   фазы транзакций в `web.defi-app/app/src/App.tsx`, `errors.ts` и `style.css`.
7. Добавлены инструкции, сценарии синхронизации IDL и подготовки Devnet в
   `web.defi-app/README.md`, `VERIFICATION.md`, `scripts/`. Фактический
   Devnet-деплой в сохранённых материалах не подтверждён.
