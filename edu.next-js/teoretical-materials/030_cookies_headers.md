# Cookies и Headers: Работа с данными запроса

В Next.js App Router работа с куками и заголовками HTTP стала проще благодаря встроенным асинхронным функциям. Вы можете использовать их прямо в серверных компонентах, Server Actions и Route Handlers.

---

## 1. Работа с Cookies

Функция `cookies()` из **`next/headers`** позволяет читать и (в некоторых случаях) изменять куки.

### Чтение кук:
```tsx
import { cookies } from 'next/headers';

export default async function Page() {
  const cookieStore = await cookies();
  const theme = cookieStore.get('theme');

  return <div>Текущая тема: {theme?.value}</div>;
}
```

### Запись кук:
Запись кук возможна **только** внутри Server Actions или Route Handlers.

```tsx
'use server'

import { cookies } from 'next/headers';

export async function createSession() {
  const cookieStore = await cookies();
  cookieStore.set('session-id', '12345', { secure: true });
}
```

---

## 2. Работа с Headers

Функция `headers()` из **`next/headers`** позволяет получить доступ ко всем заголовкам HTTP-запроса пользователя (User-Agent, Accept-Language и др.).

### Пример использования:
```tsx
import { headers } from 'next/headers';

export default async function Page() {
  const headersList = await headers();
  const userAgent = headersList.get('user-agent');

  return <div>Ваше устройство: {userAgent}</div>;
}
```

Заголовки доступны **только для чтения** на сервере.

---

## Важные нюансы (Next.js 15)

1.  **Асинхронность:** В 15-й версии функции `cookies()` и `headers()` стали асинхронными. Всегда используйте `await` перед обращением к ним.
2.  **Динамический рендеринг:** Использование любой из этих функций автоматически переключает страницу в режим **динамического рендеринга (SSR)**, так как информация о куках и заголовках известна только во время реального запроса.
3.  **Безопасность:** Эти функции работают только на серверной стороне, поэтому данные о сессиях и секретные заголовки не утекут в клиентский бандл.

---

## Итог

`cookies()` и `headers()` — это ваши основные инструменты для персонализации контента, управления сессиями и анализа запросов пользователей на стороне сервера.
