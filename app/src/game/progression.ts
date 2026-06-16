/**
 * Dead Orbit Decay, character progression (skill points + role bubbles).
 *
 * Skill rolls are the governing Characteristic's pool plus the skill's dice.
 * Every 6 skill points in a skill is worth +1d6. Proficient (role) skills start
 * at 6 points (+1d6); additional skills share a 24-point creation pool, capped
 * at 12 each. A skill with 0 points is untrained: roll the Characteristic pool
 * at disadvantage (roll twice, keep the worse result).
 */

export const POINTS_PER_DIE = 6;
export const PROFICIENT_START_POINTS = 6;
export const ADDITIONAL_POINT_POOL = 24;
export const MAX_SKILL_POINTS_AT_CREATION = 12;
export const PRIMARY_ROLE_START_BUBBLES = 10;
export const SECONDARY_ROLE_MIN_BUBBLES = 5;

/**
 * Bonus dice a skill contributes from its accumulated points.
 * The first point trains the skill (unlocks +1d6); every full 6 points after
 * that adds another die. So 0 = untrained (roll at disadvantage), 1-5 = +1d6,
 * 6-11 = +2d6, 12 = +3d6.
 */
export function skillDice(points: number): number {
  const p = Math.max(0, points);
  return p === 0 ? 0 : 1 + Math.floor(p / POINTS_PER_DIE);
}

/** Whether a skill is trained (has at least one point). */
export function isTrained(points: number): boolean {
  return points > 0;
}

/** Points remaining until this skill earns its next die. */
export function pointsToNextDie(points: number): number {
  const p = Math.max(0, points);
  return POINTS_PER_DIE - (p % POINTS_PER_DIE);
}

export interface ResistanceBand {
  name: "Emergent" | "Established" | "Vector" | "Symbol";
  min: number;
  max: number;
}

/** Resistance Bands by bubble count in a single role. */
export const RESISTANCE_BANDS: readonly ResistanceBand[] = [
  { name: "Emergent", min: 0, max: 9 },
  { name: "Established", min: 10, max: 19 },
  { name: "Vector", min: 20, max: 29 },
  { name: "Symbol", min: 30, max: 30 },
] as const;

/** Maximum bubbles a single role track holds. */
export const ROLE_BUBBLE_CAP = 30;

/** Resolve a bubble count to its Resistance Band. */
export function resistanceBand(bubbles: number): ResistanceBand {
  const b = Math.max(0, bubbles);
  return RESISTANCE_BANDS.find((band) => b <= band.max) ?? RESISTANCE_BANDS[RESISTANCE_BANDS.length - 1];
}

/** Sum of bubbles across every role (drives global progress + milestones). */
export function totalBubbles(bubbles: Record<string, number>): number {
  return Object.values(bubbles).reduce((sum, n) => sum + (n || 0), 0);
}

/** Milestone perks unlock every 5 total bubbles. */
export function milestoneCount(bubbles: Record<string, number>): number {
  return Math.floor(totalBubbles(bubbles) / 5);
}
