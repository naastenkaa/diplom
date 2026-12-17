/**
 * Shared scene for the drag prototype, so the three renderers do the same work:
 * a 600×420 cm room, a sofa and an armchair, 10 cm grid snapping, overlap highlight.
 */
export const ROOM = { width: 600, height: 420 };
export const SCALE = 0.6; // px per cm
export const SNAP = 10; // cm
export const GRID = 50; // cm, drawn lines

export type Box = { id: string; label: string; x: number; y: number; width: number; depth: number };

export const INITIAL: Box[] = [
  { id: "sofa", label: "Диван", x: 60, y: 60, width: 210, depth: 90 },
  { id: "chair", label: "Крісло", x: 380, y: 230, width: 85, depth: 85 },
];

export const snap = (v: number) => Math.round(v / SNAP) * SNAP;

/** Keeps a box inside the room. */
export function clampToRoom(b: Box, x: number, y: number) {
  return {
    x: Math.min(Math.max(0, x), ROOM.width - b.width),
    y: Math.min(Math.max(0, y), ROOM.height - b.depth),
  };
}

export function overlaps(a: Box, b: Box) {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.depth && b.y < a.y + a.depth;
}

/** Ids of boxes that intersect any other box. */
export function overlapping(boxes: Box[]): Set<string> {
  const hit = new Set<string>();
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++)
      if (overlaps(boxes[i], boxes[j])) {
        hit.add(boxes[i].id);
        hit.add(boxes[j].id);
      }
  return hit;
}

/** Many small boxes for the stress test. */
export function stressBoxes(count: number): Box[] {
  const out: Box[] = [];
  for (let i = 0; i < count; i++) {
    out.push({
      id: `s${i}`,
      label: "",
      x: (i * 37) % (ROOM.width - 20),
      y: ((i * 53) % (ROOM.height - 20)),
      width: 20,
      depth: 20,
    });
  }
  return out;
}

export const COLORS = { fill: "#f3d9c8", stroke: "#9a3a12", hit: "#e8a39b", hitStroke: "#b3261e", grid: "#e3d7ca", wall: "#24170f" };
