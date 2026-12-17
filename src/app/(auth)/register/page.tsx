import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = { title: "Реєстрація" };

export default function RegisterPage() {
  return (
    <>
      <h1>Реєстрація</h1>
      <SignUpForm />
      <p>
        Вже маєте акаунт? <Link href="/login">Увійти</Link>
      </p>
    </>
  );
}
