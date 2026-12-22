import { Logo } from "@/components/ui";
import { signOut } from "@/app/(auth)/actions";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Logo />
      <main>{children}</main>
    </>
  );
}
