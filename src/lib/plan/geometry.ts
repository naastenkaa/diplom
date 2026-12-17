import { DEFAULT_WALL_THICKNESS, emptyPlan, type Plan } from "./types";

export type Point = { x: number; y: number };

/** Area of a simple polygon (shoelace formula), in the square of the input unit. */
export function polygonArea(points: Point[]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    sum += p.x * q.y - q.x * p.y;
  }
  return Math.abs(sum) / 2;
}

/** Room area in m², from its node polygon. */
export function roomAreaM2(plan: Plan, roomId: string): number {
  const room = plan.rooms.find((r) => r.id === roomId);
  if (!room) return 0;
  const byId = new Map(plan.nodes.map((n) => [n.id, n]));
  const pts = room.nodeIds.map((id) => byId.get(id)).filter((p) => p !== undefined);
  return polygonArea(pts) / 10_000;
}

export function totalAreaM2(plan: Plan): number {
  return plan.rooms.reduce((sum, r) => sum + roomAreaM2(plan, r.id), 0);
}

/** A plan with one rectangular room of the given size (cm), its corner at the origin. */
export function rectangleRoomPlan(width: number, height: number, name = "Кімната"): Plan {
  const plan = emptyPlan();
  const corners: Point[] = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];
  plan.nodes = corners.map((p, i) => ({ id: `n${i + 1}`, ...p }));
  plan.walls = plan.nodes.map((n, i) => ({
    id: `w${i + 1}`,
    a: n.id,
    b: plan.nodes[(i + 1) % plan.nodes.length].id,
    thickness: DEFAULT_WALL_THICKNESS,
  }));
  plan.rooms = [{ id: "r1", name, nodeIds: plan.nodes.map((n) => n.id) }];
  return plan;
}
