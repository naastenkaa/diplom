"use client";

import { useEffect, useRef } from "react";
import { Canvas, FabricText, Group, Line, Rect } from "fabric";
import { clampToRoom, COLORS, GRID, overlapping, ROOM, SCALE, snap, type Box } from "./scene";

/** Fabric: imperative canvas objects; the scene lives in Fabric, not in React state. */
export default function FabricDemo({ boxes: initial }: { boxes: Box[] }) {
  const el = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = new Canvas(el.current!, {
      width: ROOM.width * SCALE,
      height: ROOM.height * SCALE,
      selection: false,
      renderOnAddRemove: false,
    });
    canvas.setZoom(SCALE);

    const fixed = { selectable: false, evented: false, originX: "left", originY: "top" } as const;
    for (let x = 0; x <= ROOM.width; x += GRID)
      canvas.add(new Line([x, 0, x, ROOM.height], { ...fixed, stroke: COLORS.grid }));
    for (let y = 0; y <= ROOM.height; y += GRID)
      canvas.add(new Line([0, y, ROOM.width, y], { ...fixed, stroke: COLORS.grid }));
    canvas.add(
      new Rect({ ...fixed, width: ROOM.width, height: ROOM.height, fill: "", stroke: COLORS.wall, strokeWidth: 8 }),
    );

    const boxes = initial.map((b) => ({ ...b }));
    const shapes = new Map<string, Rect>();
    for (const b of boxes) {
      const rect = new Rect({
        width: b.width,
        height: b.depth,
        rx: 6,
        ry: 6,
        fill: COLORS.fill,
        stroke: COLORS.stroke,
        strokeWidth: 2,
        originX: "left",
        originY: "top",
      });
      const parts: (Rect | FabricText)[] = [rect];
      if (b.label)
        parts.push(
          new FabricText(b.label, {
            fontSize: 15,
            fill: COLORS.wall,
            left: b.width / 2,
            top: b.depth / 2,
            originX: "center",
            originY: "center",
            fontFamily: "sans-serif",
          }),
        );
      const group = new Group(parts, {
        left: b.x,
        top: b.y,
        originX: "left",
        originY: "top",
        hasControls: false,
        hoverCursor: "grab",
        moveCursor: "grabbing",
      });
      group.set("data", b.id);
      shapes.set(b.id, rect);
      canvas.add(group);
    }

    const paint = () => {
      const hit = overlapping(boxes);
      for (const b of boxes) {
        const r = shapes.get(b.id)!;
        r.set({
          fill: hit.has(b.id) ? COLORS.hit : COLORS.fill,
          stroke: hit.has(b.id) ? COLORS.hitStroke : COLORS.stroke,
        });
      }
    };

    canvas.on("object:moving", ({ target }) => {
      const b = boxes.find((o) => o.id === target.get("data"))!;
      const p = clampToRoom(b, snap(target.left), snap(target.top));
      target.set({ left: p.x, top: p.y });
      b.x = p.x;
      b.y = p.y;
      paint();
    });

    paint();
    canvas.requestRenderAll();
    return () => {
      canvas.dispose();
    };
  }, [initial]);

  return <canvas ref={el} />;
}
