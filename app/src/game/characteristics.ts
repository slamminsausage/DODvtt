/**
 * Dead Orbit Decay, the six Characteristics (the mechanical spine).
 *
 * Baseline 12 = 2d6; every +6 points = +1d6 (StatBlock: floor(value / 6)).
 * Each stat carries the meaning the Consensus Engine reads it as.
 */

export type CharAbbr = "INT" | "WIL" | "STR" | "AGI" | "CHA" | "TEC";

export interface Characteristic {
  abbr: CharAbbr;
  name: string;
  colorVar: string;
  /** How the Engine interprets this stat. */
  engineReading: string;
}

export const CHARACTERISTICS: readonly Characteristic[] = [
  { abbr: "INT", name: "Intellect", colorVar: "var(--char-int)", engineReading: "Forecasting ability" },
  { abbr: "WIL", name: "Willpower", colorVar: "var(--char-wil)", engineReading: "Compliance resistance" },
  { abbr: "STR", name: "Strength", colorVar: "var(--char-str)", engineReading: "Capacity for enforcement" },
  { abbr: "AGI", name: "Agility", colorVar: "var(--char-agi)", engineReading: "Survivability + tactical threat" },
  { abbr: "CHA", name: "Charisma", colorVar: "var(--char-cha)", engineReading: "Propagation potential" },
  { abbr: "TEC", name: "Technical", colorVar: "var(--char-tec)", engineReading: "Infrastructure leverage" },
] as const;

export const CHAR_ABBRS: readonly CharAbbr[] = CHARACTERISTICS.map((c) => c.abbr);

export const CHAR_NAMES: Record<CharAbbr, string> = Object.fromEntries(
  CHARACTERISTICS.map((c) => [c.abbr, c.name]),
) as Record<CharAbbr, string>;

export const CHAR_COLORS: Record<CharAbbr, string> = Object.fromEntries(
  CHARACTERISTICS.map((c) => [c.abbr, c.colorVar]),
) as Record<CharAbbr, string>;

/** Dice pool derived from a Characteristic value (every 6 points = 1d6). */
export function diceFor(value: number): number {
  return Math.floor(value / 6);
}

export type Characteristics = Record<CharAbbr, number>;

/** The body-driven Characteristics. Wounds bite these first. */
export const PHYSICAL_CHARS: ReadonlySet<CharAbbr> = new Set<CharAbbr>(["STR", "AGI"]);

/**
 * Dice a roll loses to Wounds, by the governing Characteristic.
 * Wound 1: −1d6 to physical (STR/AGI). Wound 2: −1d6 to everything (so physical
 * is −2d6, mental −1d6). Wound 3: out of action. Shared by the sheet and the
 * resolution roller so the two surfaces never drift.
 */
export function woundDicePenalty(wounds: number, abbr: CharAbbr): number {
  const w = Math.max(0, wounds);
  let penalty = 0;
  if (w >= 1 && PHYSICAL_CHARS.has(abbr)) penalty += 1;
  if (w >= 2) penalty += 1;
  return penalty;
}

/** A legal baseline spread (all 12 = 2d6 each). */
export function baselineCharacteristics(): Characteristics {
  return { INT: 12, WIL: 12, STR: 12, AGI: 12, CHA: 12, TEC: 12 };
}
