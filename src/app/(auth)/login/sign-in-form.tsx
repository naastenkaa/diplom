"use client";

import { useActionState } from "react";
import { Button, Field, FormError } from "@/components/ui";
import { signIn } from "../actions";

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, undefined);
  return (
    <form action={action} noValidate>
      <FormError message={state?.errors?.form} />
      <Field
        label="Пошта"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state?.values?.email}
        error={state?.errors?.email}
        required
      />
      <Field
        label="Пароль"
        name="password"
        type="password"
        autoComplete="current-password"
        error={state?.errors?.password}
        required
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Входимо…" : "Увійти"}
      </Button>
    </form>
  );
}
