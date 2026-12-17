import type { Metadata } from "next";
import Link from "next/link";
import { LabClient } from "./lab-client";

export const metadata: Metadata = { title: "Прототип: SVG чи Canvas" };

export default function LabPage() {
  return (
    <main>
      <Link href="/">Prostir</Link>
      <h1>Прототип перетягування: SVG, Konva чи Fabric</h1>
      <LabClient />
    </main>
  );
}
