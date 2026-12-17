"use client";

import { useState } from "react";
import { Group, Layer, Line, Rect, Stage, Text } from "react-konva";
import { clampToRoom, COLORS, GRID, overlapping, ROOM, SCALE, snap, type Box } from "./scene";

/** Konva: canvas scene graph with built-in dragging; React state drives the shapes. */
export default function KonvaDemo({ boxes: initial }: { boxes: Box[] }) {
  const [boxes, setBoxes] = useState(initial);
  const hit = overlapping(boxes);

  return (
    <Stage width={ROOM.width * SCALE} height={ROOM.height * SCALE} scaleX={SCALE} scaleY={SCALE}>
      <Layer listening={false}>
        {Array.from({ length: ROOM.width / GRID + 1 }, (_, i) => (
          <Line key={`v${i}`} points={[i * GRID, 0, i * GRID, ROOM.height]} stroke={COLORS.grid} strokeWidth={1} />
        ))}
        {Array.from({ length: ROOM.height / GRID + 1 }, (_, i) => (
          <Line key={`h${i}`} points={[0, i * GRID, ROOM.width, i * GRID]} stroke={COLORS.grid} strokeWidth={1} />
        ))}
        <Rect width={ROOM.width} height={ROOM.height} stroke={COLORS.wall} strokeWidth={8} />
      </Layer>
      <Layer>
        {boxes.map((b) => (
          <Group
            key={b.id}
            x={b.x}
            y={b.y}
            draggable
            onDragMove={(e) => {
              const p = clampToRoom(b, snap(e.target.x()), snap(e.target.y()));
              e.target.position(p);
              setBoxes((bs) => bs.map((o) => (o.id === b.id ? { ...o, ...p } : o)));
            }}
            onMouseEnter={(e) => (e.target.getStage()!.container().style.cursor = "grab")}
            onMouseLeave={(e) => (e.target.getStage()!.container().style.cursor = "")}
          >
            <Rect
              width={b.width}
              height={b.depth}
              cornerRadius={6}
              fill={hit.has(b.id) ? COLORS.hit : COLORS.fill}
              stroke={hit.has(b.id) ? COLORS.hitStroke : COLORS.stroke}
              strokeWidth={2}
            />
            {b.label && (
              <Text
                text={b.label}
                width={b.width}
                height={b.depth}
                align="center"
                verticalAlign="middle"
                fontSize={15}
                fill={COLORS.wall}
              />
            )}
          </Group>
        ))}
      </Layer>
    </Stage>
  );
}
