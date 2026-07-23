import type { GearCondition } from "@/content/schema/world";
import { dropCondition, isUsable } from "./gear";

/**
 * Combat resolution (Core Rulebook, Chapter 10). Turns an attack's Net
 * Successes into an outcome band and Grit damage, runs that damage through
 * armor (reduce, minimum 1 through armor, spending Durability), then through the
 * Grit/Wound ladder, and reports whether a Shock Check is owed. Pure and tested;
 * the encounter tracker wires it to combatant state.
 */

/** Reactions reset to 1 each turn; Guard (+1) and Full Defense (+2) can reach 4. */
export const MAX_REACTIONS = 4;
export const BASE_REACTIONS = 1;

export type CombatBand = "Catastrophic" | "Failure" | "Success with Cost" | "Success" | "Critical";

export interface CombatOutcome {
  band: CombatBand;
  /** Grit damage before armor. */
  damage: number;
  /** The attacker takes a failure consequence (0 and Catastrophic). */
  attackerConsequence: boolean;
  /** On Catastrophic, a defender who spent a Reaction counters for this margin. */
  counterMargin: number;
}

/**
 * Critical damage: every Net Success counts as 1, and each success from the 3rd
 * onward adds its tier (3rd-5th +1, 6th-8th +2, 9th-11th +3, ...). So +3 -> 4,
 * +6 -> 11, +9 -> 21.
 */
export function criticalDamage(net: number): number {
  let total = 0;
  for (let i = 1; i <= net; i++) {
    total += 1 + (i >= 3 ? Math.floor((i - 3) / 3) + 1 : 0);
  }
  return total;
}

/** Map Net Successes to the combat outcome band and its Grit damage. */
export function combatOutcome(net: number): CombatOutcome {
  if (net <= -3) return { band: "Catastrophic", damage: 0, attackerConsequence: true, counterMargin: -net };
  if (net < 0) return { band: "Failure", damage: 0, attackerConsequence: false, counterMargin: 0 };
  if (net === 0) return { band: "Success with Cost", damage: 1, attackerConsequence: true, counterMargin: 0 };
  if (net < 3) return { band: "Success", damage: net, attackerConsequence: false, counterMargin: 0 };
  return { band: "Critical", damage: criticalDamage(net), attackerConsequence: false, counterMargin: 0 };
}

/** A combatant's worn armor as tracked in an encounter. */
export interface ArmorState {
  /** Grit damage removed per hit. */
  reduce: number;
  dur: number;
  durMax: number;
  condition: GearCondition;
}

export interface ArmorResult {
  /** Damage that gets through (minimum 1 when armor absorbs any). */
  damage: number;
  absorbed: number;
  armor: ArmorState;
}

/**
 * Run raw Grit damage through armor: reduce it (minimum 1 gets through ordinary
 * armor), and when the armor actually absorbs, spend 1 Durability; at 0 it drops
 * a condition state and Durability refills. Broken/Damaged armor does nothing.
 */
export function applyArmor(rawDamage: number, armor?: ArmorState): ArmorResult {
  if (!armor || armor.reduce <= 0 || rawDamage <= 0 || !isUsable(armor.condition)) {
    return { damage: Math.max(0, rawDamage), absorbed: 0, armor: armor ?? { reduce: 0, dur: 0, durMax: 0, condition: "Functional" } };
  }
  const reduced = Math.max(1, rawDamage - armor.reduce);
  const absorbed = rawDamage - reduced;
  if (absorbed <= 0) return { damage: reduced, absorbed: 0, armor };
  const spent = armor.dur - 1;
  const nextArmor = spent > 0
    ? { ...armor, dur: spent }
    : { ...armor, condition: dropCondition(armor.condition), dur: armor.durMax };
  return { damage: reduced, absorbed, armor: nextArmor };
}

/** Max Grit after N Wounds: each Wound drops the ceiling 25% of the unwounded max. */
export function gritCeiling(baseMax: number, wounds: number): number {
  return Math.max(1, Math.floor(baseMax * (1 - 0.25 * wounds)));
}

export interface ExchangeInput {
  net: number;
  grit: number;
  baseMax: number;
  wounds: number;
  /** Wounds that remove this combatant (1/2/3 by tier). */
  removeAt: number;
  armor?: ArmorState;
}

export interface ExchangeResult {
  band: CombatBand;
  rawDamage: number;
  damage: number;
  absorbed: number;
  armor?: ArmorState;
  grit: number;
  wounds: number;
  wounded: boolean;
  removed: boolean;
  /** When a Wound lands, the Net Successes a Shock Check must meet or beat. */
  shockNet: number | null;
  counterMargin: number;
  attackerConsequence: boolean;
}

/**
 * Resolve a full attack against a defender: outcome band -> armor -> Grit/Wound
 * ladder. When incoming damage meets or exceeds current Grit, a Wound lands, the
 * Grit ceiling drops and refills, and a Shock Check is owed against the attack's
 * Net Successes.
 */
export function resolveExchange(input: ExchangeInput): ExchangeResult {
  const outcome = combatOutcome(input.net);
  const armored = applyArmor(outcome.damage, input.armor);
  const damage = armored.damage;
  const base = {
    band: outcome.band,
    rawDamage: outcome.damage,
    damage,
    absorbed: armored.absorbed,
    armor: input.armor ? armored.armor : undefined,
    counterMargin: outcome.counterMargin,
    attackerConsequence: outcome.attackerConsequence,
  };

  if (damage <= 0) {
    return { ...base, grit: input.grit, wounds: input.wounds, wounded: false, removed: input.wounds >= input.removeAt, shockNet: null };
  }
  if (damage >= input.grit) {
    const wounds = input.wounds + 1;
    return { ...base, grit: gritCeiling(input.baseMax, wounds), wounds, wounded: true, removed: wounds >= input.removeAt, shockNet: input.net };
  }
  return { ...base, grit: input.grit - damage, wounds: input.wounds, wounded: false, removed: false, shockNet: null };
}

/** Add a Reaction from Guard (+1) or Full Defense (+2), capped at the maximum. */
export function gainReactions(current: number, amount: number): number {
  return Math.min(MAX_REACTIONS, current + amount);
}

/** Spend one Reaction to oppose an action; never below zero. */
export function spendReaction(current: number): number {
  return Math.max(0, current - 1);
}
