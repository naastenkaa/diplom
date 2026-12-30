import Link from "next/link";
import { Logo } from "@/components/ui";
import { signOut } from "../(auth)/actions";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";


// TODO: показувати ім'я та роль користувача з Supabase і пускати сюди лише після входу.
export default async function AppLayout({ children }: LayoutProps<"/">) {
  const supabase = createClient (await cookies());
  const {data: {user} } = await supabase.auth.getUser();
  if (!user) redirect ("/login");
  const {data: profile, error: profileError} = await supabase
  .from ("profiles").select("name, role").eq("id", user.id).single();
  console.log ("profile", profile, "profileError", profileError);
  return (
    <>
      <header>
        <Logo /> | <Link href="/projects">Проєкти</Link> | <Link href="/designers">Дизайнери</Link> | <Link href="/designer">Кабінет дизайнера</Link> |{" "}
        <Link href="/admin">Адмінка</Link> | <form action={signOut} style={{ display: "inline"}}> {profile?.name} ({profile?.role}) |
          <button type="submit">Вийти</button>
        </form>
      </header>
      <hr />
      <main>{children}</main>
    </>
  );
}
