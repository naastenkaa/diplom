import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Prostir</h1>
      <p>
        Накресліть план своєї квартири в редакторі, передайте його дизайнеру й погоджуйте правки версія за версією в
        одному проєкті.
      </p>
      <ul>
        <li>
          <Link href="/register">Зареєструватися</Link>
        </li>
        <li>
          <Link href="/login">Увійти</Link>
        </li>
        <li>
          <Link href="/lab">Прототип редактора (SVG, Konva, Fabric)</Link>
        </li>
      </ul>
    </main>
  );
}
