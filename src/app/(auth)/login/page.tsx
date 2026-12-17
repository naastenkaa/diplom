import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Вхід" };

export default function LoginPage() {
  return (
    <>
      <h1>Вхід</h1>
      <SignInForm />
      <p>
        Ще немає акаунта? <Link href="/register">Зареєструватися</Link>
      </p>
    </>
  );
}
