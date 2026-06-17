import { skillSchema, type Skill } from "../schema/world";
import { z } from "zod";

/**
 * The skill list, grouped by governing Characteristic (from the Quickstart
 * sheet's SKILL_CHAR map). Each skill rolls its Characteristic's dice plus
 * skill dice at each full 6-point threshold.
 */
const raw: Omit<Skill, "id">[] = [
  // INT, analysis and planning. High INT skill use marks you as someone who sees structure, and structure-aware individuals are logged.
  { name: "Academics", characteristic: "INT", description: "Formal knowledge, history, theory, and reading the systems behind a situation.", adjacent: ["Deduction", "Investigation"] },
  { name: "Medicine", characteristic: "INT", description: "Diagnosis, treatment, stabilizing the wounded, and long-term care.", adjacent: ["Survival", "Endurance"] },
  { name: "Tactics", characteristic: "INT", description: "Reading a fight before it happens, positioning, and exploiting structure.", adjacent: ["Leadership", "Firearms"] },
  { name: "Investigation", characteristic: "INT", description: "Following evidence, reconstructing events, and finding what was hidden.", adjacent: ["Tracking", "Deduction"] },
  { name: "Tracking", characteristic: "INT", description: "Reading trails, signs, and movement across terrain over time.", adjacent: ["Survival", "Investigation"] },
  { name: "Deduction", characteristic: "INT", description: "Inference under pressure, spotting contradictions, and decoding intent.", adjacent: ["Academics", "Computers"] },
  // WIL, stability and influence. WIL skills indicate refusal to destabilize or refusal to comply.
  { name: "Insight", characteristic: "WIL", description: "Reading people, spotting lies, sensing danger or emotional shifts.", adjacent: ["Deception", "Persuasion"] },
  { name: "Faith", characteristic: "WIL", description: "Doctrine, belief systems, and conviction-driven authority.", adjacent: ["Inspire", "Discipline"] },
  { name: "Resist", characteristic: "WIL", description: "Enduring fear, pain, coercion, and psychological or psionic strain.", adjacent: ["Endurance", "Discipline"] },
  { name: "Inspire", characteristic: "WIL", description: "Motivating others, restoring morale, and stabilizing crowds.", adjacent: ["Leadership", "Performance"] },
  { name: "Discipline", characteristic: "WIL", description: "Focus, meditation, self-control, and ritualized mental clarity.", adjacent: ["Resist", "Esoteric"] },
  { name: "Esoteric", characteristic: "WIL", description: "Understanding that which should not be known.", adjacent: ["Insight", "Discipline"] },
  // STR, force and endurance. STR-heavy behavior resolves problems quickly but escalates visibility.
  { name: "Melee", characteristic: "STR", description: "Knives, clubs, fists, and close-quarters combat.", adjacent: ["Athletics", "Intimidation"] },
  { name: "Athletics", characteristic: "STR", description: "Running, jumping, climbing, swimming, and physical exertion.", adjacent: ["Acrobatics", "Endurance"] },
  { name: "Survival", characteristic: "STR", description: "Wilderness living, hunting, weather sense, and long-term endurance.", adjacent: ["Tracking", "Medicine"] },
  { name: "Endurance", characteristic: "STR", description: "Resisting fatigue, injury, hunger, and environmental stress.", adjacent: ["Resist", "Athletics"] },
  { name: "Intimidation", characteristic: "STR", description: "Coercion through physical presence or threat.", adjacent: ["Leadership", "Melee"] },
  { name: "Wrangle/Ride", characteristic: "STR", description: "Controlling wild creatures, mounts, or heavy physical systems.", adjacent: ["Drive", "Athletics"] },
  // AGI, motion and precision. AGI dominance flags avoidance specialists, difficult to contain.
  { name: "Firearms", characteristic: "AGI", description: "Gunplay, shootouts, precision shots, and duels.", adjacent: ["Reflex", "Tactics"] },
  { name: "Evasion", characteristic: "AGI", description: "Dodging attacks, avoiding traps, not being where the hit lands.", adjacent: ["Acrobatics", "Stealth"] },
  { name: "Stealth", characteristic: "AGI", description: "Hiding, sneaking, silent movement, and avoiding detection.", adjacent: ["Infiltration", "Evasion"] },
  { name: "Drive", characteristic: "AGI", description: "Piloting vehicles, high-speed control, pursuit, and escape.", adjacent: ["Reflex", "Wrangle/Ride"] },
  { name: "Reflex", characteristic: "AGI", description: "Initiative, sudden reactions, and split-second decisions.", adjacent: ["Firearms", "Evasion"] },
  { name: "Acrobatics", characteristic: "AGI", description: "Rolls, flips, vaults, controlled falls, and stunts.", adjacent: ["Athletics", "Evasion"] },
  // CHA, narrative control. CHA-heavy usage is propagation risk. Stories travel.
  { name: "Charm", characteristic: "CHA", description: "Emotional connection, disarming presence, and social ease.", adjacent: ["Persuasion", "Performance"] },
  { name: "Deception", characteristic: "CHA", description: "Lying, bluffing, misdirection, and false narratives.", adjacent: ["Insight", "Performance"] },
  { name: "Persuasion", characteristic: "CHA", description: "Negotiation, influence, and compromise.", adjacent: ["Leadership", "Charm"] },
  { name: "Leadership", characteristic: "CHA", description: "Organizing people, issuing orders, and directing groups.", adjacent: ["Tactics", "Inspire"] },
  { name: "Streetwise", characteristic: "CHA", description: "Criminal politics, black markets, and informal power structures.", adjacent: ["Deception", "Investigation"] },
  { name: "Performance", characteristic: "CHA", description: "Public speaking, music, spectacle, and symbolic presence.", adjacent: ["Inspire", "Deception"] },
  // TEC, infrastructure control. TEC concentration equals leverage over continuity, tolerated until it isn't.
  { name: "Repair", characteristic: "TEC", description: "Fixing machines, armor, weapons, and failing components.", adjacent: ["Engineering", "Modding"] },
  { name: "Engineering", characteristic: "TEC", description: "Building, reinforcing, sabotaging, and structural alteration.", adjacent: ["Repair", "Modding"] },
  { name: "Computers", characteristic: "TEC", description: "Terminals, data systems, and network interaction.", adjacent: ["Deduction", "Infiltration"] },
  { name: "Scavenge", characteristic: "TEC", description: "Salvage, scrap recovery, and useful extraction from ruins.", adjacent: ["Survival", "Repair"] },
  { name: "Infiltration", characteristic: "TEC", description: "Bypassing locks and security, physical or digital.", adjacent: ["Stealth", "Computers"] },
  { name: "Modding", characteristic: "TEC", description: "Upgrading gear, jury-rigging enhancements, and custom solutions.", adjacent: ["Engineering", "Repair"] },
];

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const SKILLS: Skill[] = z
  .array(skillSchema)
  .parse(raw.map((s) => ({ id: slug(s.name), ...s })));

/** Quick lookup: skill name → governing Characteristic. */
export const SKILL_CHAR: Record<string, Skill["characteristic"]> = Object.fromEntries(
  SKILLS.map((s) => [s.name, s.characteristic]),
);
