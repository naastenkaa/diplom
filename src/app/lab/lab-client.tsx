"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { INITIAL, stressBoxes } from "@/components/lab/scene";
import { SvgDemo } from "@/components/lab/svg-demo";

// Canvas libraries touch `window`, so they load only in the browser.
const KonvaDemo = dynamic(() => import("@/components/lab/konva-demo"), { ssr: false });
const FabricDemo = dynamic(() => import("@/components/lab/fabric-demo"), { ssr: false });

function useFps() {
  const [fps, setFps] = useState(0);
  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let id = 0;
    const tick = (t: number) => {
      frames++;
      if (t - last >= 500) {
        setFps(Math.round((frames * 1000) / (t - last)));
        frames = 0;
        last = t;
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);
  return fps;
}

const STRESS_COUNT = 400;

const PANELS = [
  {
    key: "svg",
    title: "SVG",
    sub: "Елементи DOM, React-стан",
    pros: ["Чіткі лінії й текст при будь-якому масштабі", "Стилі CSS, доступність, експорт у SVG без зусиль", "Без бібліотек"],
    cons: ["Тисячі елементів гальмують", "Перетягування, виділення, трансформації треба писати самій"],
  },
  {
    key: "konva",
    title: "Konva.js",
    sub: "Canvas, react-konva",
    pros: ["Декларативно, як React-компоненти", "Готові drag, Transformer (поворот, розмір), шари", "Швидко на сотнях об'єктів"],
    cons: ["Текст і лінії розмиті без налаштування pixelRatio", "Доступність і експорт — окремо"],
  },
  {
    key: "fabric",
    title: "Fabric.js",
    sub: "Canvas, імперативне API",
    pros: ["Готові ручки виділення, поворот, масштаб", "Серіалізація сцени в JSON"],
    cons: ["Сцена живе поза React: стан треба синхронізувати вручну", "Більша бібліотека, менше підходить до React"],
  },
] as const;

export function LabClient() {
  const fps = useFps();
  const [stress, setStress] = useState(false);
  const boxes = useMemo(
    () => (stress ? [...INITIAL, ...stressBoxes(STRESS_COUNT)] : INITIAL),
    [stress],
  );

  return (
    <>
      <p>
        <label>
          <input type="checkbox" checked={stress} onChange={(e) => setStress(e.target.checked)} /> Навантаження: ще{" "}
          {STRESS_COUNT} дрібних предметів
        </label>{" "}
        | <b>{fps} FPS</b> | Тягніть диван у будь-якій панелі й дивіться на FPS.
      </p>
      {PANELS.map((p) => (
        <section key={p.key}>
          <h2>
            {p.title} <small>({p.sub})</small>
          </h2>
          <div key={`${p.key}-${stress}`} style={{ display: "inline-block", border: "1px solid #ccc" }}>
            {p.key === "svg" && <SvgDemo boxes={boxes} />}
            {p.key === "konva" && <KonvaDemo boxes={boxes} />}
            {p.key === "fabric" && <FabricDemo boxes={boxes} />}
          </div>
          <ul>
            {p.pros.map((t) => (
              <li key={t}>+ {t}</li>
            ))}
            {p.cons.map((t) => (
              <li key={t}>− {t}</li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
