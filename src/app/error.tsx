"use client";

/** Shown instead of a crash when a page fails. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main>
      <h1>Щось пішло не так</h1>
      <p>Спробуйте оновити сторінку. Якщо помилка повторюється, подивіться повідомлення в терміналі.</p>
      <button onClick={reset}>Спробувати ще раз</button>
    </main>
  );
}
