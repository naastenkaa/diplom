import { z } from "zod";

/** Roles a person can pick at sign-up. Administrators are created by other administrators. */
export const SIGN_UP_ROLES = ["CLIENT", "DESIGNER"] as const;

export const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Вкажіть ім'я (щонайменше 2 символи)").max(80, "Ім'я задовге"),
    email: z.string().trim().toLowerCase().email("Невірна адреса пошти"),
    password: z
      .string()
      .min(8, "Пароль має містити щонайменше 8 символів")
      .max(128, "Пароль задовгий")
      .regex(/[A-Za-zА-Яа-яІіЇїЄєҐґ]/, "Додайте хоча б одну літеру")
      .regex(/\d/, "Додайте хоча б одну цифру"),
    confirm: z.string(),
    role: z.enum(SIGN_UP_ROLES, { message: "Оберіть тип акаунта" }),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Паролі не збігаються",
    path: ["confirm"],
  });

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email("Невірна адреса пошти"),
  password: z.string().min(1, "Введіть пароль"),
});

export const projectTitleSchema = z.string().trim().min(1, "Вкажіть назву").max(120, "Назва задовга");

export type FieldErrors = Partial<Record<string, string>>;

/** First error message per field, the shape the forms show under each input. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
