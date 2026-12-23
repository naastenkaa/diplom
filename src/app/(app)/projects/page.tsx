import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { createProject } from "./actions";
import Link from "next/link";


export const metadata: Metadata = { title: "Мої проєкти" };

export default async function ProjectsPage() {
  const supabase = createClient (await cookies());
  const {data: {user} } = await supabase.auth.getUser();
  if (!user) redirect ("/login");
  const {data: projects} = await supabase.from("projects")
  .select("id, title, created_at")
  .eq ("owner_id", user.id)
  .order ("created_at", {ascending: false});
  return (
    <>
      <h1>Мої проєкти</h1>
      <form action = {createProject}>
        <input name="title" placeholder="Назва нового проєкту" />
        <button type="submit">Створити</button>
      </form>
      <hr />
      <ul>
        {projects?.map((p) => (
          <li key={p.id}>
            <Link href={`/projects/${p.id}`}>{p.title}</Link> 
          </li>
        ))}
      </ul>
    </>
  );
}

