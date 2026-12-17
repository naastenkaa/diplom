import { describe, expect, it } from "vitest";
import { availableActions, InvalidTransitionError, nextStatus } from "./request-state";

describe("request state machine", () => {
  it("lets the designer accept or decline a pending request", () => {
    expect(nextStatus("PENDING", "accept", "DESIGNER")).toBe("ACCEPTED");
    expect(nextStatus("PENDING", "decline", "DESIGNER")).toBe("DECLINED");
  });

  it("lets the designer complete only accepted work", () => {
    expect(nextStatus("ACCEPTED", "complete", "DESIGNER")).toBe("COMPLETED");
    expect(() => nextStatus("PENDING", "complete", "DESIGNER")).toThrow(InvalidTransitionError);
  });

  it("lets only the client cancel, and only an open request", () => {
    expect(nextStatus("PENDING", "cancel", "CLIENT")).toBe("CANCELLED");
    expect(nextStatus("ACCEPTED", "cancel", "CLIENT")).toBe("CANCELLED");
    expect(() => nextStatus("PENDING", "cancel", "DESIGNER")).toThrow();
    expect(() => nextStatus("COMPLETED", "cancel", "CLIENT")).toThrow();
  });

  it("does not let the client accept their own request", () => {
    expect(() => nextStatus("PENDING", "accept", "CLIENT")).toThrow();
  });

  it("lists the buttons each side should see", () => {
    expect(availableActions("PENDING", "DESIGNER")).toEqual(["accept", "decline"]);
    expect(availableActions("PENDING", "CLIENT")).toEqual(["cancel"]);
    expect(availableActions("DECLINED", "CLIENT")).toEqual([]);
  });
});
