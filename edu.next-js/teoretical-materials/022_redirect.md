# Функция redirect: Перенаправления в Next.js

Функция `redirect` позволяет программно перенаправлять пользователя на другой URL. В отличие от `router.push()`, она может работать прямо в серверных компонентах, Server Actions и Route Handlers.

---

## Как использовать в серверных компонентах

Импортируйте `redirect` из **`next/navigation`**.

```tsx
import { redirect } from 'next/navigation';

async function fetchTeam(id) {
  const res = await fetch(`https://api.example.com/team/${id}`);
  if (!res.ok) {
    // В случае ошибки перенаправляем пользователя
    redirect('/login');
  }
  return res.json();
}

export default async function TeamPage({ params }) {
  const team = await fetchTeam(params.id);
  // ...
}
```

---

## Ключевые особенности

1.  **Работа на сервере:** Это основной способ перенаправления пользователя до того, как страница будет отрендерена.
2.  **Бросает ошибку:** Технически `redirect` выбрасывает специальную ошибку (`NEXT_REDIRECT`), которая перехватывается Next.js. Поэтому ее не стоит оборачивать в блок `try/catch`.
3.  **Статус ответа:** По умолчанию используется статус **307 (Temporary Redirect)**. Для Server Actions используется **303 (See Other)**.

---

## Функция permanentRedirect

Если вам нужно сделать постоянное перенаправление (статус **308**), используйте функцию `permanentRedirect`. Это полезно, если URL страницы изменился навсегда (важно для SEO).

```tsx
import { permanentRedirect } from 'next/navigation';

export default async function OldPage() {
  permanentRedirect('/new-location');
}
```

---

## Итог

Используйте `redirect` для серверной логики и `router.push` для клиентской. Это обеспечит правильную обработку навигации в любой части вашего приложения.
