import { describe, expect, it } from "vitest";
import { fieldErrors, signUpSchema } from "./validation";

const valid = {
  name: "Олена",
  email: " Olena@Example.com ",
  password: "kvartyra42",
  confirm: "kvartyra42",
  role: "CLIENT",
};

describe("sign-up validation", () => {
  it("accepts a valid form and normalises the email", () => {
    const r = signUpSchema.safeParse(valid);
    expect(r.success).toBe(true);
    expect(r.data?.email).toBe("olena@example.com");
  });

  it("rejects a password without digits", () => {
    const r = signUpSchema.safeParse({ ...valid, password: "kvartyra", confirm: "kvartyra" });
    expect(r.success).toBe(false);
    expect(fieldErrors(r.error!).password).toMatch(/цифру/);
  });

  it("reports mismatched passwords on the confirm field", () => {
    const r = signUpSchema.safeParse({ ...valid, confirm: "other123" });
    expect(fieldErrors(r.error!).confirm).toBe("Паролі не збігаються");
  });

  it("does not allow signing up as an administrator", () => {
    const r = signUpSchema.safeParse({ ...valid, role: "ADMIN" });
    expect(r.success).toBe(false);
    expect(fieldErrors(r.error!).role).toBeDefined();
  });
});
