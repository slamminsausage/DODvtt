/**
 * Dead Orbit Decay, Heat (visibility / attention density).
 *
 * Five Consensus states across a 0–20 scale. Intervention is the ceiling.
 * Heat is not morality, it is how legible you have become to the Engine.
 */

export const HEAT_CAP = 20;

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
  { name: "Intervention", max: 20, colorVar: "var(--heat-intervention)" },
] as const;

/** Clamp a raw Heat value into the legal 0–20 range. */
export function clampHeat(value: number): number {
  return Math.max(0, Math.min(Math.round(value), HEAT_CAP));
}

/** Resolve a Heat value to its Consensus zone. */
export function heatState(value: number): HeatZone {
  const v = clampHeat(value);
  return HEAT_ZONES.find((z) => v <= z.max) ?? HEAT_ZONES[HEAT_ZONES.length - 1];
}

/* ------------------------------------------------------------------ *
 * The two axes of Heat (Core Rulebook, Chapter 7).
 *
 * Causal source is Action (a specific, identifiable act) or Pattern (a
 * recognized method or identity). Scope is Local (one named place) or
 * Regional. Cross them and a place holds Local Action and Local Pattern
 * Heat while its region holds Regional Action and Regional Pattern Heat.
 *
 * Only the Regional Action plus Regional Pattern subtotals set the band.
 * Local attention matters at the place that holds it and is never added
 * to the regional total a second time.
 * ------------------------------------------------------------------ */

/** Heat held by one named place, or by one region. Both axes are tracked apart. */
export interface HeatPair {
  action: number;
  pattern: number;
}

export const ZERO_HEAT: HeatPair = { action: 0, pattern: 0 };

/** Normalize a possibly-partial pair into clamped values. */
export function heatPair(p?: Partial<HeatPair>): HeatPair {
  return { action: clampHeat(p?.action ?? 0), pattern: clampHeat(p?.pattern ?? 0) };
}

/**
 * The region's overall Heat, which is the only value that sets the band.
 * Local records never contribute directly; they must propagate first.
 */
export function regionalTotal(regional: Partial<HeatPair> | undefined): number {
  const r = heatPair(regional);
  return clampHeat(r.action + r.pattern);
}

/** The band a region currently sits in, from its regional subtotals. */
export function regionalState(regional: Partial<HeatPair> | undefined): HeatZone {
  return heatState(regionalTotal(regional));
}

export interface PropagationResult {
  local: HeatPair;
  regional: HeatPair;
  moved: HeatPair;
}

/**
 * Propagate local points to the region once another location, system, or
 * authority responds to the same incident or pattern. Only the points the
 * shared response actually carries are marked, so the caller passes how many
 * of each axis to move. The point stays on the local record so its source
 * remains visible; the region gains its own copy.
 */
export function propagateHeat(
  local: Partial<HeatPair> | undefined,
  regional: Partial<HeatPair> | undefined,
  points: Partial<HeatPair>,
): PropagationResult {
  const l = heatPair(local);
  const r = heatPair(regional);
  const moved = {
    action: Math.max(0, Math.min(Math.floor(points.action ?? 0), l.action)),
    pattern: Math.max(0, Math.min(Math.floor(points.pattern ?? 0), l.pattern)),
  };
  return {
    local: l, // the local record is not reduced by propagation
    regional: { action: clampHeat(r.action + moved.action), pattern: clampHeat(r.pattern + moved.pattern) },
    moved,
  };
}

/**
 * Whether a region's Regional Action Heat can cool naturally this session.
 * Cooling stops once the regional total has fallen to 5 (Dormant needs active
 * mitigation), and never happens at Critical or Intervention.
 */
export function canCoolNaturally(regional: Partial<HeatPair> | undefined): boolean {
  const total = regionalTotal(regional);
  if (total <= NATURAL_COOLING_FLOOR) return false;
  const band = heatState(total).name;
  return band !== "Critical" && band !== "Intervention";
}

/** Natural regional cooling never takes a region below this total. */
export const NATURAL_COOLING_FLOOR = 5;

/**
 * Apply one step of natural regional cooling (absence, a quiet session).
 * Pattern Heat never cools naturally, so only the Action subtotal moves, and
 * it never drops the total below the floor.
 */
export function coolRegional(regional: Partial<HeatPair> | undefined, amount = 1): HeatPair {
  const r = heatPair(regional);
  if (!canCoolNaturally(r)) return r;
  const room = regionalTotal(r) - NATURAL_COOLING_FLOOR;
  const step = Math.max(0, Math.min(Math.floor(amount), room, r.action));
  return { action: r.action - step, pattern: r.pattern };
}

/**
 * Active mitigation aimed at the cause of attention. Removes Action Heat only
 * (Pattern ignores ordinary reduction), normally 1, plus one per critical
 * improvement to the stated maximum.
 */
export const MAX_MITIGATION_PER_ACTION = 3;

export function mitigateAction(pair: Partial<HeatPair> | undefined, amount = 1): HeatPair {
  const p = heatPair(pair);
  const step = Math.max(0, Math.min(Math.floor(amount), MAX_MITIGATION_PER_ACTION, p.action));
  return { action: p.action - step, pattern: p.pattern };
}

/**
 * The band a region crosses upward into, or null when it did not rise into a
 * new band. Crossing upward into Warm, Hot, Critical, or Intervention advances
 * one relevant Pressure Track by 1.
 */
export function bandCrossedUpward(before: number, after: number): HeatStateName | null {
  if (after <= before) return null;
  const from = heatState(before).name;
  const to = heatState(after).name;
  return from === to ? null : to;
}
