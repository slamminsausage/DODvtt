import { describe, it, expect } from "vitest";
import { LOCATIONS, REGIONS, toXY } from "@/content/data/regions";
import { regionHeatFor, locationHeat } from "@/lib/stores/regionStore";

describe("region map data", () => {
  it("loads all 30 locations across 7 regions", () => {
    expect(LOCATIONS.length).toBe(30);
    expect(REGIONS.length).toBe(7);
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

  it("derives regional Heat from current location Heat", () => {
    // Empty heat map falls back to seeded values; result is within range.
    const rh = regionHeatFor("cif", {});
    expect(rh).toBeGreaterThanOrEqual(0);
    expect(rh).toBeLessThanOrEqual(24);
    // Spiking Kestrel raises Central Interior Flats.
    const spiked = regionHeatFor("cif", { kestrel: 24 });
    expect(spiked).toBeGreaterThan(rh);
  });

  it("locationHeat falls back to the seeded value", () => {
    expect(locationHeat({}, "kestrel")).toBe(11);
    expect(locationHeat({ kestrel: 3 }, "kestrel")).toBe(3);
  });
});
