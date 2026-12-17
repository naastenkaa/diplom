import type { Metadata } from "next";

export const metadata: Metadata = { title: "Адміністрування" };

// TODO: список користувачів з таблиці profiles (лише для ролі ADMIN).
export default function AdminPage() {
  return (
    <>
      <h1>Користувачі</h1>
      <p>Тут буде список користувачів для адміністратора.</p>
    </>
  );
}
