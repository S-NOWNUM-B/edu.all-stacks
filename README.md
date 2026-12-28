<div align="center">

<img src="docs/branding/all-stacks-mark.svg" width="64" height="64" alt="Логотип All Stacks">

<h1>All Stacks</h1>

<p><b>Учебные материалы и практические проекты по разным стекам</b></p>

<p>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Rust-B7410E?style=for-the-badge&logo=rust&logoColor=white" alt="Rust">
  <img src="https://img.shields.io/badge/Solana-9945FF?style=for-the-badge&logo=solana&logoColor=white" alt="Solana">
</p>

</div>

---

<h2 align="center">О проекте</h2>

Репозиторий собирает в одном месте учебные курсы и веб-проекты: от первых упражнений на JavaScript до программ для Solana. Каждая папка самостоятельна и описана в собственном README, где он есть. Задания по Solana перенесены вместе с историей коммитов; их исходный starter-проект принадлежит [SuperteamKZ/education](https://github.com/SuperteamKZ/education).

Что внутри:

- **JavaScript и TypeScript:** [edu.javascript](edu.javascript/), [edu.typescript](edu.typescript/), [edu.js-advanced.2026](edu.js-advanced.2026/) — упражнения, типизация, паттерны
- **Вёрстка:** [edu.layout](edu.layout/) — Flexbox, Grid и макеты
- **React и Next.js:** [edu.react](edu.react/), [edu.react.2025](edu.react.2025/), [edu.front-react.2026](edu.front-react.2026/), [edu.next-js](edu.next-js/) — теория, лабораторные и мобильная разработка
- **Java:** [edu.java](edu.java/) — от основ языка до Spring
- **Python:** [edu.python](edu.python/) — десять консольных программ
- **Solana:** [edu.solana-it-startup.2026](edu.solana-it-startup.2026/) — задания платформы, консольный учёт на Rust, первая программа в Devnet и liquidity vault
- **Веб-проекты:** [web.cinema](web.cinema/) (онлайн-кинотеатр), [web.defi-app](web.defi-app/) (учебный AMM FluxPool), [web.fullstackforge](web.fullstackforge/) (сайт-портфолио)

<h2 align="center">Архитектура</h2>

```mermaid
flowchart LR
    Repo["edu.all-stacks"]
    subgraph Courses["Учебные курсы"]
        Front["JavaScript, TypeScript, вёрстка<br/>React, Next.js"]
        Back["Java, Python"]
        Chain["Solana<br/>(Rust, Anchor)"]
    end
    subgraph Apps["Веб-проекты"]
        Cinema["web.cinema<br/>(Next.js)"]
        Forge["web.fullstackforge<br/>(Next.js, Firebase)"]
        Defi["web.defi-app<br/>(React, Anchor)"]
    end
    Repo --> Courses
    Repo --> Apps
```

Общей сборки и зависимостей между папками нет.

<h2 align="center">Запуск</h2>

Требования зависят от папки: Node.js 20.9+ и pnpm, JDK 17 и Gradle, Python 3, для Solana — Rust, Solana CLI и Anchor. Команды выполняются из корня репозитория.

```bash
# клонирует репозиторий
git clone https://github.com/S-NOWNUM-B/edu.all-stacks.git
```

```bash
# переходит в корень репозитория
cd edu.all-stacks
```

```bash
# ставит зависимости веб-проекта
pnpm --dir web.cinema/web install
```

```bash
# запускает веб-проект в режиме разработки
pnpm --dir web.cinema/web dev
```

```bash
# собирает первое задание по Java
gradle -p edu.java/practical-tasks/01-basics build
```

```bash
# запускает калькулятор на Python
python3 edu.python/001_calculator/main.py
```

```bash
# собирает программы Solana из последнего этапа курса
(cd edu.solana-it-startup.2026/task_05-14_vault && anchor build --ignore-keys)
```

Признак успеха для веб-проекта: в терминале появился адрес `http://localhost:3000`, и страница открывается. Версии инструментов Solana указаны в README самой папки.
