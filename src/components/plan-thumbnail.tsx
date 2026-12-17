import type { Plan } from "@/lib/plan/types";

/** Static SVG preview of a plan: room floors and walls, scaled to fit. */
export function PlanThumbnail({ plan }: { plan: Plan }) {
  if (plan.nodes.length === 0) return <p>Порожній план</p>;
  const byId = new Map(plan.nodes.map((n) => [n.id, n]));
  const xs = plan.nodes.map((n) => n.x);
  const ys = plan.nodes.map((n) => n.y);
  const pad = 60;
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  const w = Math.max(...xs) - minX + pad;
  const h = Math.max(...ys) - minY + pad;

  return (
    <svg viewBox={`${minX} ${minY} ${w} ${h}`} width="100%" height="100%" aria-hidden>
      {plan.rooms.map((r) => (
        <polygon
          key={r.id}
          points={r.nodeIds.map((id) => `${byId.get(id)?.x},${byId.get(id)?.y}`).join(" ")}
          fill="#eee"
        />
      ))}
      {plan.walls.map((wall) => {
        const a = byId.get(wall.a);
        const b = byId.get(wall.b);
        if (!a || !b) return null;
        return (
          <line
            key={wall.id}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="black"
            strokeWidth={wall.thickness}
            strokeLinecap="square"
          />
        );
      })}
    </svg>
  );
}
