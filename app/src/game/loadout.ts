/**
 * Signature Loadout slot activation (Core Rulebook, Chapter 4/5).
 *
 * Perk slots unlock by Bubble band on the character's current Primary and
 * Secondary Role tracks; Mutations unlock on ANY Role track that reaches the
 * Vector (20) and Symbol (30) thresholds.
 */
export interface TierGate { tier: string; requires: number }

/** Primary line: Established at 10, Vector at 20, Symbol at 30. */
export const PRIMARY_TIERS: TierGate[] = [
  { tier: "Established", requires: 10 },
  { tier: "Vector", requires: 20 },
  { tier: "Symbol", requires: 30 },
];

/** Secondary line: Emergent at 5, Established at 15, Vector at 25. */
export const SECONDARY_TIERS: TierGate[] = [
  { tier: "Emergent", requires: 5 },
  { tier: "Established", requires: 15 },
  { tier: "Vector", requires: 25 },
];

/** Mutations (any role): Minor at 20 (Vector), Major at 30 (Symbol). */
export const MUTATION_TIERS: TierGate[] = [
  { tier: "Minor", requires: 20 },
  { tier: "Major", requires: 30 },
];

export function unlockedPrimaryTiers(bubbles: number): TierGate[] {
  return PRIMARY_TIERS.filter((t) => bubbles >= t.requires);
}
export function unlockedSecondaryTiers(bubbles: number): TierGate[] {
  return SECONDARY_TIERS.filter((t) => bubbles >= t.requires);
}
export function unlockedMutationTiers(bubbles: number): TierGate[] {
  return MUTATION_TIERS.filter((t) => bubbles >= t.requires);
}

/** Every role that has earned at least one Mutation, with its unlocked tiers. */
export function mutationRoles(bubblesByRole: Record<string, number>): { role: string; tiers: TierGate[] }[] {
  return Object.entries(bubblesByRole)
    .map(([role, n]) => ({ role, tiers: unlockedMutationTiers(n) }))
    .filter((r) => r.tiers.length > 0);
}
