import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { saveDesignerProfile } from "./actions";

export const metadata: Metadata = { title: "Кабінет дизайнера" };

// TODO: запити клієнтів з Supabase зі статусами (див. src/lib/domain/request-state.ts).
export default async function DesignerPage() {
  const supabase = createClient (await cookies());
  const {data: {user} } = await supabase.auth.getUser();
  if (!user) redirect ("/login");
  const {data: profile} = await supabase
  .from ("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "DESIGNER") redirect ("/projects");
  const {data: dp} = await supabase
  .from("designer_profiles")
  .select("specialization, bio, approved")
  .eq("id", user.id)
  .maybeSingle();

  const status = !dp ? "Профіль не заповнено" :dp.approved? "Схваленно, ви в каталозі" : "На перевірці у адміністратра"
  //(dp = designer profile. Вложенное ?: читается так: нет профиля → первый текст; есть и одобрен → второй; есть, но не одобрен → третий.

  return (
    <>
      <h1>Мій профіль</h1>
      <p>Статус: {status}</p>
      <form action= {saveDesignerProfile}>
        <p>
          <label> Спеціалізація <br/>
          <input name="specialization" defaultValue={dp?.specialization ??""} required minLength= {2} maxLength={80}/>
          </label>
        </p>
        <p>
          <label>
            Про себе
            <br />
            <textarea name="bio" defaultValue={dp?.bio?? ""} rows={4} cols={50} maxLength={1000}/>
          </label>
        </p>
        <button type="submit">Зберегти профіль</button>
      </form>
      <hr/>
      <h1>Запити клієнтів</h1>
      <p>Тут будуть запити клієнтів зі статусами.</p>
    </>
  );
}

