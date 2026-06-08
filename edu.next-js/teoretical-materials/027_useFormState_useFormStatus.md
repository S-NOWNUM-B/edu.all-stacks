# Хуки useActionState и useFormStatus: Работа с формами

В Next.js 15 (и React 19) появились новые и обновленные хуки, которые делают работу с формами и Server Actions еще удобнее, позволяя отслеживать состояние загрузки и результат выполнения действий.

---

## 1. useActionState (преемник useFormState)

Этот хук используется для управления состоянием формы на основе результата выполнения Server Action. Он возвращает текущее состояние и функцию-обертку для экшена.

```tsx
"use client";

import { useActionState } from "react";
import { createTodo } from "./actions";

export default function Form() {
  const [state, formAction, isPending] = useActionState(createTodo, {
    message: null,
  });

  return (
    <form action={formAction}>
      <input name="title" />
      <button disabled={isPending}>Добавить</button>
      {state.message && <p>{state.message}</p>}
    </form>
  );
}
```

- **`state`**: результат последнего выполнения экшена (например, ошибка или успех).
- **`formAction`**: функция, которую нужно передать в атрибут `action` формы.
- **`isPending`**: флаг, указывающий, выполняется ли действие прямо сейчас.

---

## 2. useFormStatus

Этот хук позволяет дочерним компонентам формы узнать ее текущий статус (например, идет ли отправка данных). Это удобно для выноса кнопки отправки в отдельный компонент.

```tsx
"use client";

import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? "Сохранение..." : "Отправить"}
    </button>
  );
}

// В самой форме:
// <form action={...}>
//   <SubmitButton />
// </form>
```

**Важное ограничение:** `useFormStatus` работает только внутри компонента, который является дочерним по отношению к тегу `<form>`.

---

## Почему это удобно?

1.  **UX:** Вы можете мгновенно заблокировать кнопку отправки и показать лоадер, не создавая лишних `useState`.
2.  **Обработка ошибок:** Вы легко можете вывести сообщение об ошибке, вернув его из серверного экшена в `useActionState`.
3.  **Чистота кода:** Логика состояния формы вынесена в стандартные хуки, что делает компоненты лаконичнее.

---

## Итог

Используйте `useActionState` для управления результатом формы и `useFormStatus` для создания реактивных кнопок. В Next.js 15 это стандартный способ создания профессиональных интерфейсов для работы с данными.
