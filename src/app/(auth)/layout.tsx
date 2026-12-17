import { Logo } from "@/components/ui";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Logo />
      <main>{children}</main>
    </>
  );
}
