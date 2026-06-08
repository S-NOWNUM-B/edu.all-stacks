# Metadata API: SEO и социальные сети

В Next.js App Router работа с метаданными (заголовки, описания, теги для соцсетей) вынесена в специальный API, который обеспечивает правильный рендеринг этих тегов на сервере для улучшения SEO.

---

## Два способа задания метаданных

### 1. Статические метаданные
Для страниц с постоянным контентом вы просто экспортируете объект `metadata`.

```tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Мой блог',
  description: 'Полезные статьи о разработке',
};

export default function Page() {
  return <h1>Добро пожаловать</h1>;
}
```

### 2. Динамические метаданные
Если заголовок зависит от данных (например, название статьи), используйте функцию `generateMetadata`.

```tsx
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const post = await fetch(`https://api.example.com/posts/${id}`).then((res) => res.json());

  return {
    title: post.title,
    description: post.excerpt,
  };
}
```

---

## Наследование и шаблоны

Метаданные наследуются от макета (`layout.tsx`) к странице (`page.tsx`). Вы можете задать шаблон заголовка в корневом макете:

```tsx
export const metadata: Metadata = {
  title: {
    template: '%s | Мой сайт',
    default: 'Главная | Мой сайт',
  },
};
```
Теперь, если на странице вы укажете `title: 'О нас'`, поисковик увидит `О нас | Мой сайт`.

---

## Open Graph и Twitter

Metadata API легко позволяет настроить отображение ссылок в соцсетях:

```tsx
export const metadata: Metadata = {
  openGraph: {
    title: 'Заголовок для Facebook',
    images: ['/og-image.jpg'],
  },
};
```

---

## Итог

Используйте Metadata API вместо ручного написания тега `<head>`. Это обеспечит правильную работу в серверной среде и даст вам мощные инструменты для управления SEO на каждой странице.
