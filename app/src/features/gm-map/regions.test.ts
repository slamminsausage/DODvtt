import { describe, it, expect } from "vitest";
import { LOCATIONS, REGIONS, toXY } from "@/content/data/regions";
import { regionHeatFor, locationHeat } from "@/lib/stores/regionStore";
import { regionPressure, PRESSURE_REGION_CAP } from "@/game/region";

describe("region map data", () => {
  it("loads all 42 locations across 10 regions", () => {
    expect(LOCATIONS.length).toBe(42);
    expect(REGIONS.length).toBe(10);
  });

  it("maps every location inside the viewBox disc", () => {
    for (const l of LOCATIONS) {
      const d = Math.hypot(l.x - 500, l.y - 500);
      expect(d).toBeLessThanOrEqual(470);
    }
  });

  it("toXY centers the source SVG disc on the viewBox center", () => {
    const c = toXY(385.78, 396);
    expect(c.x).toBeCloseTo(500, 5);
    expect(c.y).toBeCloseTo(500, 5);
  });

  it("reads regional Heat from the region's own subtotals, not its locations", () => {
    // A region with no propagated Heat is Dormant however loud its places are.
    expect(regionHeatFor("cif", {})).toBe(0);
    // The band comes from Action plus Pattern.
    expect(regionHeatFor("cif", { cif: { action: 6, pattern: 5 } })).toBe(11);
    // Other regions are unaffected.
    expect(regionHeatFor("nhd", { cif: { action: 6, pattern: 5 } })).toBe(0);
  });

  it("locationHeat falls back to the seeded value", () => {
    expect(locationHeat({}, "kestrel")).toBe(11);
    expect(locationHeat({ kestrel: 3 }, "kestrel")).toBe(3);
  });

  it("derives regional Pressure proportional to track fill, capped at 20", () => {
    // No tracks -> 0.
    expect(regionPressure([])).toBe(0);
    // Zero capacity guard.
    expect(regionPressure([{ filled: 0, total: 0 }])).toBe(0);
    // Everything full -> the cap.
    expect(regionPressure([{ filled: 8, total: 8 }, { filled: 10, total: 10 }])).toBe(PRESSURE_REGION_CAP);
    // Half full -> round(20 * 0.5).
    expect(regionPressure([{ filled: 5, total: 10 }, { filled: 5, total: 10 }])).toBe(10);
    // Over-fill is clamped per track, not double-counted.
    expect(regionPressure([{ filled: 99, total: 8 }])).toBe(PRESSURE_REGION_CAP);
  });
});
