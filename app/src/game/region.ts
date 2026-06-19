/**
 * Dead Orbit Decay, regional Heat derivation.
 *
 * Region Heat is never set directly; it is derived from the locations within
 * it. As more places go Hot or Critical, the region escalates. Ported from
 * `ui_kits/region-map/data.js` regionHeat().
 */

import { HEAT_CAP, clampHeat } from "./heat";

/**
 * Derive a region's Heat from the Heat values of its locations.
 *   regionHeat = mean(values) + 2·(# Hot) + 3.5·(# Critical+), clamped 0–24
 * where Hot = 10–14 and Critical+ = 15+.
 */
export function regionHeat(locationHeats: number[]): number {
  if (locationHeats.length === 0) return 0;
  const mean =
    locationHeats.reduce((a, b) => a + b, 0) / locationHeats.length;
  const hot = locationHeats.filter((v) => v >= 10 && v <= 14).length;
  const crit = locationHeats.filter((v) => v >= 15).length;
  return clampHeat(Math.min(mean + 2 * hot + 3.5 * crit, HEAT_CAP));
}

/** A region's cumulative Pressure ceiling. */
export const PRESSURE_REGION_CAP = 20;

/**
 * Derive a region's cumulative Pressure (0–PRESSURE_REGION_CAP) from the fill of
 * all its location tracks. Proportional: each filled segment is worth its share
 * of the cap relative to the region's total track capacity.
 *   regionPressure = round(PRESSURE_REGION_CAP × totalFilled / totalCapacity)
 * For a typical region (~40 total capacity) this is ~2 filled pressure per
 * region point.
 */
export function regionPressure(tracks: { filled: number; total: number }[]): number {
  const totalCapacity = tracks.reduce((a, t) => a + t.total, 0);
  if (totalCapacity === 0) return 0;
  const totalFilled = tracks.reduce((a, t) => a + Math.max(0, Math.min(t.filled, t.total)), 0);
  return Math.max(0, Math.min(Math.round((PRESSURE_REGION_CAP * totalFilled) / totalCapacity), PRESSURE_REGION_CAP));
}
