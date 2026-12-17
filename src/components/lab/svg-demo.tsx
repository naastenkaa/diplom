"use client";

import { useRef, useState } from "react";
import { clampToRoom, COLORS, GRID, overlapping, ROOM, SCALE, snap, type Box } from "./scene";

/** SVG: every box is a DOM element; dragging uses pointer capture. */
export function SvgDemo({ boxes: initial }: { boxes: Box[] }) {
  const [boxes, setBoxes] = useState(initial);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const hit = overlapping(boxes);

  const toCm = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / SCALE, y: (e.clientY - r.top) / SCALE };
  };

  return (
    <svg
      ref={svg}
      width={ROOM.width * SCALE}
      height={ROOM.height * SCALE}
      viewBox={`0 0 ${ROOM.width} ${ROOM.height}`}
      style={{ touchAction: "none", userSelect: "none" }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const p = toCm(e);
        const { id, dx, dy } = drag.current;
        setBoxes((bs) =>
          bs.map((b) => (b.id === id ? { ...b, ...clampToRoom(b, snap(p.x - dx), snap(p.y - dy)) } : b)),
        );
      }}
      onPointerUp={() => (drag.current = null)}
    >
      {Array.from({ length: ROOM.width / GRID + 1 }, (_, i) => (
        <line key={`v${i}`} x1={i * GRID} y1={0} x2={i * GRID} y2={ROOM.height} stroke={COLORS.grid} />
      ))}
      {Array.from({ length: ROOM.height / GRID + 1 }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * GRID} x2={ROOM.width} y2={i * GRID} stroke={COLORS.grid} />
      ))}
      <rect x={0} y={0} width={ROOM.width} height={ROOM.height} fill="none" stroke={COLORS.wall} strokeWidth={8} />
      {boxes.map((b) => (
        <g
          key={b.id}
          style={{ cursor: "grab" }}
          onPointerDown={(e) => {
            const p = toCm(e);
            drag.current = { id: b.id, dx: p.x - b.x, dy: p.y - b.y };
            svg.current!.setPointerCapture(e.pointerId);
          }}
        >
          <rect
            x={b.x}
            y={b.y}
            width={b.width}
            height={b.depth}
            rx={6}
            fill={hit.has(b.id) ? COLORS.hit : COLORS.fill}
            stroke={hit.has(b.id) ? COLORS.hitStroke : COLORS.stroke}
            strokeWidth={2}
          />
          {b.label && (
            <text x={b.x + b.width / 2} y={b.y + b.depth / 2 + 5} textAnchor="middle" fontSize={15} fill={COLORS.wall}>
              {b.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
