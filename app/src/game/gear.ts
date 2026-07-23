import type { Gear, GearCondition } from "@/content/schema/world";
import type { CharAbbr } from "./characteristics";

/**
 * Gear rules: turning catalog stat strings into live, mechanical values.
 *
 * Two jobs, both pure so they are easy to test:
 *  1. Live consumption counters, weapon ammunition (`ammo`/`ammoMax`) and
 *     multi-use supply charges (`usesRemaining`), parsed from the catalog's
 *     free-text `capacity`/`rating`/`uses` labels.
 *  2. Roll contribution, how much an item adds to an acting pool when it is
 *     actually used, respecting conditional bonuses (a tool's "+1d6 Repair")
 *     and the Worn condition penalty.
 */

/** Parse a leading integer out of a label ("Medium · 12" → 12, "3 days" → 3). */
export function parseLeadingInt(s?: string): number | null {
  if (!s) return null;
  const m = s.match(/(\d+)/);
  return m ? Number(m[1]) : null;
}

/**
 * A weapon's magazine/charge capacity. Prefer an explicit trailing number in
 * the rating ("Medium · 12" → 12), then any leading number ("100-belt" → 100).
 * Non-numeric capacities (Mounted, Melee) return null: no ammo track.
 */
export function weaponCapacity(g: Gear): number | null {
  if ((g.category ?? "gear") !== "weapon") return null;
  const rating = g.rating ?? "";
  const tail = rating.includes("·") ? rating.split("·").pop()?.trim() : rating;
  const fromTail = parseLeadingInt(tail);
  if (fromTail != null) return fromTail;
  return parseLeadingInt(rating);
}

/** Charges for a multi-use supply ("3 days" → 3, "Refillable" → null). */
export function usesCount(g: Gear): number | null {
  if ((g.category ?? "gear") === "weapon") return null;
  return parseLeadingInt(g.uses);
}

/** Does this instance track ammunition? */
export function tracksAmmo(g: Gear): boolean {
  return g.ammoMax != null && g.ammoMax > 0;
}

/** Does this instance track finite supply charges? */
export function tracksUses(g: Gear): boolean {
  return g.usesRemaining != null;
}

/** Does this instance track armor durability? */
export function tracksArmorDur(g: Gear): boolean {
  return (g.category ?? "gear") === "armor" && g.armorDurMax != null && g.armorDurMax > 0;
}

/**
 * Stamp live counters onto a gear instance. Idempotent: existing counters are
 * preserved, so this is safe to run on load to backfill older records.
 */
export function withGearCounters(g: Gear): Gear {
  const next: Gear = { ...g };
  if (next.ammoMax == null) {
    const cap = weaponCapacity(next);
    if (cap != null && cap > 0) {
      next.ammoMax = cap;
      next.ammo = cap;
    }
  } else if (next.ammo == null) {
    next.ammo = next.ammoMax;
  }
  if (next.usesRemaining == null) {
    const uses = usesCount(next);
    if (uses != null && uses > 0) next.usesRemaining = uses;
  }
  if (next.armorDurMax != null && next.armorDur == null) {
    next.armorDur = next.armorDurMax;
  }
  return next;
}

/** The four gear condition states, best to worst. */
export const CONDITION_LADDER: GearCondition[] = ["Functional", "Worn", "Damaged", "Broken"];

/** Drop a condition one step down the ladder (Broken stays Broken). */
export function dropCondition(condition?: GearCondition): GearCondition {
  const i = CONDITION_LADDER.indexOf(condition ?? "Functional");
  return CONDITION_LADDER[Math.min(CONDITION_LADDER.length - 1, i + 1)];
}

/**
 * Absorb one reduced hit with armor. Spends 1 Durability; when it reaches 0 the
 * armor drops one condition state and Durability refills (Core Rulebook, Ch.8).
 * Returns the item unchanged when it tracks no durability or is already Broken.
 */
export function absorbHit(g: Gear): Gear {
  if (!tracksArmorDur(g) || !isUsable(g.condition)) return g;
  const spent = (g.armorDur ?? g.armorDurMax ?? 0) - 1;
  if (spent > 0) return { ...g, armorDur: spent };
  const condition = dropCondition(g.condition);
  return { ...g, condition, armorDur: g.armorDurMax };
}

/** Fire once: spend a round. Returns the item unchanged when empty/untracked. */
export function fireWeapon(g: Gear): Gear {
  if (!tracksAmmo(g) || (g.ammo ?? 0) <= 0) return g;
  return { ...g, ammo: (g.ammo ?? 0) - 1 };
}

/** Spend `n` rounds at once (burst/suppression). Never goes below 0. */
export function spendAmmo(g: Gear, n: number): Gear {
  if (!tracksAmmo(g) || n <= 0) return g;
  return { ...g, ammo: Math.max(0, (g.ammo ?? 0) - n) };
}

/** A way to attack with a weapon: its ammunition cost and bonus dice. */
export interface FireMode {
  name: string;      // "Strike" | "Fire" | "Burst" | "Suppressive"
  ammoCost: number;  // rounds spent
  bonusDice: number; // extra dice this mode grants
  /** Suppressive fire: opposed by targets' highest WIL, deals no damage. */
  suppressive?: boolean;
}

/** Is this a melee weapon (no ammunition track)? */
export function isMelee(g: Gear): boolean {
  return (g.rating ?? "").trim().toLowerCase() === "melee" || (g.category === "weapon" && !tracksAmmo(g));
}

/**
 * Attack modes for a weapon. Melee weapons Strike for no ammo. Ranged weapons
 * Fire for 1 round; a Burst-trait weapon adds a Burst mode that spends 2 rounds
 * for +1d6, and a Suppressive-trait weapon adds a Suppressive mode that spends 2
 * rounds, rolls Firearms against the targets' highest WIL, and deals no damage
 * (Core Rulebook, Chapter 8). Detected from the item's trait text.
 */
export function weaponFireModes(g: Gear): FireMode[] {
  if (g.category !== "weapon") return [];
  if (isMelee(g)) return [{ name: "Strike", ammoCost: 0, bonusDice: 0 }];
  const modes: FireMode[] = [{ name: "Fire", ammoCost: 1, bonusDice: 0 }];
  const traits = `${g.bonus ?? ""} ${g.description ?? ""}`;
  if (/\bBurst\b/i.test(traits) && (g.ammoMax ?? 0) >= 2) {
    modes.push({ name: "Burst", ammoCost: 2, bonusDice: 1 });
  }
  if (/\bSuppressive\b/i.test(traits) && (g.ammoMax ?? 0) >= 2) {
    modes.push({ name: "Suppressive", ammoCost: 2, bonusDice: 0, suppressive: true });
  }
  return modes;
}

/** Whether a mode can be used right now (usable condition + enough ammo). */
export function canFire(g: Gear, mode: FireMode): boolean {
  if (!isUsable(g.condition)) return false;
  if (mode.ammoCost === 0) return true;
  return (g.ammo ?? 0) >= mode.ammoCost;
}

/** The Characteristic + Skill a weapon attacks with (melee = STR/Melee). */
export function weaponAttack(g: Gear): { char: CharAbbr; skill: string } {
  return isMelee(g) ? { char: "STR", skill: "Melee" } : { char: "AGI", skill: "Firearms" };
}

/** Reload to full capacity. */
export function reloadWeapon(g: Gear): Gear {
  if (!tracksAmmo(g)) return g;
  return { ...g, ammo: g.ammoMax };
}

/** Spend one supply charge. Returns the item unchanged when empty/untracked. */
export function spendUse(g: Gear): Gear {
  if (!tracksUses(g) || (g.usesRemaining ?? 0) <= 0) return g;
  return { ...g, usesRemaining: (g.usesRemaining ?? 0) - 1 };
}

/** Worn gear is -1d6 when actively used; Damaged/Broken cannot be used at all. */
export function conditionDicePenalty(condition?: GearCondition): number {
  return condition === "Worn" ? 1 : 0;
}
export function isUsable(condition?: GearCondition): boolean {
  return condition !== "Damaged" && condition !== "Broken";
}

/**
 * Parse a bonus string into its dice value and any Skill conditions.
 * "+1d6" → { dice: 1, conditions: [] } (unconditional)
 * "+1d6 Repair / Engineering" → { dice: 1, conditions: ["Repair", "Engineering"] }
 * "+1d6 vs system failure" → { dice: 1, conditions: [] } (no known skill named)
 * "Required" / "Narrative" / "+0" → { dice: 0, conditions: [] }
 */
export function parseBonus(bonus: string | undefined, knownSkills: string[]): { dice: number; conditions: string[] } {
  if (!bonus) return { dice: 0, conditions: [] };
  const m = bonus.match(/\+(\d+)d6/i);
  const dice = m ? Number(m[1]) : 0;
  const rest = m ? bonus.slice((m.index ?? 0) + m[0].length) : bonus;
  const skillSet = new Set(knownSkills.map((s) => s.toLowerCase()));
  const conditions: string[] = [];
  for (const word of rest.split(/[^A-Za-z/]+/)) {
    const w = word.trim();
    if (w && skillSet.has(w.toLowerCase())) conditions.push(knownSkills.find((s) => s.toLowerCase() === w.toLowerCase())!);
  }
  return { dice, conditions };
}

export interface RollContribution {
  /** Net dice added to the acting pool (bonus minus any Worn penalty, min 0). */
  dice: number;
  /** True when the item names a Skill that must match to apply. */
  conditional: boolean;
  /** Skills the bonus is gated on (empty when unconditional). */
  conditions: string[];
  /** Whether the bonus applies given the selected Skill and condition. */
  applies: boolean;
  /** True when Damaged/Broken makes the item unusable. */
  unusable: boolean;
}

/**
 * How much this item contributes to an acting pool for the given approach Skill.
 * Weapons and tools alike: a bare "+Nd6" applies to any use; a Skill-qualified
 * bonus applies only when that Skill drives the roll. Worn shaves a die.
 */
export function rollContribution(g: Gear, selectedSkill: string | undefined, knownSkills: string[]): RollContribution {
  const { dice, conditions } = parseBonus(g.bonus, knownSkills);
  const conditional = conditions.length > 0;
  const unusable = !isUsable(g.condition);
  const skillOk = !conditional || (selectedSkill != null && conditions.includes(selectedSkill));
  const applies = dice > 0 && skillOk && !unusable;
  const net = applies ? Math.max(0, dice - conditionDicePenalty(g.condition)) : 0;
  return { dice: net, conditional, conditions, applies, unusable };
}
