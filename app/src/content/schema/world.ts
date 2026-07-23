import { z } from "zod";

/**
 * World/character content schemas, lineages, skills, gear, lore entries, and
 * locations. Seeded as typed TS now; the same shapes back the Supabase tables
 * later so content can migrate code → DB without drift.
 */

export const lineageSchema = z.object({
  id: z.string(),
  name: z.string(),
  nickname: z.string().optional(),
  origin: z.string().optional(),
  trait: z.string(),
  flaw: z.string(),
});
export type Lineage = z.infer<typeof lineageSchema>;

export const skillSchema = z.object({
  id: z.string(),
  name: z.string(),
  characteristic: z.enum(["INT", "WIL", "STR", "AGI", "CHA", "TEC"]),
  description: z.string().optional(),
  /** Conceptually adjacent skills, rollable at −1d6 when this one is unavailable. */
  adjacent: z.array(z.string()).default([]),
});
export type Skill = z.infer<typeof skillSchema>;

export const gearConditionSchema = z.enum(["Functional", "Worn", "Damaged", "Broken", "Falsified"]);
export type GearCondition = z.infer<typeof gearConditionSchema>;

export const gearCategorySchema = z.enum(["weapon", "armor", "gear"]);
export type GearCategory = z.infer<typeof gearCategorySchema>;

export const gearSchema = z.object({
  id: z.string(),
  name: z.string(),
  slot: z.string().optional(),
  category: gearCategorySchema.optional(),
  /** Catalog subtype (e.g. "Consumable", "Sidearm"), for sheet behavior. */
  subtype: z.string().optional(),
  /** Consumable charges/uses label from the catalog (e.g. "1", "Refillable"). */
  uses: z.string().optional(),
  /** Live weapon ammunition: rounds currently loaded and full capacity. */
  ammo: z.number().int().min(0).optional(),
  ammoMax: z.number().int().min(0).optional(),
  /** Live supply charges remaining (rations, medkits, doses). */
  usesRemaining: z.number().int().min(0).optional(),
  /** Live armor durability: points left before the armor drops a condition state, and its full value. */
  armorDur: z.number().int().min(0).optional(),
  armorDurMax: z.number().int().min(0).optional(),
  /** Type or rating, e.g. "Pistol · 2d6" or "Composite · −1d6 incoming". */
  rating: z.string().optional(),
  /** Additional bonus an item confers. */
  bonus: z.string().optional(),
  /** Free-text durability note (alongside the condition state). */
  durability: z.string().optional(),
  condition: gearConditionSchema.default("Functional"),
  description: z.string().optional(),
});
export type Gear = z.infer<typeof gearSchema>;

/** Institutional voice for in-world copy. */
export const voiceSchema = z.enum(["engine", "cia", "iem", "field"]);
export type Voice = z.infer<typeof voiceSchema>;

export const loreEntrySchema = z.object({
  id: z.string(),
  category: z.string(),
  title: z.string(),
  body: z.string(),
  voice: voiceSchema.default("field"),
});
export type LoreEntry = z.infer<typeof loreEntrySchema>;

export const locationTypeSchema = z.enum([
  "oasis",
  "settlement",
  "dead",
  "technological",
  "anomalous",
  "disputed",
]);
export type LocationType = z.infer<typeof locationTypeSchema>;

export const pressureTrackSchema = z.object({
  id: z.string(),
  name: z.string(),
  total: z.number(),
  filled: z.number(),
  caption: z.string().optional(),
});
export type PressureTrackDef = z.infer<typeof pressureTrackSchema>;

export const locationSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: locationTypeSchema,
  region: z.string(),
  x: z.number(),
  y: z.number(),
  heat: z.number(),
  blurb: z.string(),
  /** Optional dossier detail surfaced on the world map. */
  generates: z.string().optional(),
  faction: z.string().optional(),
  gm: z.string().optional(),
  tracks: z.array(pressureTrackSchema).default([]),
});
export type Location = z.infer<typeof locationSchema>;

export const regionSchema = z.object({
  id: z.string(),
  name: z.string(),
});
export type Region = z.infer<typeof regionSchema>;
