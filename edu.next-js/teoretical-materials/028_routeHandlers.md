# Route Handlers: Создание собственных API

Route Handlers позволяют создавать кастомные обработчики запросов для определенных маршрутов, используя стандартные методы HTTP (GET, POST, PUT, DELETE и другие). Это аналог API-роутов из Pages Router.

---

## Как это работает?

Route Handlers определяются в файле **`route.ts`** (или `route.js`) внутри директории `app`. 

### Важные правила:
1.  **Конфликт файлов:** В одной папке не может быть одновременно файлов `page.tsx` и `route.ts`. Если вам нужен и UI, и API по одному адресу, разнесите их по разным папкам (например, `app/profile/page.tsx` и `app/profile/api/route.ts`).
2.  **Использование методов:** Каждый файл экспортирует функции, соответствующие методам HTTP.

### Пример GET-запроса:
```ts
// app/api/hello/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ message: 'Привет из API Next.js!' });
}
```

---

## Параметры запроса (NextRequest)

Вы можете получать доступ к данным запроса, таким как параметры URL или тело запроса.

```ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const data = await request.json(); // получение тела POST-запроса
  
  return NextResponse.json({ 
    received: data,
    status: 'success' 
  });
}
```

---

## Кэширование в Route Handlers

По умолчанию в Next.js 15 запросы `GET` в Route Handlers **не кэшируются**. Чтобы включить кэширование, вы можете использовать статические настройки сегмента:

```ts
export const dynamic = 'force-static';

export async function GET() {
  // Этот ответ будет сгенерирован один раз при сборке
  return NextResponse.json({ date: new Date().toISOString() });
}
```

---

## Когда использовать Route Handlers?

Хотя Server Actions закрывают большинство задач по работе с данными, Route Handlers все еще необходимы для:
- Создания публичного API для сторонних сервисов.
- Обработки вебхуков (Webhooks), например, от Stripe или GitHub.
- Работы с форматами данных, отличными от JSON (например, генерация изображений или PDF).
- Сторонних библиотек, которые ожидают конкретный URL эндпоинта.

---

## Итог

Route Handlers — это ваш инструмент для расширения возможностей Next.js за пределы обычного рендеринга страниц, позволяющий превратить ваше приложение в полноценный бэкенд.
