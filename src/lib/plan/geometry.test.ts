import { describe, expect, it } from "vitest";
import { polygonArea, rectangleRoomPlan, totalAreaM2 } from "./geometry";
import { parsePlan } from "./types";

describe("plan geometry", () => {
  it("computes polygon area for any winding order", () => {
    const square = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 },
    ];
    expect(polygonArea(square)).toBe(10_000);
    expect(polygonArea([...square].reverse())).toBe(10_000);
  });

  it("computes an L-shaped room", () => {
    const l = [
      { x: 0, y: 0 },
      { x: 400, y: 0 },
      { x: 400, y: 200 },
      { x: 200, y: 200 },
      { x: 200, y: 400 },
      { x: 0, y: 400 },
    ];
    expect(polygonArea(l) / 10_000).toBe(12);
  });

  it("builds a valid rectangular room template", () => {
    const plan = rectangleRoomPlan(550, 420, "Вітальня");
    expect(() => parsePlan(plan)).not.toThrow();
    expect(plan.walls).toHaveLength(4);
    expect(totalAreaM2(plan)).toBeCloseTo(23.1);
  });

  it("rejects malformed plans", () => {
    expect(() => parsePlan({ schema: 1, nodes: "oops" })).toThrow();
  });
});
