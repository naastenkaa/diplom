import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { createProject } from "./actions";

export const metadata: Metadata = { title: "Мої проєкти" };

// TODO: список проєктів користувача з таблиці projects у Supabase і кнопка «Новий проєкт».
export default async function ProjectsPage() {
  const supabase = createClient (await cookies());
  const {data: {user} } = await supabase.auth.getUser();
  if (!user) redirect ("/login");
  return (
    <>
      <h1>Мої проєкти</h1>
      <form action = {createProject}>
        <input name="title" placeholder="Назва нового проєкту" />
        <button type="submit">Створити</button>
      </form>
      <hr />
      <p>Тут буде список проєктів.</p>
    </>
  );
}

