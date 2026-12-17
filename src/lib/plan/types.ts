import { z } from "zod";

/**
 * Plan format, stored as JSON in Project.plan and ProjectVersion.plan.
 * All lengths are in centimetres; X grows to the right, Y grows down.
 *
 * Walls form a graph: a wall joins two nodes, and walls that meet share a node,
 * so dragging a corner moves every wall attached to it.
 */
const id = z.string().min(1).max(64);
const coord = z.number().finite().min(-100_000).max(100_000);
const size = z.number().finite().positive().max(100_000);

export const planSchema = z.object({
  schema: z.literal(1),
  nodes: z.array(z.object({ id, x: coord, y: coord })).max(2000),
  walls: z
    .array(z.object({ id, a: id, b: id, thickness: size }))
    .max(2000),
  openings: z
    .array(
      z.object({
        id,
        wallId: id,
        kind: z.enum(["door", "window"]),
        /** Distance from the wall's node `a` to the opening's centre. */
        offset: z.number().finite().min(0),
        width: size,
        /** Door swings to the other side. */
        flip: z.boolean().optional(),
      }),
    )
    .max(1000),
  rooms: z
    .array(
      z.object({
        id,
        name: z.string().max(60),
        /** Node ids around the room, in order. */
        nodeIds: z.array(id).min(3).max(200),
      }),
    )
    .max(200),
  items: z
    .array(
      z.object({
        id,
        /** ElementType.key from the furniture library. */
        type: z.string().min(1).max(64),
        /** Centre of the item. */
        x: coord,
        y: coord,
        width: size,
        depth: size,
        /** Degrees clockwise. */
        rotation: z.number().finite(),
        color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
      }),
    )
    .max(2000),
});

export type Plan = z.infer<typeof planSchema>;
export type PlanNode = Plan["nodes"][number];
export type PlanWall = Plan["walls"][number];
export type PlanOpening = Plan["openings"][number];
export type PlanRoom = Plan["rooms"][number];
export type PlanItem = Plan["items"][number];

export const DEFAULT_WALL_THICKNESS = 12;

export function emptyPlan(): Plan {
  return { schema: 1, nodes: [], walls: [], openings: [], rooms: [], items: [] };
}

/** Validates JSON coming from the client or the database. */
export function parsePlan(value: unknown): Plan {
  return planSchema.parse(value);
}
