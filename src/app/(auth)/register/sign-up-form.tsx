"use client";

import { useActionState } from "react";
import { Button, Field, FormError } from "@/components/ui";
import { signUp } from "../actions";

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, undefined);
  const role = state?.values?.role || "CLIENT";

  return (
    <form action={action} noValidate>
      <FormError message={state?.errors?.form} />
      <fieldset>
        <legend>Тип акаунта</legend>
        <label>
          <input type="radio" name="role" value="CLIENT" defaultChecked={role === "CLIENT"} /> Клієнт (креслю свою
          квартиру й шукаю дизайнера)
        </label>
        <br />
        <label>
          <input type="radio" name="role" value="DESIGNER" defaultChecked={role === "DESIGNER"} /> Дизайнер (отримую
          плани клієнтів і веду проєкти)
        </label>
        {state?.errors?.role && <p style={{ color: "red" }}>{state.errors.role}</p>}
      </fieldset>
      <Field
        label="Ім'я"
        name="name"
        autoComplete="name"
        defaultValue={state?.values?.name}
        error={state?.errors?.name}
        required
      />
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
        autoComplete="new-password"
        hint="Щонайменше 8 символів, літера й цифра"
        error={state?.errors?.password}
        required
      />
      <Field
        label="Повторіть пароль"
        name="confirm"
        type="password"
        autoComplete="new-password"
        error={state?.errors?.confirm}
        required
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Створюємо…" : "Зареєструватися"}
      </Button>
    </form>
  );
}
