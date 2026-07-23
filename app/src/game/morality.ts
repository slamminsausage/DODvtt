/**
 * Regional Doctrine (Core Rulebook, Chapter 11; the internal identifiers keep
 * the older "moral" names to preserve the persisted region store shape).
 * Orientations describe how an action resolves conflict, not intent, expressing
 * a region's constraints as local values. Each region assigns one of each.
 */
export const ORIENTATIONS = ["Pacifist", "Pragmatic", "Apex"] as const;
export type Orientation = (typeof ORIENTATIONS)[number];

export interface MoralProfile {
  dominant: Orientation;
  tolerated: Orientation;
  rejected: Orientation;
}

export const ORIENTATION_HINT: Record<Orientation, string> = {
  Pacifist: "restraint, de-escalation, preservation, avoidance of harm",
  Pragmatic: "necessity, compromise, tradeoffs, least-worst outcomes",
  Apex: "decisive force, dominance, intimidation, symbolic violence",
};

/** Heat / Pressure step modifier for an action's tag vs the regional profile. */
export function moralModifier(profile: MoralProfile | undefined, tag: Orientation): number {
  if (!profile) return 0;
  if (tag === profile.dominant) return -1;
  if (tag === profile.rejected) return +1;
  return 0;
}
