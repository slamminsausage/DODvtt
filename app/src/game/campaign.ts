/**
 * Settlements, Factions and Campaign State (Core Rulebook, Chapter 19). The GM
 * tracks the map only where it makes the next decision legible: a settlement is
 * a purpose, a scale, ~3 essential systems and an immediate need; a faction is a
 * goal, a scale, a method, a limit and a likely next move. Relationships and
 * influence are recorded as specific standing, never one global score.
 */
export interface ScaleDef<T extends string> { id: T; label: string; reach: string }

export type SettlementScale = "outpost" | "hamlet" | "town" | "city" | "hub";
export const SETTLEMENT_SCALES: ScaleDef<SettlementScale>[] = [
  { id: "outpost", label: "Outpost", reach: "One task or route function; a serious failure may end it." },
  { id: "hamlet", label: "Hamlet", reach: "Small community, few specialists, little redundancy." },
  { id: "town", label: "Town", reach: "Several services and factions; absorbs local loss, not a regional break." },
  { id: "city", label: "City", reach: "Multiple districts, institutions, and competing power centers." },
  { id: "hub", label: "Regional Hub", reach: "Its condition changes routes, production, and survival beyond itself (Kestrel-scale)." },
];

/** Essential systems become Pressure Tracks, rewards, and vulnerabilities. Pick ~3. */
export const ESSENTIAL_SYSTEMS = [
  "Water", "Food production", "Power", "Shelter & atmosphere", "Medicine",
  "Transport", "Communication", "Security", "Waste & reclamation", "Trade access",
] as const;
export type EssentialSystem = (typeof ESSENTIAL_SYSTEMS)[number];

export type FactionScale = "local" | "regional" | "planetary" | "reach";
export const FACTION_SCALES: ScaleDef<FactionScale>[] = [
  { id: "local", label: "Local", reach: "One district, settlement, crew, or route stop." },
  { id: "regional", label: "Regional", reach: "Several settlements, routes, or markets in one region." },
  { id: "planetary", label: "Planetary", reach: "Influence across The Dry; still needs routes, agents, and time." },
  { id: "reach", label: "Reach-wide", reach: "Across worlds and major institutions, but never perfect knowledge." },
];

export type FactionRelationship = "allied" | "cooperative" | "transactional" | "suspicious" | "hostile" | "conflict";
export interface RelationshipDef { id: FactionRelationship; label: string; tone: string }
/** Ordered warmest to coldest; use a faction's next move as a forecast, not an automatic turn. */
export const FACTION_RELATIONSHIPS: RelationshipDef[] = [
  { id: "allied", label: "Allied", tone: "ok" },
  { id: "cooperative", label: "Cooperative", tone: "engine" },
  { id: "transactional", label: "Transactional", tone: "neutral" },
  { id: "suspicious", label: "Suspicious", tone: "warn" },
  { id: "hostile", label: "Hostile", tone: "danger" },
  { id: "conflict", label: "Open Conflict", tone: "dead" },
];

export interface SettlementProfile {
  id: string;
  name: string;
  region: string;
  scale: SettlementScale;
  purpose: string;
  systems: string[];
  doctrine: string;
  need: string;
  withoutIntervention: string;
  notes: string;
}

export interface FactionProfile {
  id: string;
  name: string;
  scale: FactionScale;
  goal: string;
  objective: string;
  resources: string;
  methods: string;
  limit: string;
  relationship: FactionRelationship;
  nextMove: string;
  /** What the faction says it wants, and is willing to be quoted on. */
  publicFace: string;
  /** What it is actually pursuing. GM-only; never surfaced to players. */
  hiddenAgenda: string;
  notes: string;
}

export const SETTLEMENT_SCALE_BY_ID = Object.fromEntries(SETTLEMENT_SCALES.map((s) => [s.id, s])) as Record<SettlementScale, ScaleDef<SettlementScale>>;
export const FACTION_SCALE_BY_ID = Object.fromEntries(FACTION_SCALES.map((s) => [s.id, s])) as Record<FactionScale, ScaleDef<FactionScale>>;
export const RELATIONSHIP_BY_ID = Object.fromEntries(FACTION_RELATIONSHIPS.map((r) => [r.id, r])) as Record<FactionRelationship, RelationshipDef>;

/** Tag variant for a relationship, defaulting to neutral when unknown. */
export function relationshipTone(id: FactionRelationship): string {
  return RELATIONSHIP_BY_ID[id]?.tone ?? "neutral";
}

/** A blank settlement record, ready to edit. */
export function newSettlement(id: string, seed: Partial<SettlementProfile> = {}): SettlementProfile {
  return {
    id, name: "New Settlement", region: "cif", scale: "hamlet", purpose: "",
    systems: [], doctrine: "", need: "", withoutIntervention: "", notes: "", ...seed,
  };
}

/** A blank faction record, ready to edit. */
export function newFaction(id: string, seed: Partial<FactionProfile> = {}): FactionProfile {
  return {
    id, name: "New Faction", scale: "local", goal: "", objective: "", resources: "",
    methods: "", limit: "", relationship: "transactional", nextMove: "",
    publicFace: "", hiddenAgenda: "", notes: "", ...seed,
  };
}
