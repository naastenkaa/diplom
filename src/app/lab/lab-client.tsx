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
  },
  {
    key: "konva",
    title: "Konva",
  },
  {
    key: "fabric",
    title: "Fabric.js",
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
            {p.title}
          </h2>
          <div key={`${p.key}-${stress}`} style={{ display: "inline-block", border: "1px solid #ccc" }}>
            {p.key === "svg" && <SvgDemo boxes={boxes} />}
            {p.key === "konva" && <KonvaDemo boxes={boxes} />}
            {p.key === "fabric" && <FabricDemo boxes={boxes} />}
          </div>
        </section>
      ))}
    </>
  );
}
