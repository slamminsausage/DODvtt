import { describe, it, expect } from "vitest";
import {
  heatPair, regionalTotal, regionalState, propagateHeat, canCoolNaturally,
  coolRegional, mitigateAction, bandCrossedUpward,
  NATURAL_COOLING_FLOOR, MAX_MITIGATION_PER_ACTION,
} from "./heat";

describe("the two axes of Heat", () => {
  it("sets the band from the regional subtotals only", () => {
    // 6 Action + 5 Pattern = 11 -> Hot.
    expect(regionalTotal({ action: 6, pattern: 5 })).toBe(11);
    expect(regionalState({ action: 6, pattern: 5 }).name).toBe("Hot");
    expect(regionalTotal(undefined)).toBe(0);
    expect(regionalState({}).name).toBe("Dormant");
  });

  it("normalizes and clamps partial pairs", () => {
    expect(heatPair({ action: -3 })).toEqual({ action: 0, pattern: 0 });
    expect(heatPair({ action: 99, pattern: 2 })).toEqual({ action: 20, pattern: 2 });
  });
});

describe("propagation", () => {
  const local = { action: 3, pattern: 2 };

  it("adds the carried points to the region and leaves the local record intact", () => {
    const r = propagateHeat(local, { action: 1, pattern: 0 }, { action: 2, pattern: 1 });
    expect(r.regional).toEqual({ action: 3, pattern: 1 });
    expect(r.moved).toEqual({ action: 2, pattern: 1 });
    // The point stays local so its source stays visible.
    expect(r.local).toEqual(local);
  });

  it("cannot propagate more than the local record holds", () => {
    const r = propagateHeat(local, {}, { action: 99, pattern: 99 });
    expect(r.moved).toEqual({ action: 3, pattern: 2 });
  });

  it("propagates nothing when no points are carried", () => {
    const r = propagateHeat(local, { action: 4, pattern: 4 }, {});
    expect(r.regional).toEqual({ action: 4, pattern: 4 });
    expect(r.moved).toEqual({ action: 0, pattern: 0 });
  });
});

describe("cooling", () => {
  it("cools Action only, never below the floor of 5", () => {
    expect(coolRegional({ action: 6, pattern: 2 })).toEqual({ action: 5, pattern: 2 });
    // Total 6, floor 5: only one point of room even if more is asked for.
    expect(coolRegional({ action: 4, pattern: 2 }, 5)).toEqual({ action: 3, pattern: 2 });
    // Already at the floor.
    expect(coolRegional({ action: 3, pattern: 2 })).toEqual({ action: 3, pattern: 2 });
  });

  it("never cools naturally at Critical or Intervention", () => {
    expect(canCoolNaturally({ action: 10, pattern: 5 })).toBe(false); // 15, Critical
    expect(canCoolNaturally({ action: 20, pattern: 0 })).toBe(false); // 20, Intervention
    expect(canCoolNaturally({ action: 8, pattern: 2 })).toBe(true); // 10, Hot
    expect(coolRegional({ action: 10, pattern: 5 })).toEqual({ action: 10, pattern: 5 });
  });

  it("never cools Pattern Heat naturally", () => {
    const cooled = coolRegional({ action: 0, pattern: 14 });
    expect(cooled.pattern).toBe(14);
    expect(cooled.action).toBe(0);
  });

  it("stops at the floor rather than reaching Dormant", () => {
    expect(NATURAL_COOLING_FLOOR).toBe(5);
    let r = { action: 9, pattern: 0 };
    for (let i = 0; i < 10; i++) r = coolRegional(r);
    expect(regionalTotal(r)).toBe(5);
  });
});

describe("active mitigation", () => {
  it("removes Action Heat, normally one at a time", () => {
    expect(mitigateAction({ action: 4, pattern: 3 })).toEqual({ action: 3, pattern: 3 });
  });

  it("caps a single action at three and never touches Pattern", () => {
    expect(mitigateAction({ action: 9, pattern: 5 }, 9)).toEqual({ action: 6, pattern: 5 });
    expect(MAX_MITIGATION_PER_ACTION).toBe(3);
    expect(mitigateAction({ action: 0, pattern: 5 }, 3).pattern).toBe(5);
  });
});

describe("band crossings", () => {
  it("reports the band a region rises into", () => {
    expect(bandCrossedUpward(4, 5)).toBe("Warm");
    expect(bandCrossedUpward(9, 12)).toBe("Hot");
    expect(bandCrossedUpward(14, 15)).toBe("Critical");
    expect(bandCrossedUpward(19, 20)).toBe("Intervention");
  });

  it("ignores movement inside a band and any fall", () => {
    expect(bandCrossedUpward(5, 9)).toBeNull();
    expect(bandCrossedUpward(12, 6)).toBeNull();
    expect(bandCrossedUpward(10, 10)).toBeNull();
  });
});

describe("band crossings fire once per band", () => {
  // The store remembers which bands a region has answered; this documents the
  // sequence it relies on: only the step that changes band reports a crossing.
  it("reports the crossing only on the step that changes band", () => {
    expect(bandCrossedUpward(8, 9)).toBeNull();   // Warm -> Warm
    expect(bandCrossedUpward(9, 10)).toBe("Hot"); // Warm -> Hot
    expect(bandCrossedUpward(10, 11)).toBeNull(); // Hot -> Hot
  });

  it("reports each band once as a region climbs", () => {
    const steps = [[4, 5], [9, 10], [14, 15], [19, 20]] as const;
    expect(steps.map(([a, b]) => bandCrossedUpward(a, b)))
      .toEqual(["Warm", "Hot", "Critical", "Intervention"]);
  });
});
