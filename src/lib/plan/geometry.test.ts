import { describe, expect, it } from "vitest";
import { polygonArea, rectangleRoomPlan, totalAreaM2, polygonsOverlap, overlappingItemIds } from "./geometry";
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

describe("item overlap", () => {
  const item = (id: string, x: number, y: number, rotation = 0) => ({
    id, type: "table", x, y, width: 100, depth: 100, rotation,
  });

  it("finds overlapping items", () => {
    const ids = overlappingItemIds([item("a",0,0), item("b",50,0), item("c",500,0)]);
    expect([...ids].sort()).toEqual(["a","b"]);
  });

  it("does not count items that only touch", () => {   
  expect(overlappingItemIds([item("a", 0, 0), item("b", 100, 0)]).size).toBe(0);
  });

    
  it("works for rotated items", () => {    
  // квадрат, повёрнутый на 45°, углом заходит в соседни    
  expect(overlappingItemIds([item("a", 0, 0, 45), item("b", 115, 0)]).size).toBe(2);   
  // а так уже не достаёт 
  expect(overlappingItemIds([item("a", 0, 0, 45), item("b", 125, 0)]).size).toBe(0);
  });

   
  it("separates far polygons", () => {  
  const sq = (x: number) => [    
  { x, y: 0 }, { x: x + 10, y: 0 }, { x: x + 10, y: 10 }, { x, y: 10 },  
  ];  
  expect(polygonsOverlap(sq(0), sq(20))).toBe(false);  
  expect(polygonsOverlap(sq(0), sq(5))).toBe(true);
  });

});