"use server";

// TODO (наступний крок): вхід, реєстрація й вихід через Supabase Auth.
// Поки форми лише перевіряють поля і показують, що вхід ще не підключено.

import { fieldErrors, signInSchema, signUpSchema, type FieldErrors } from "@/lib/domain/validation";

export type AuthState = { errors?: FieldErrors; values?: Record<string, string> } | undefined;

const NOT_READY = "Вхід ще не підключено до Supabase.";

function values(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, String(formData.get(k) ?? "")]));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const raw = values(formData, ["name", "email", "password", "confirm", "role"]);
  const kept = { name: raw.name, email: raw.email, role: raw.role };
  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: kept };
  return { errors: { form: NOT_READY }, values: kept };
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const raw = values(formData, ["email", "password"]);
  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: { email: raw.email } };
  return { errors: { form: NOT_READY }, values: { email: raw.email } };
}

export async function signOut() {}
