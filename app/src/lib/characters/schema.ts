import { z } from "zod";
import { gearSchema } from "@/content/schema/world";
import { baselineCharacteristics, type Characteristics } from "@/game/characteristics";
import { hitsCapacity, movementSquares } from "@/game/pointbuy";

/**
 * Character — the persisted shape. Mirrors the `characters` Supabase table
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

export const characterSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Every Gunslinger needs a name."),
  tagline: z.string().optional(),
  role: z.string().optional(),
  lineageId: z.string().optional(),
  characteristics: characteristicsSchema,
  grit: z.number().int().min(0).default(0),
  movement: z.number().int().min(0).default(6),
  skills: z.array(z.string()).default([]),
  additionalSkills: z.array(z.string()).default([]),
  gear: z.array(gearSchema).default([]),
  perks: z.array(perkSchema).default([]),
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
  return {
    id: newId(),
    name: "",
    role: "Gunman",
    lineageId: "baseline",
    characteristics: stats,
    grit: hitsCapacity(stats),
    movement: movementSquares(stats),
    skills: [],
    additionalSkills: [],
    gear: [],
    perks: [],
    notes: "",
  };
}

/** Recompute the derived stats (Grit/movement) from current Characteristics. */
export function withDerivedStats(c: Character): Character {
  const stats = c.characteristics as Characteristics;
  return { ...c, grit: hitsCapacity(stats), movement: movementSquares(stats) };
}
