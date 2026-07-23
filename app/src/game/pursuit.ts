/**
 * Pursuit (Core Rulebook, Chapter 9). Distance is tracked in range bands; the
 * acting driver declares an intent and spends a Major Action, both sides roll
 * Drive, and the margin decides the shift: 1-2 achieves the intent (one band),
 * 3+ shifts two bands or lands a stunt. Beyond Extreme, an escaping vehicle
 * breaks contact.
 */
export const PURSUIT_BANDS = ["Close", "Near", "Medium", "Long", "Extreme", "Broken Contact"] as const;
export const CLOSE = 0;
export const BROKEN = PURSUIT_BANDS.length - 1; // 5

export type PursuitIntent = "Close the Gap" | "Escape" | "Hold Range" | "Maneuver";
export const PURSUIT_INTENTS: PursuitIntent[] = ["Close the Gap", "Escape", "Hold Range", "Maneuver"];

export interface PursuitResult {
  /** New band index (0 Close … 5 Broken Contact). */
  band: number;
  /** Signed change in band from the previous value. */
  shift: number;
  /** True when a Maneuver (or a 3+ margin) yields a stunt/advantage. */
  stunt: boolean;
  /** True when an escape reached Broken Contact and the chase ends. */
  broke: boolean;
  /** True when the gap closed to Close range (ram / board / boarding available). */
  atClose: boolean;
  net: number;
  note: string;
}

const clamp = (n: number) => Math.max(CLOSE, Math.min(BROKEN, n));

/**
 * Resolve one pursuit exchange. `actingSux`/`opposingSux` are counted successes
 * from the two Drive pools; `band` is the current distance (0 Close … 5 Broken).
 */
export function resolvePursuit(band: number, intent: PursuitIntent, actingSux: number, opposingSux: number): PursuitResult {
  const net = actingSux - opposingSux;
  const magnitude = net >= 3 ? 2 : net >= 1 ? 1 : 0;
  let next = band;
  let stunt = false;
  let note: string;

  switch (intent) {
    case "Close the Gap":
      next = clamp(band - magnitude);
      note = magnitude === 0 ? "The gap holds; the quarry matched the move." : `Closed ${band - next} band(s).`;
      break;
    case "Escape":
      next = clamp(band + magnitude);
      note = magnitude === 0 ? "No ground gained; the pursuer stayed on you." : `Opened ${next - band} band(s).`;
      break;
    case "Hold Range":
      if (net >= 1) { note = "Range held."; }
      else { next = clamp(band + 1); note = "Lost the line; the gap drifts open by one band."; }
      break;
    case "Maneuver":
    default:
      stunt = net >= 1;
      note = stunt ? (net >= 3 ? "Decisive stunt: a strong position or hazard set up." : "Stunt landed: a small advantage gained.") : "The maneuver failed to gain an edge.";
      break;
  }

  const broke = next >= BROKEN;
  const atClose = next === CLOSE;
  if (broke) note = "Broken Contact, the escaping vehicle is away and the pursuit ends.";
  else if (atClose && intent === "Close the Gap") note += " At Close range: ram, sideswipe, or board.";

  return { band: next, shift: next - band, stunt, broke, atClose, net, note };
}
