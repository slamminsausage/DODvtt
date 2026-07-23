import { rollDie } from "./dice";

/**
 * Travelling the Dry (Core Rulebook, Chapter 10). Routes are measured in
 * Standard Spans, converted to Travel Legs by route type. Each leg rolls Route
 * Risk; on a challenge, the D66 generator names a situation. A leg spends one
 * vehicle Range and one mount supply; each travel day spends one provision.
 */
export type RouteType = "Maintained" | "Caravan" | "Abandoned" | "Open Wilds" | "Anomalous";

export interface RouteDef {
  type: RouteType;
  /** Legs produced per Standard Span (Abandoned rounds up). */
  perSpan: number;
  /** A challenge occurs on a 1d6 roll of this value or lower (6 = always). */
  riskMax: number;
  note: string;
}

export const ROUTE_TYPES: RouteDef[] = [
  { type: "Maintained", perSpan: 1, riskMax: 1, note: "Direct, serviced, continuously legible." },
  { type: "Caravan", perSpan: 1, riskMax: 2, note: "Established by use; stops and witnesses exist, support is unreliable." },
  { type: "Abandoned", perSpan: 1.5, riskMax: 3, note: "Broken infrastructure and detours split the route into shorter intervals." },
  { type: "Open Wilds", perSpan: 2, riskMax: 4, note: "No intended stops; the Posse makes its own route and camps." },
  { type: "Anomalous", perSpan: 2, riskMax: 6, note: "Wilds pace; a challenge occurs every leg." },
];

export const ROUTE_BY_TYPE: Record<RouteType, RouteDef> = Object.fromEntries(ROUTE_TYPES.map((r) => [r.type, r])) as Record<RouteType, RouteDef>;

/** Convert Standard Spans into Travel Legs for a route type. */
export function spansToLegs(spans: number, type: RouteType): number {
  const s = Math.max(0, Math.floor(spans));
  return Math.ceil(s * ROUTE_BY_TYPE[type].perSpan);
}

/** Roll Route Risk for one leg. Returns whether a challenge occurs and the die. */
export function rollRouteRisk(type: RouteType, rng: () => number = Math.random): { roll: number; challenge: boolean } {
  const roll = rollDie(rng);
  return { roll, challenge: roll <= ROUTE_BY_TYPE[type].riskMax };
}

export type ChallengeFamily = "Environment" | "Navigation" | "Infrastructure" | "People" | "Resource" | "Discovery";

export interface Challenge { roll: string; family: ChallengeFamily; prompt: string }

/** The D66 General Challenge Generator (first die = family, second = prompt). */
export const D66_CHALLENGES: Challenge[] = [
  { roll: "11", family: "Environment", prompt: "A weather front arrives earlier, faster, or stronger than expected." },
  { roll: "12", family: "Environment", prompt: "Temperature, air pressure, or atmospheric stability changes sharply." },
  { roll: "13", family: "Environment", prompt: "Dust, ash, salt, static, or glare degrades sight, signals, and instruments." },
  { roll: "14", family: "Environment", prompt: "The ground shifts, collapses, floods, fractures, or becomes unsafe for the load." },
  { roll: "15", family: "Environment", prompt: "Exposure threatens gear, cargo, mounts, or an already injured traveler." },
  { roll: "16", family: "Environment", prompt: "Roll the current region table and turn the result into an environmental hazard." },
  { roll: "21", family: "Navigation", prompt: "A route marker is missing, altered, duplicated, or deliberately false." },
  { roll: "22", family: "Navigation", prompt: "The route divides between a slower safe line and a faster dangerous line." },
  { roll: "23", family: "Navigation", prompt: "Map, telemetry, and physical terrain disagree about the Posse's position." },
  { roll: "24", family: "Navigation", prompt: "An obstruction forces a detour that adds one leg unless overcome." },
  { roll: "25", family: "Navigation", prompt: "Tracks or signals suggest pursuit, bait, or an unlisted alternate route." },
  { roll: "26", family: "Navigation", prompt: "Roll the current region table and use it to distort or complicate navigation." },
  { roll: "31", family: "Infrastructure", prompt: "A service point, shelter, well, charger, or station is dry, dead, locked, or occupied." },
  { roll: "32", family: "Infrastructure", prompt: "A bridge, pylon, rail, roadway, lift, or crossing has partially failed." },
  { roll: "33", family: "Infrastructure", prompt: "An automated system, toll, gate, or route authority refuses passage or demands proof." },
  { roll: "34", family: "Infrastructure", prompt: "A failing system can be repaired, bypassed, stripped, or abandoned before it worsens." },
  { roll: "35", family: "Infrastructure", prompt: "Useful infrastructure or salvage is present, but reaching or operating it is hazardous." },
  { roll: "36", family: "Infrastructure", prompt: "Roll the current region table and express the result through local infrastructure." },
  { roll: "41", family: "People", prompt: "Stranded travelers need help, trade, transport, medical care, or silence." },
  { roll: "42", family: "People", prompt: "A patrol, inspection team, toll crew, or route watch wants identification or compliance." },
  { roll: "43", family: "People", prompt: "A rival caravan, claimant, or work crew competes for passage, shelter, salvage, or water." },
  { roll: "44", family: "People", prompt: "Refugees, pilgrims, workers, or families are moving through the route under pressure." },
  { roll: "45", family: "People", prompt: "Raiders, armed scouts, handled predators, or hostile claimants test the Posse." },
  { roll: "46", family: "People", prompt: "Roll the current region table and use it to define local customs, fears, or motives." },
  { roll: "51", family: "Resource", prompt: "Fuel, water, feed, medicine, or another essential reserve is leaking, spoiled, or short." },
  { roll: "52", family: "Resource", prompt: "Cargo shifts, overload becomes dangerous, or a burden must be redistributed or abandoned." },
  { roll: "53", family: "Resource", prompt: "A vehicle, mount, or traveler develops a repair, treatment, or rest need before the next stop." },
  { roll: "54", family: "Resource", prompt: "A cache or abandoned supply is available but claimed, unstable, or difficult to recover." },
  { roll: "55", family: "Resource", prompt: "A resupply or service appears at a cost in currency, time, labor, information, or obligation." },
  { roll: "56", family: "Resource", prompt: "Roll the current region table and make its result the source of a scarce resource." },
  { roll: "61", family: "Discovery", prompt: "An abandoned camp, wreck, or work site preserves evidence of an unresolved event." },
  { roll: "62", family: "Discovery", prompt: "A hidden route, shortcut, protected camp, or unusual crossing becomes visible." },
  { roll: "63", family: "Discovery", prompt: "A sealed machine, facility, structure, or buried installation can be approached or ignored." },
  { roll: "64", family: "Discovery", prompt: "Signs indicate an unlisted settlement, mobile camp, recent occupation, or concealed traffic." },
  { roll: "65", family: "Discovery", prompt: "Roll the current region table and treat the result as a discovery rather than a hazard." },
  { roll: "66", family: "Discovery", prompt: "Roll on Hidden and Disputed Places, or reveal a major unknown anomaly or location." },
];

/** Roll the D66 generator (two dice in order). */
export function rollChallenge(rng: () => number = Math.random): Challenge {
  const a = rollDie(rng);
  const b = rollDie(rng);
  const key = `${a}${b}`;
  return D66_CHALLENGES.find((c) => c.roll === key) ?? D66_CHALLENGES[0];
}
