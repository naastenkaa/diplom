import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = { title: "Кабінет дизайнера" };

// TODO: запити клієнтів з Supabase зі статусами (див. src/lib/domain/request-state.ts).
export default async function DesignerPage() {
  const supabase = createClient (await cookies());
  const {data: {user} } = await supabase.auth.getUser();
  if (!user) redirect ("/login");
  const {data: profile} = await supabase
  .from ("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "DESIGNER") redirect ("/projects");
  return (
    <>
      <h1>Запити клієнтів</h1>
      <p>Тут будуть запити клієнтів зі статусами.</p>
    </>
  );
}

