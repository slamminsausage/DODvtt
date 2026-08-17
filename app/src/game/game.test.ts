import { describe, it, expect } from "vitest";
import {
  scoreDie,
  scoreSuccesses,
  rollPool,
  outcomeBand,
  criticalRank,
  heatState,
  clampHeat,
  HEAT_CAP,
  diceFor,
  woundDicePenalty,
  baselineCharacteristics,
  regionHeat,
  advanceTrack,
  isTrackFull,
  validatePointBuy,
  pointsRemaining,
  hitsCapacity,
  movementSquares,
  canRaise,
  canLower,
  POINT_BUY_TOTAL,
} from "./index";

describe("dice", () => {
  it("scores a single die per canon (4–5 = 1, 6 = 2, else 0)", () => {
    expect([1, 2, 3].map(scoreDie)).toEqual([0, 0, 0]);
    expect([4, 5].map(scoreDie)).toEqual([1, 1]);
    expect(scoreDie(6)).toBe(2);
  });

  it("sums successes across a pool", () => {
    // [4,6,2,5,6,3] → 1 + 2 + 0 + 1 + 2 + 0 = 6
    expect(scoreSuccesses([4, 6, 2, 5, 6, 3])).toBe(6);
  });

  it("rolls deterministically with an injected rng", () => {
    const rng = () => 0.99; // always max face (6)
    expect(rollPool(4, rng)).toEqual([6, 6, 6, 6]);
    expect(rollPool(0, rng)).toEqual([]);
    expect(rollPool(-3, rng)).toEqual([]);
  });

  it("maps net successes to outcome bands", () => {
    expect(outcomeBand(-3).band).toBe("catastrophic");
    expect(outcomeBand(-1).band).toBe("failure");
    expect(outcomeBand(0).band).toBe("cost");
    expect(outcomeBand(2).band).toBe("success");
    expect(outcomeBand(3).band).toBe("critical");
  });

  it("reaches a new Critical Rank every three net successes", () => {
    expect(criticalRank(2)).toBe(0);
    expect(criticalRank(3)).toBe(1);
    expect(criticalRank(5)).toBe(1);
    expect(criticalRank(6)).toBe(2);
    expect(criticalRank(8)).toBe(2);
    expect(criticalRank(9)).toBe(3);
    expect(criticalRank(-4)).toBe(0);
  });
});

describe("heat", () => {
  it("resolves zone boundaries (4/9/14/19/20)", () => {
    expect(heatState(0).name).toBe("Dormant");
    expect(heatState(4).name).toBe("Dormant");
    expect(heatState(5).name).toBe("Warm");
    expect(heatState(9).name).toBe("Warm");
    expect(heatState(10).name).toBe("Hot");
    expect(heatState(14).name).toBe("Hot");
    expect(heatState(15).name).toBe("Critical");
    expect(heatState(19).name).toBe("Critical");
    expect(heatState(20).name).toBe("Intervention");
  });

  it("clamps out-of-range values to 0–20", () => {
    expect(clampHeat(-5)).toBe(0);
    expect(clampHeat(99)).toBe(HEAT_CAP);
    expect(heatState(99).name).toBe("Intervention");
  });
});

describe("characteristics", () => {
  it("derives dice (every 6 points = 1d6)", () => {
    expect(diceFor(12)).toBe(2);
    expect(diceFor(18)).toBe(3);
    expect(diceFor(11)).toBe(1);
    expect(diceFor(6)).toBe(1);
  });

  it("baseline spread is all 12s", () => {
    const b = baselineCharacteristics();
    expect(Object.values(b).every((v) => v === 12)).toBe(true);
  });
});

describe("region heat derivation", () => {
  it("returns 0 for an empty region", () => {
    expect(regionHeat([])).toBe(0);
  });

  it("escalates with Hot and Critical locations", () => {
    // mean(2) with no hot/crit
    expect(regionHeat([2, 2, 2])).toBe(2);
    // one Hot (12): mean 6 + 2 = 8
    expect(regionHeat([12, 4, 2])).toBe(8);
    // one Critical (16): mean ~7.3 + 3.5 → 11
    expect(regionHeat([16, 4, 2])).toBe(11);
  });
});

describe("pressure tracks", () => {
  it("advances and clamps fill", () => {
    expect(advanceTrack(2, 1, 6)).toBe(3);
    expect(advanceTrack(5, 10, 6)).toBe(6);
    expect(advanceTrack(1, -5, 6)).toBe(0);
  });
  it("detects a full track", () => {
    expect(isTrackFull(6, 6)).toBe(true);
    expect(isTrackFull(5, 6)).toBe(false);
  });
});

describe("point buy", () => {
  it("a baseline spread (72) is fully spent and valid", () => {
    const b = baselineCharacteristics(); // 6 * 12 = 72
    expect(pointsRemaining(b)).toBe(0);
    expect(validatePointBuy(b).valid).toBe(true);
  });

  it("flags overspend and unspent points", () => {
    const over = { ...baselineCharacteristics(), STR: 18 }; // 78
    expect(validatePointBuy(over).valid).toBe(false);
    expect(pointsRemaining(over)).toBe(POINT_BUY_TOTAL - 78);

    const under = { ...baselineCharacteristics(), STR: 6 }; // 66
    expect(validatePointBuy(under).valid).toBe(false);
  });

  it("enforces creation cap and minimum on raise/lower", () => {
    const capped = { ...baselineCharacteristics(), STR: 18, AGI: 6 };
    expect(canRaise(capped, "STR")).toBe(false); // at cap
    expect(canLower(capped, "AGI")).toBe(false); // at min
  });

  it("derives Hits and movement", () => {
    const b = baselineCharacteristics(); // STR 12, WIL 12 → 8; AGI 12 → 6
    expect(hitsCapacity(b)).toBe(8);
    expect(movementSquares(b)).toBe(6);
    expect(movementSquares({ ...b, AGI: 18 })).toBe(8);
  });

  it("applies Wound dice penalties by Characteristic", () => {
    // Wound 1: physical only.
    expect(woundDicePenalty(1, "STR")).toBe(1);
    expect(woundDicePenalty(1, "AGI")).toBe(1);
    expect(woundDicePenalty(1, "INT")).toBe(0);
    expect(woundDicePenalty(1, "CHA")).toBe(0);
    // Wound 2: physical −2d6, everything else −1d6.
    expect(woundDicePenalty(2, "STR")).toBe(2);
    expect(woundDicePenalty(2, "AGI")).toBe(2);
    expect(woundDicePenalty(2, "INT")).toBe(1);
    expect(woundDicePenalty(2, "TEC")).toBe(1);
    // No wounds, no penalty.
    expect(woundDicePenalty(0, "STR")).toBe(0);
  });
});
