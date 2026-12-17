import type { Metadata } from "next";
import Link from "next/link";
import { LabClient } from "./lab-client";

export const metadata: Metadata = { title: "Прототип: SVG чи Canvas" };

export default function LabPage() {
  return (
    <main>
      <Link href="/">Prostir</Link>
      <h1>Прототип перетягування: SVG, Konva чи Fabric</h1>
      <p>
        Однакова сцена в трьох реалізаціях: кімната 6 × 4,2 м, прив&apos;язка до сітки 10 см, предмети не виходять за
        стіни, перетин підсвічується червоним.
      </p>
      <LabClient />
    </main>
  );
}
