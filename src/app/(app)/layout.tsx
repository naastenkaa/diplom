import Link from "next/link";
import { Logo } from "@/components/ui";

// TODO: показувати ім'я та роль користувача з Supabase і пускати сюди лише після входу.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header>
        <Logo /> | <Link href="/projects">Проєкти</Link> | <Link href="/designer">Кабінет дизайнера</Link> |{" "}
        <Link href="/admin">Адмінка</Link>
      </header>
      <hr />
      <main>{children}</main>
    </>
  );
}
