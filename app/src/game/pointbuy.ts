/**
 * Dead Orbit Decay — character creation point-buy.
 *
 * 72 points total across the six Characteristics. Each stat ranges 6–24, with
 * a creation cap of 18. Baseline 12 = 2d6. Derived stats follow the V2 rules.
 */

import {
  CHAR_ABBRS,
  type CharAbbr,
  type Characteristics,
  diceFor,
} from "./characteristics";

export const POINT_BUY_TOTAL = 72;
export const STAT_MIN = 6;
export const STAT_CREATION_CAP = 18;
export const STAT_ABSOLUTE_MAX = 24;

/** Sum of all six Characteristic values. */
export function pointsSpent(stats: Characteristics): number {
  return CHAR_ABBRS.reduce((sum, abbr) => sum + stats[abbr], 0);
}

/** Remaining points against the 72-point budget (can be negative if overspent). */
export function pointsRemaining(stats: Characteristics): number {
  return POINT_BUY_TOTAL - pointsSpent(stats);
}

export interface PointBuyValidation {
  valid: boolean;
  remaining: number;
  errors: string[];
}

/** Validate a spread against the creation rules. */
export function validatePointBuy(stats: Characteristics): PointBuyValidation {
  const errors: string[] = [];
  const remaining = pointsRemaining(stats);

  for (const abbr of CHAR_ABBRS) {
    const v = stats[abbr];
    if (v < STAT_MIN) errors.push(`${abbr} is below the minimum of ${STAT_MIN}.`);
    if (v > STAT_CREATION_CAP)
      errors.push(`${abbr} exceeds the creation cap of ${STAT_CREATION_CAP}.`);
  }
  if (remaining < 0) errors.push(`Overspent by ${-remaining} points.`);
  if (remaining > 0) errors.push(`${remaining} points unspent.`);

  return { valid: errors.length === 0, remaining, errors };
}

/** Whether a single stat can legally be raised at creation. */
export function canRaise(stats: Characteristics, abbr: CharAbbr): boolean {
  return stats[abbr] < STAT_CREATION_CAP && pointsRemaining(stats) > 0;
}

/** Whether a single stat can legally be lowered at creation. */
export function canLower(stats: Characteristics, abbr: CharAbbr): boolean {
  return stats[abbr] > STAT_MIN;
}

/**
 * Derived combat capacity (Hits) = floor((STR + WIL) / 3).
 * Damage meeting/exceeding current Hits inflicts a Wound.
 */
export function hitsCapacity(stats: Characteristics): number {
  return Math.floor((stats.STR + stats.WIL) / 3);
}

/** Grid movement = 6 squares, +2 per full 6 points of AGI over 12. */
export function movementSquares(stats: Characteristics): number {
  const over = Math.max(0, stats.AGI - 12);
  return 6 + 2 * Math.floor(over / 6);
}

/** Total dice across all six stats — a quick "power" read for the builder. */
export function totalDice(stats: Characteristics): number {
  return CHAR_ABBRS.reduce((sum, abbr) => sum + diceFor(stats[abbr]), 0);
}
