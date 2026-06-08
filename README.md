<div align="center">

# All Stacks

**Сборник учебных материалов и практических заданий по разным языкам и технологиям**

[![JavaScript](https://img.shields.io/badge/JavaScript-6-F7DF1E?logo=javascript&logoColor=white)](https://developer.mozilla.org/ru/docs/Web/JavaScript)
[![Python](https://img.shields.io/badge/Python-3-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://reactjs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-13-000000?logo=next.js&logoColor=white)](https://nextjs.org/)

</div>

---

## Содержание

- [О проекте](#о-проекте)
- [Быстрый старт](#быстрый-старт)

---

## О проекте

### Назначение

Репозиторий с практических заданий и теоретических материалов по множеству технологий: JavaScript, TypeScript, React, Next.js, Node.js, Java, Python и др

---

## Быстрый старт

### Требования

<div align="center">

| Компонент | Минимум | Рекомендуется |
| :-------: | :-----: | :-----------: |
|  Node.js  | 18.18+  |      20+      |
|   pnpm    |   8+    |      10+      |
| Python    | 3.10+   |     3.11+     |
| Java (JDK)| 11+     |     17+       |
| Maven/Gradle | -    |   По необходимости |
| Docker    | 20.10+  |      24+      |

</div>

### Клонирование репозитория

```bash
git clone https://github.com/your-org/edu.all-stacks.git
cd edu.all-stacks
```

### Установка зависимостей

- JavaScript / TypeScript / React / Next.js

```bash
# установка в корне
pnpm install

# или в конкретной папке с проектом
cd name-project && pnpm install
```

- Node.js backend

```bash
cd path/to/backend && pnpm install
```

- TypeScript

```bash
pnpm install
pnpm --filter <package> run build # если нужно собрать TS-пакет
```

- Python

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

- Java (Maven / Gradle)

```bash
# Maven
cd edu.java && mvn clean install

# Gradle
cd edu.java && ./gradlew build
```

### Запуск

```bash
# В проектах на Node/React/Next: pnpm dev или pnpm --filter <pkg> dev
pnpm dev

# В Python-проектах: запускать скрипты через venv, например
python run.py

# В Java — примеры сборки и запуска:

# Сборка (Maven):
cd edu.java && mvn clean package

# Запуск собранного JAR-файла (замените <artifact-name>.jar на фактическое имя):
java -jar edu.java/target/<artifact-name>.jar

# Быстрый запуск (Maven Spring Boot):
cd edu.java && mvn spring-boot:run

# Gradle (если используется):
cd edu.java && ./gradlew bootRun
```