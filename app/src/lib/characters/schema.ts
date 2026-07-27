import { z } from "zod";
import { gearSchema } from "@/content/schema/world";
import { baselineCharacteristics, type Characteristics } from "@/game/characteristics";
import { withGearCounters } from "@/game/gear";
import { hitsCapacity, movementSquares } from "@/game/pointbuy";
import { PRIMARY_ROLE_START_BUBBLES, PROFICIENT_START_POINTS } from "@/game/progression";
import { ROLE_PACKAGE_BY_NAME } from "@/content/data/roles";
import { startingGearFor } from "@/content/data/startingGear";
import { ARMOR_DUR_BY_NAME } from "@/content/data/gear";

/**
 * Character, the persisted shape. Mirrors the `characters` Supabase table
 * (characteristics/skills/gear/perks as jsonb), so the local repository and the
 * cloud repository round-trip the same object.
 */
export const characteristicsSchema = z.object({
  INT: z.number(),
  WIL: z.number(),
  STR: z.number(),
  AGI: z.number(),
  CHA: z.number(),
  TEC: z.number(),
});

export const perkSchema = z.object({
  label: z.string(),
  name: z.string(),
  text: z.string(),
});
export type Perk = z.infer<typeof perkSchema>;

/** A primed roll buff from a used item (see game/effects.ts). */
export const activeEffectSchema = z.object({
  id: z.string(),
  source: z.string(),
  bonus: z.number(),
  chars: z.array(z.enum(["INT", "WIL", "STR", "AGI", "CHA", "TEC"])),
  consumeOnUse: z.boolean(),
  label: z.string(),
});

export const characterSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Every Gunslinger needs a name."),
  tagline: z.string().optional(),
  role: z.string().optional(),
  secondaryRole: z.string().optional(),
  lineageId: z.string().optional(),
  settlement: z.string().optional(),
  /** Cloud only: the campaign this character is shared with (party roster). */
  campaignId: z.string().nullish(),
  characteristics: characteristicsSchema,
  grit: z.number().int().min(0).default(0),
  wounds: z.number().int().min(0).max(3).default(0),
  /** Active combat/status conditions by name (Exposed, Shocked, Prone, …). */
  conditions: z.array(z.string()).default([]),
  movement: z.number().int().min(0).default(6),
  /** Trained-skill points by skill name. Every 6 points is worth +1d6. */
  skillPoints: z.record(z.string(), z.number()).default({}),
  /** Bubbles earned per role. The Primary Role starts at 10. */
  bubbles: z.record(z.string(), z.number()).default({}),
  /** Unspent skill points earned through play (1 per bubble). */
  skillPointPool: z.number().int().min(0).default(0),
  /** Currency: Verdant Credits (VC) and Scrap Units (SU). */
  credits: z.number().int().min(0).default(0),
  scrap: z.number().int().min(0).default(0),
  /** Legacy: flat trained-skill name lists. Kept for migration. */
  skills: z.array(z.string()).default([]),
  additionalSkills: z.array(z.string()).default([]),
  gear: z.array(gearSchema).default([]),
  perks: z.array(perkSchema).default([]),
  /** Primed roll buffs from used items; applied to matching rolls, then spent. */
  activeEffects: z.array(activeEffectSchema).default([]),
  notes: z.string().default(""),
  updatedAt: z.string().optional(),
});
export type Character = z.infer<typeof characterSchema>;

/** Generate an id that works offline (crypto.randomUUID where available). */
export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** A blank Gunslinger at the balanced 12-across baseline. */
export function blankCharacter(): Character {
  const stats = baselineCharacteristics();
  const role = "Gunman";
  const pkg = ROLE_PACKAGE_BY_NAME[role];
  return {
    id: newId(),
    name: "",
    role,
    lineageId: "baseline",
    characteristics: stats,
    grit: hitsCapacity(stats),
    wounds: 0,
    conditions: [],
    movement: movementSquares(stats),
    skillPoints: pkg ? Object.fromEntries(pkg.skills.map((s) => [s, PROFICIENT_START_POINTS])) : {},
    bubbles: { [role]: PRIMARY_ROLE_START_BUBBLES },
    skillPointPool: 0,
    credits: 0,
    scrap: 0,
    skills: pkg ? [...pkg.skills] : [],
    additionalSkills: [],
    gear: startingGearFor(role),
    perks: [],
    activeEffects: [],
    notes: "",
  };
}

/** Recompute the derived stats (Grit/movement) from current Characteristics. */
export function withDerivedStats(c: Character): Character {
  const stats = c.characteristics as Characteristics;
  return { ...c, grit: hitsCapacity(stats), movement: movementSquares(stats) };
}

/**
 * Backfill the skill-point / bubble model from older records (which stored flat
 * skill name lists). Idempotent, and safe to run on every load.
 */
export function normalizeCharacter(c: Character): Character {
  const next = { ...c };
  if (!next.skillPoints || Object.keys(next.skillPoints).length === 0) {
    const sp: Record<string, number> = {};
    for (const s of next.skills ?? []) sp[s] = PROFICIENT_START_POINTS;
    for (const s of next.additionalSkills ?? []) sp[s] = sp[s] ?? PROFICIENT_START_POINTS;
    next.skillPoints = sp;
  }
  if (!next.bubbles || Object.keys(next.bubbles).length === 0) {
    next.bubbles = next.role ? { [next.role]: PRIMARY_ROLE_START_BUBBLES } : {};
  }
  // Backfill live ammo / supply / armor counters onto gear saved before they existed.
  if (Array.isArray(next.gear)) {
    next.gear = next.gear.map((g) => {
      const withDur = g.category === "armor" && g.armorDurMax == null && ARMOR_DUR_BY_NAME[g.name] != null
        ? { ...g, armorDurMax: ARMOR_DUR_BY_NAME[g.name] }
        : g;
      return withGearCounters(withDur);
    });
  }
  // Migrate flat perk labels to Signature Loadout slot keys.
  if (Array.isArray(next.perks)) {
    next.perks = next.perks.map((p) =>
      p.label === "primary" ? { ...p, label: "Primary Established" }
      : p.label === "secondary" ? { ...p, label: "Secondary Emergent" }
      : p,
    );
  }
  return next;
}
