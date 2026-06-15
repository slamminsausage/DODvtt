import { skillSchema, type Skill } from "../schema/world";
import { z } from "zod";

/**
 * The skill list, grouped by governing Characteristic (from the Quickstart
 * sheet's SKILL_CHAR map). Each skill rolls its Characteristic's dice + 1d6
 * when trained.
 */
const raw: Omit<Skill, "id">[] = [
  // INT
  { name: "Academics", characteristic: "INT" },
  { name: "Medicine", characteristic: "INT" },
  { name: "Tactics", characteristic: "INT" },
  { name: "Investigation", characteristic: "INT" },
  { name: "Tracking", characteristic: "INT" },
  { name: "Deduction", characteristic: "INT" },
  // WIL
  { name: "Insight", characteristic: "WIL" },
  { name: "Faith", characteristic: "WIL" },
  { name: "Resist", characteristic: "WIL" },
  { name: "Inspire", characteristic: "WIL" },
  { name: "Discipline", characteristic: "WIL" },
  { name: "Esoteric", characteristic: "WIL" },
  // STR
  { name: "Melee", characteristic: "STR" },
  { name: "Athletics", characteristic: "STR" },
  { name: "Survival", characteristic: "STR" },
  { name: "Endurance", characteristic: "STR" },
  { name: "Intimidation", characteristic: "STR" },
  { name: "Wrangle/Ride", characteristic: "STR" },
  // AGI
  { name: "Firearms", characteristic: "AGI" },
  { name: "Evasion", characteristic: "AGI" },
  { name: "Stealth", characteristic: "AGI" },
  { name: "Drive", characteristic: "AGI" },
  { name: "Reflex", characteristic: "AGI" },
  { name: "Acrobatics", characteristic: "AGI" },
  // CHA
  { name: "Charm", characteristic: "CHA" },
  { name: "Deception", characteristic: "CHA" },
  { name: "Persuasion", characteristic: "CHA" },
  { name: "Leadership", characteristic: "CHA" },
  { name: "Streetwise", characteristic: "CHA" },
  { name: "Performance", characteristic: "CHA" },
  // TEC
  { name: "Repair", characteristic: "TEC" },
  { name: "Engineering", characteristic: "TEC" },
  { name: "Computers", characteristic: "TEC" },
  { name: "Scavenge", characteristic: "TEC" },
  { name: "Infiltration", characteristic: "TEC" },
  { name: "Modding", characteristic: "TEC" },
];

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const SKILLS: Skill[] = z
  .array(skillSchema)
  .parse(raw.map((s) => ({ id: slug(s.name), ...s })));

/** Quick lookup: skill name → governing Characteristic. */
export const SKILL_CHAR: Record<string, Skill["characteristic"]> = Object.fromEntries(
  SKILLS.map((s) => [s.name, s.characteristic]),
);
