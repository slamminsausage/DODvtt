/**
 * Debt Tokens and the Ledger (Core Rulebook, Chapters 2 and 11). Debt Tokens
 * are the shared Posse pool, earned by taking the harder path and spent (at most
 * one per roll) to improve an outcome or hide the action. Every spent token
 * moves to the Ledger, the GM pool that later pays out obligations. Both pools
 * cap at 5.
 */
export const DEBT_CAP = 5;
export const LEDGER_CAP = 5;

export interface SpendOption {
  id: string;
  label: string;
  effect: string;
}

/**
 * Spend a Debt Token after Net Successes are known (and after any reroll),
 * before consequences and Heat. One token = one effect.
 */
export const DEBT_SPENDS: SpendOption[] = [
  { id: "avert", label: "Avert catastrophe", effect: "Catastrophic Failure becomes a Failure." },
  { id: "opening", label: "Force an opening", effect: "Failure becomes Success with Cost." },
  { id: "pay-now", label: "Pay the cost now", effect: "Success with Cost becomes a clean Success." },
  { id: "decisive", label: "Make success decisive", effect: "Success becomes a Tier 1 Critical (+3 equivalent)." },
  { id: "hide", label: "Hide the action", effect: "Prevent this roll's Action Heat instead of changing the outcome." },
];

/**
 * Spend a Ledger Token: causal, announced, proportional. A Ledger token cannot
 * negate a success, change a die, invent an unrelated enemy, add non-causal
 * Heat, or inflict an unforeshadowed Wound.
 */
export const LEDGER_SPENDS: SpendOption[] = [
  { id: "pressure", label: "Advance a Pressure Track", effect: "Push a relevant Pressure Track up by 1." },
  { id: "obligation", label: "Activate an obligation", effect: "A creditor or obligation comes due now." },
  { id: "fallout", label: "Reveal delayed fallout", effect: "Surface evidence or fallout that was already in motion." },
  { id: "complication", label: "Introduce a complication", effect: "A related NPC complication enters the scene." },
  { id: "worst-moment", label: "Worst moment", effect: "An established consequence arrives at the worst possible time." },
];

export const DEBT_BY_ID = Object.fromEntries(DEBT_SPENDS.map((o) => [o.id, o])) as Record<string, SpendOption>;
export const LEDGER_BY_ID = Object.fromEntries(LEDGER_SPENDS.map((o) => [o.id, o])) as Record<string, SpendOption>;

/** Clamp a pool value into the shared 0..cap range. */
export function clampPool(value: number, cap: number): number {
  return Math.max(0, Math.min(cap, value));
}
