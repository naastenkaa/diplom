# Prostir — веб-версія

Вебзастосунок з редактором планування приміщень і передаванням проєкту дизайнеру.

## Стек

- Next.js 16 (App Router), React 19, TypeScript
- Supabase: база даних PostgreSQL і вхід (Supabase Auth)
- Vitest для модульних тестів

## Запуск

Потрібен Node.js 22+.

1. Скопіюйте `.env.example` у `.env.local` і впишіть URL та publishable key свого проєкту Supabase.
2. Виконайте:

```bash
npm install
npm run dev     # http://localhost:3000
```

Перевірки: `npm test`, `npm run typecheck`, `npm run lint`.

## Структура

```
src/app/              сторінки (кожна папка = адреса, файл page.tsx)
  (auth)/             вхід і реєстрація
  (app)/              сторінки після входу: проєкти, кабінет дизайнера, адмінка
  lab/                прототип перетягування (SVG, Konva, Fabric) для розділу 2.1
src/components/       спільні шматки сторінок
src/lib/domain/       перевірка форм, машина станів запиту дизайнеру
src/lib/plan/         формат плану (JSON, сантиметри) і геометрія
src/utils/supabase/   клієнти Supabase для браузера, сервера і proxy
src/proxy.ts          оновлює сесію Supabase перед кожною сторінкою
```

## Стан

Вхід, список проєктів, кабінети поки заглушки (позначені `TODO`): їх переписуємо на Supabase.
