import { describe, it, expect } from "vitest";
import { applyConsumable } from "./consumables";

describe("consumables", () => {
  it("Adrenaline Flush restores Grit to the Wound-adjusted ceiling", () => {
    const r = applyConsumable("Adrenaline Flush", { grit: 2, ceiling: 7 });
    expect(r.grit).toBe(7);
  });

  it("Field Coagulant Spray adds 1 Grit, capped at the ceiling", () => {
    expect(applyConsumable("Field Coagulant Spray", { grit: 3, ceiling: 7 }).grit).toBe(4);
    expect(applyConsumable("Field Coagulant Spray", { grit: 7, ceiling: 7 }).grit).toBe(7);
  });

  it("Trauma Stimulant restores 1-6 Grit without exceeding the ceiling", () => {
    for (let i = 0; i < 30; i++) {
      const r = applyConsumable("Trauma Stimulant", { grit: 5, ceiling: 7 });
      expect(r.grit).toBeGreaterThanOrEqual(5);
      expect(r.grit).toBeLessThanOrEqual(7);
    }
  });

  it("narrative consumables leave Grit unchanged", () => {
    const r = applyConsumable("Ration Pack (Standard)", { grit: 4, ceiling: 7 });
    expect(r.grit).toBe(4);
    expect(r.message).toContain("Ration Pack");
  });
});
