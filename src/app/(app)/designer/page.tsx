import type { Metadata } from "next";

export const metadata: Metadata = { title: "Кабінет дизайнера" };

// TODO: запити клієнтів з Supabase зі статусами (див. src/lib/domain/request-state.ts).
export default function DesignerPage() {
  return (
    <>
      <h1>Запити клієнтів</h1>
      <p>Тут будуть запити клієнтів зі статусами.</p>
    </>
  );
}
