import type { Metadata } from "next";

export const metadata: Metadata = { title: "Мої проєкти" };

// TODO: список проєктів користувача з таблиці projects у Supabase і кнопка «Новий проєкт».
export default function ProjectsPage() {
  return (
    <>
      <h1>Мої проєкти</h1>
      <p>Тут буде список проєктів. Підключимо після входу через Supabase.</p>
    </>
  );
}
