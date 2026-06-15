/**
 * Dead Orbit Decay — Heat (visibility / attention density).
 *
 * Five Consensus states across a 0–24 scale, ported from the HeatGauge spec.
 * Heat is not morality — it is how legible you have become to the Engine.
 */

export const HEAT_CAP = 24;

export type HeatStateName =
  | "Dormant"
  | "Warm"
  | "Hot"
  | "Critical"
  | "Intervention";

export interface HeatZone {
  name: HeatStateName;
  /** Inclusive upper bound of this zone. */
  max: number;
  /** CSS variable for the zone color. */
  colorVar: string;
}

export const HEAT_ZONES: readonly HeatZone[] = [
  { name: "Dormant", max: 4, colorVar: "var(--heat-dormant)" },
  { name: "Warm", max: 9, colorVar: "var(--heat-warm)" },
  { name: "Hot", max: 14, colorVar: "var(--heat-hot)" },
  { name: "Critical", max: 19, colorVar: "var(--heat-critical)" },
  { name: "Intervention", max: 24, colorVar: "var(--heat-intervention)" },
] as const;

/** Clamp a raw Heat value into the legal 0–24 range. */
export function clampHeat(value: number): number {
  return Math.max(0, Math.min(Math.round(value), HEAT_CAP));
}

/** Resolve a Heat value to its Consensus zone. */
export function heatState(value: number): HeatZone {
  const v = clampHeat(value);
  return HEAT_ZONES.find((z) => v <= z.max) ?? HEAT_ZONES[HEAT_ZONES.length - 1];
}
