import type { CharAbbr } from "./characteristics";
import type { Gear } from "@/content/schema/world";

/**
 * Active effects: temporary roll buffs primed by using an item.
 *
 * Using a stimulant "primes" a bonus (e.g. +1d6 to WIL-based rolls). The bonus
 * then applies to the next matching roll and, if it is a single-use stimulant,
 * clears itself once spent. Scene-long effects persist until the scene ends or
 * the player clears them. Everything is derived from the item's own bonus text
 * so it stays universal across the catalog.
 */
export interface ActiveEffect {
  id: string;
  source: string;         // item name
  bonus: number;          // dice added to a matching roll
  chars: CharAbbr[];      // governing Characteristics it applies to
  consumeOnUse: boolean;  // true = clears after one matching roll; false = until cleared (scene)
  label: string;          // e.g. "+1d6 WIL" or "+1d6 STR/AGI (scene)"
}

const CHAR_TOKENS: CharAbbr[] = ["INT", "WIL", "STR", "AGI", "CHA", "TEC"];

function effectId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `e_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Derive a primed effect from a consumable's bonus text, or null when the item
 * is not a roll buff. Recognizes explicit Characteristics (WIL, INT, ...) plus
 * "physical" (STR+AGI) and "mental" (INT+WIL); "scene" makes it persist,
 * otherwise it is spent by the next matching roll.
 */
export function effectFromConsumable(g: Gear): ActiveEffect | null {
  if ((g.subtype ?? "") !== "Consumable") return null;
  const text = g.bonus ?? "";
  const m = text.match(/\+(\d+)d6/i);
  if (!m || !/roll/i.test(text)) return null; // must be a dice bonus to rolls
  const dice = Number(m[1]);
  let chars: CharAbbr[] = [];
  for (const c of CHAR_TOKENS) if (new RegExp(`\\b${c}\\b`, "i").test(text)) chars.push(c);
  if (/physical/i.test(text)) chars = dedupe([...chars, "STR", "AGI"]);
  if (/mental/i.test(text)) chars = dedupe([...chars, "INT", "WIL"]);
  if (chars.length === 0) return null;
  const consumeOnUse = !/scene/i.test(text);
  const label = `+${dice}d6 ${chars.join("/")}${consumeOnUse ? "" : " (scene)"}`;
  return { id: effectId(), source: g.name, bonus: dice, chars, consumeOnUse, label };
}

function dedupe(a: CharAbbr[]): CharAbbr[] {
  return Array.from(new Set(a));
}

/**
 * Total bonus dice the active effects contribute to a roll governed by `abbr`,
 * and the ids of any single-use effects that this roll spends.
 */
export function rollEffectBonus(effects: ActiveEffect[] | undefined, abbr: CharAbbr): { bonus: number; consumeIds: string[] } {
  let bonus = 0;
  const consumeIds: string[] = [];
  for (const e of effects ?? []) {
    if (e.chars.includes(abbr)) {
      bonus += e.bonus;
      if (e.consumeOnUse) consumeIds.push(e.id);
    }
  }
  return { bonus, consumeIds };
}
