/**
 * Role skill packages (Bubble System). Each of the six roles defines six core
 * Proficient skills, its Bubble Track domain, and a system-visibility profile.
 * At creation a character takes their Primary Role's six skills as Proficient,
 * then chooses four additional non-proficient skills.
 */
export interface RolePackage {
  role: string;
  skills: string[]; // the six Proficient skills, by skill name
  profile: string;
}

export const ROLE_PACKAGES: RolePackage[] = [
  { role: "Gunman", profile: "Controlled violence, high visibility, escalation-prone.", skills: ["Firearms", "Reflex", "Tactics", "Discipline", "Investigation", "Insight"] },
  { role: "Mechanic", profile: "System leverage, tolerated until destabilizing.", skills: ["Repair", "Engineering", "Computers", "Scavenge", "Modding", "Deduction"] },
  { role: "Wanderer", profile: "Low institutional footprint, high adaptability.", skills: ["Survival", "Tracking", "Wrangle/Ride", "Medicine", "Academics", "Esoteric"] },
  { role: "Speaker", profile: "Propagation risk, morale manipulation.", skills: ["Persuasion", "Charm", "Leadership", "Performance", "Inspire", "Faith"] },
  { role: "Outlaw", profile: "Unpredictable, system-avoiding, heat-efficient early.", skills: ["Deception", "Streetwise", "Evasion", "Stealth", "Infiltration", "Drive"] },
  { role: "Pugilist", profile: "Immediate resolution, extreme visibility, pressure magnet.", skills: ["Melee", "Athletics", "Endurance", "Intimidation", "Resist", "Acrobatics"] },
];

export const ROLE_PACKAGE_BY_NAME: Record<string, RolePackage> = Object.fromEntries(
  ROLE_PACKAGES.map((r) => [r.role, r]),
);

/** Number of additional non-proficient skills chosen at creation. */
export const ADDITIONAL_SKILL_COUNT = 4;
