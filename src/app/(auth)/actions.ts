"use server";

import { fieldErrors, signInSchema, signUpSchema, type FieldErrors } from "@/lib/domain/validation";
import { cookies } from "next/headers"; //доступ куки (логично блин)
import { createClient } from "@/utils/supabase/server"; //создание клиента Supabase на сервере
import { redirect } from "next/navigation"; //редирект перенаправляет на другую страницу


export type AuthState = { errors?: FieldErrors; values?: Record<string, string> } | undefined;

function values(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, String(formData.get(k) ?? "")]));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const raw = values(formData, ["name", "email", "password", "confirm", "role"]);
  const kept = { name: raw.name, email: raw.email, role: raw.role };
  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: kept };
  const supabase = createClient(await cookies());
  const { error } = await supabase.auth.signUp({ 
    email: parsed.data.email, 
    password: parsed.data.password, 
    options: {data: {name: parsed.data.name, role: parsed.data.role}} }) ;


  if (error) return { errors: { form: error.message }, values: kept };
  return { errors: { form: "Перевір пошту!" }, values: kept }; 

}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const raw = values(formData, ["email", "password"]);
  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: { email: raw.email } };
  const supabase = createClient (await cookies());
  const {error} = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password });
  if (error) return {errors: { form: error.message }, 
  values: {email: parsed.data.email}};

  redirect ("/projects");
}

export async function signOut() {
  const supabase = createClient( await cookies());
  await supabase.auth.signOut();
  redirect ("/login");
}
