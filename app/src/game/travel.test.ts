import { describe, it, expect } from "vitest";
import { spansToLegs, rollRouteRisk, rollChallenge, D66_CHALLENGES } from "./travel";

describe("travel legs", () => {
  it("converts spans to legs by route type", () => {
    expect(spansToLegs(3, "Maintained")).toBe(3);
    expect(spansToLegs(3, "Caravan")).toBe(3);
    expect(spansToLegs(3, "Abandoned")).toBe(5); // ceil(3 * 1.5)
    expect(spansToLegs(3, "Open Wilds")).toBe(6);
    expect(spansToLegs(3, "Anomalous")).toBe(6);
  });
});

describe("route risk", () => {
  const seq = (vals: number[]) => { let i = 0; return () => vals[i++ % vals.length]; };
  // rollDie uses floor(rng()*6)+1, so rng 0 -> 1, 0.9 -> 6.
  it("Maintained challenges only on a 1", () => {
    expect(rollRouteRisk("Maintained", seq([0])).challenge).toBe(true); // die 1
    expect(rollRouteRisk("Maintained", seq([0.5])).challenge).toBe(false); // die 4
  });
  it("Open Wilds challenges on 1-4", () => {
    expect(rollRouteRisk("Open Wilds", seq([0.5])).challenge).toBe(true); // die 4
    expect(rollRouteRisk("Open Wilds", seq([0.9])).challenge).toBe(false); // die 6
  });
  it("Anomalous always challenges", () => {
    for (const r of [0, 0.5, 0.99]) expect(rollRouteRisk("Anomalous", seq([r])).challenge).toBe(true);
  });
});

describe("D66 challenge generator", () => {
  it("has all 36 unique entries across six families", () => {
    expect(D66_CHALLENGES).toHaveLength(36);
    expect(new Set(D66_CHALLENGES.map((c) => c.roll)).size).toBe(36);
    expect(new Set(D66_CHALLENGES.map((c) => c.family)).size).toBe(6);
  });
  it("maps the two dice to the matching entry", () => {
    const rng = (() => { const v = [0, 0]; let i = 0; return () => v[i++]; })(); // 1,1 -> "11"
    expect(rollChallenge(rng).roll).toBe("11");
  });
});
