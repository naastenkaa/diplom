import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = { title: "Проєкт" };

// TODO: завантажити проєкт з Supabase і показати редактор плану.
export default async function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  const supabase = createClient (await cookies());
  const {data: {user} } = await supabase.auth.getUser();
  if (!user) redirect ("/login");
  const { id } = await params;
  return (
    <>
      <Link href="/projects">← Усі проєкти</Link>
      <h1>Проєкт {id}</h1>
      <p>
        Тут буде редактор плану. Прототип перетягування: <Link href="/lab">/lab</Link>.
      </p>
    </>
  );
}
