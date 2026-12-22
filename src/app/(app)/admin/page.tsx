import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";


export const metadata: Metadata = { title: "Адміністрування" };

export default async function AdminPage() {
  const supabase = createClient (await cookies());
  const {data: {user} } = await supabase.auth.getUser();
  if (!user) redirect ("/login");
  const {data: profile, error: profileError} = await supabase
  .from ("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "ADMIN") redirect ("/projects");
  return (
    <>
      <h1>Користувачі</h1>
      <p>Тут буде список користувачів для адміністратора.</p>
    </>
  );
}
