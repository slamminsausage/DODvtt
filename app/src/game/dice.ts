/**
 * Dead Orbit Decay, dice & resolution math.
 *
 * Canon d6 success scoring (from the Field Codex / DicePool spec):
 *   1–3 → 0 successes
 *   4–5 → 1 success
 *   6   → 2 successes
 *
 * This is the single source of truth for the Golden Loop's "Roll & Count
 * Successes" step; the UI DicePool and the resolution engine both consume it.
 */

export type DieValue = 1 | 2 | 3 | 4 | 5 | 6;

/** Successes contributed by a single die face. */
export function scoreDie(value: number): 0 | 1 | 2 {
  if (value >= 6) return 2;
  if (value >= 4) return 1;
  return 0;
}

/** Total successes across a pool of rolled dice. */
export function scoreSuccesses(values: number[]): number {
  return values.reduce((sum, v) => sum + scoreDie(v), 0);
}

/** Roll a single d6. Inject `rng` for deterministic tests. */
export function rollDie(rng: () => number = Math.random): DieValue {
  return (Math.floor(rng() * 6) + 1) as DieValue;
}

/** Roll `count` d6. Negative/zero counts yield an empty pool. */
export function rollPool(count: number, rng: () => number = Math.random): DieValue[] {
  const n = Math.max(0, Math.floor(count));
  return Array.from({ length: n }, () => rollDie(rng));
}

/**
 * Outcome bands (Golden Loop, "Resolve Outcome"). `net` is successes minus
 * the difficulty/opposition threshold for the action.
 *   ≤ -3 catastrophic · -1/-2 failure · 0 success-with-cost ·
 *   +1/+2 success · ≥ +3 critical
 */
export type OutcomeBand =
  | "catastrophic"
  | "failure"
  | "cost"
  | "success"
  | "critical";

export interface Outcome {
  band: OutcomeBand;
  net: number;
  label: string;
}

const BAND_LABELS: Record<OutcomeBand, string> = {
  catastrophic: "Catastrophic",
  failure: "Failure",
  cost: "Success at a Cost",
  success: "Success",
  critical: "Critical Success",
};

/**
 * Resolve a net-success total to its outcome band. Outcome bands do NOT
 * mechanically raise Heat: Heat is a deliberate GM/story-and-character call
 * (visibility, violence, Resistance Bands), never auto-derived from a roll.
 */
export function outcomeBand(net: number): Outcome {
  let band: OutcomeBand;
  if (net <= -3) band = "catastrophic";
  else if (net < 0) band = "failure";
  else if (net === 0) band = "cost";
  else if (net < 3) band = "success";
  else band = "critical";

  return {
    band,
    net,
    label: BAND_LABELS[band],
  };
}
