import { skillSchema, type Skill } from "../schema/world";
import { z } from "zod";

/**
 * The skill list, grouped by governing Characteristic (from the Quickstart
 * sheet's SKILL_CHAR map). Each skill rolls its Characteristic's dice + 1d6
 * when trained.
 */
const raw: Omit<Skill, "id">[] = [
  // INT, analysis and planning. High INT skill use marks you as someone who sees structure, and structure-aware individuals are logged.
  { name: "Academics", characteristic: "INT", description: "Formal knowledge, history, theory, and reading the systems behind a situation." },
  { name: "Medicine", characteristic: "INT", description: "Diagnosis, treatment, stabilizing the wounded, and long-term care." },
  { name: "Tactics", characteristic: "INT", description: "Reading a fight before it happens, positioning, and exploiting structure." },
  { name: "Investigation", characteristic: "INT", description: "Following evidence, reconstructing events, and finding what was hidden." },
  { name: "Tracking", characteristic: "INT", description: "Reading trails, signs, and movement across terrain over time." },
  { name: "Deduction", characteristic: "INT", description: "Inference under pressure, spotting contradictions, and decoding intent." },
  // WIL, stability and influence. WIL skills indicate refusal to destabilize or refusal to comply.
  { name: "Insight", characteristic: "WIL", description: "Reading people, spotting lies, sensing danger or emotional shifts." },
  { name: "Faith", characteristic: "WIL", description: "Doctrine, belief systems, and conviction-driven authority." },
  { name: "Resist", characteristic: "WIL", description: "Enduring fear, pain, coercion, and psychological or psionic strain." },
  { name: "Inspire", characteristic: "WIL", description: "Motivating others, restoring morale, and stabilizing crowds." },
  { name: "Discipline", characteristic: "WIL", description: "Focus, meditation, self-control, and ritualized mental clarity." },
  { name: "Esoteric", characteristic: "WIL", description: "Understanding that which should not be known." },
  // STR, force and endurance. STR-heavy behavior resolves problems quickly but escalates visibility.
  { name: "Melee", characteristic: "STR", description: "Knives, clubs, fists, and close-quarters combat." },
  { name: "Athletics", characteristic: "STR", description: "Running, jumping, climbing, swimming, and physical exertion." },
  { name: "Survival", characteristic: "STR", description: "Wilderness living, hunting, weather sense, and long-term endurance." },
  { name: "Endurance", characteristic: "STR", description: "Resisting fatigue, injury, hunger, and environmental stress." },
  { name: "Intimidation", characteristic: "STR", description: "Coercion through physical presence or threat." },
  { name: "Wrangle/Ride", characteristic: "STR", description: "Controlling wild creatures, mounts, or heavy physical systems." },
  // AGI, motion and precision. AGI dominance flags avoidance specialists, difficult to contain.
  { name: "Firearms", characteristic: "AGI", description: "Gunplay, shootouts, precision shots, and duels." },
  { name: "Evasion", characteristic: "AGI", description: "Dodging attacks, avoiding traps, not being where the hit lands." },
  { name: "Stealth", characteristic: "AGI", description: "Hiding, sneaking, silent movement, and avoiding detection." },
  { name: "Drive", characteristic: "AGI", description: "Piloting vehicles, high-speed control, pursuit, and escape." },
  { name: "Reflex", characteristic: "AGI", description: "Initiative, sudden reactions, and split-second decisions." },
  { name: "Acrobatics", characteristic: "AGI", description: "Rolls, flips, vaults, controlled falls, and stunts." },
  // CHA, narrative control. CHA-heavy usage is propagation risk. Stories travel.
  { name: "Charm", characteristic: "CHA", description: "Emotional connection, disarming presence, and social ease." },
  { name: "Deception", characteristic: "CHA", description: "Lying, bluffing, misdirection, and false narratives." },
  { name: "Persuasion", characteristic: "CHA", description: "Negotiation, influence, and compromise." },
  { name: "Leadership", characteristic: "CHA", description: "Organizing people, issuing orders, and directing groups." },
  { name: "Streetwise", characteristic: "CHA", description: "Criminal politics, black markets, and informal power structures." },
  { name: "Performance", characteristic: "CHA", description: "Public speaking, music, spectacle, and symbolic presence." },
  // TEC, infrastructure control. TEC concentration equals leverage over continuity, tolerated until it isn't.
  { name: "Repair", characteristic: "TEC", description: "Fixing machines, armor, weapons, and failing components." },
  { name: "Engineering", characteristic: "TEC", description: "Building, reinforcing, sabotaging, and structural alteration." },
  { name: "Computers", characteristic: "TEC", description: "Terminals, data systems, and network interaction." },
  { name: "Scavenge", characteristic: "TEC", description: "Salvage, scrap recovery, and useful extraction from ruins." },
  { name: "Infiltration", characteristic: "TEC", description: "Bypassing locks and security, physical or digital." },
  { name: "Modding", characteristic: "TEC", description: "Upgrading gear, jury-rigging enhancements, and custom solutions." },
];

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const SKILLS: Skill[] = z
  .array(skillSchema)
  .parse(raw.map((s) => ({ id: slug(s.name), ...s })));

/** Quick lookup: skill name → governing Characteristic. */
export const SKILL_CHAR: Record<string, Skill["characteristic"]> = Object.fromEntries(
  SKILLS.map((s) => [s.name, s.characteristic]),
);
