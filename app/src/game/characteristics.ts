/**
 * Dead Orbit Decay — the six Characteristics (the mechanical spine).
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

/** A legal baseline spread (all 12 = 2d6 each). */
export function baselineCharacteristics(): Characteristics {
  return { INT: 12, WIL: 12, STR: 12, AGI: 12, CHA: 12, TEC: 12 };
}
