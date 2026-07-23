/**
 * Opposition bestiary (Core Rulebook, Chapter 12). Ready Tier 1/2/3 profiles
 * plus creatures and machines, as drop-in encounter combatants. Tier pools are
 * FINAL pools (they already include gear and training); do not re-add dice.
 *
 * Tier also sets how much punishment removes them: Tier 1 leaves at the first
 * Wound, Tier 2 at the second, Tier 3 uses the full three-Wound structure.
 */
export type NpcTier = 1 | 2 | 3;
export type NpcKind = "human" | "creature" | "machine";

export interface NpcProfile {
  id: string;
  name: string;
  tier: NpcTier;
  kind: NpcKind;
  /** Initiative dice (rolled and totalled). */
  init: number;
  /** Grit (or Hull for machines). Tier 1/2 default to 8. */
  grit: number;
  /** Defensive pool dice. */
  defense: number;
  move: number;
  reaction: number;
  /** Final action pools, already inclusive of gear and training. */
  pools: string;
  gear: string;
  trick?: string;
  /** What they want and what makes them stop (breaking point). */
  wantBreak: string;
}

/** Wounds that remove a combatant of this tier from the fight. */
export function removalThreshold(tier?: NpcTier): number {
  return tier === 1 ? 1 : tier === 2 ? 2 : 3;
}

export const NPC_PROFILES: NpcProfile[] = [
  // ---- Tier 1, ordinary opposition (Grit 8, Move 6, Reaction 1) ----
  { id: "settlement-guard", name: "Settlement Guard", tier: 1, kind: "human", init: 2, grit: 8, defense: 2, move: 6, reaction: 1, pools: "Shoot 3d6, Observe 3d6, Command 2d6, Melee 2d6", gear: "Service pistol, Cap 6; reinforced jacket, Prot 1", wantBreak: "Control access and avoid public failure. Breaks when leadership falls, the gate is lost, or half are removed." },
  { id: "dry-raider", name: "Dry Raider", tier: 1, kind: "human", init: 2, grit: 8, defense: 2, move: 6, reaction: 1, pools: "Shoot 3d6, Drive/Ride 3d6, Threaten 2d6, Track 2d6", gear: "Hunting rifle or pistol; scarf armor, Prot 1", wantBreak: "Take cargo without losing people. Breaks when the prize is gone or the first raider falls." },
  { id: "caravan-hand", name: "Caravan Hand", tier: 1, kind: "human", init: 2, grit: 8, defense: 2, move: 6, reaction: 1, pools: "Drive/Ride 3d6, Load/Repair 3d6, Shoot 2d6, Negotiate 2d6", gear: "Compact pistol, Cap 6; field tools; route papers", wantBreak: "Protect passengers and schedule. Flees a fight when escape protects the caravan better." },
  { id: "scrapper-runner", name: "Scrapper Runner", tier: 1, kind: "human", init: 3, grit: 8, defense: 3, move: 8, reaction: 1, pools: "Scavenge 3d6, Stealth 3d6, Climb 3d6, Shoot 2d6", gear: "Hold-out pistol, Cap 4; salvage pack; grapple rig", wantBreak: "Leave with one valuable component. Breaks the moment it is trapped or identified." },
  { id: "local-fixer", name: "Local Fixer", tier: 1, kind: "human", init: 2, grit: 8, defense: 1, move: 6, reaction: 1, pools: "Streetwise 3d6, Persuade 3d6, Deceive 3d6, Investigate 2d6", gear: "Communicator; records; concealed hold-out pistol", wantBreak: "Preserve access and stay invisible. Offers terms when their name or network is exposed." },
  { id: "roadside-worker", name: "Roadside Worker", tier: 1, kind: "human", init: 2, grit: 8, defense: 2, move: 6, reaction: 1, pools: "Labor/Endure 3d6, Repair 2d6, Talk 2d6, Fight 1d6", gear: "Work tools; heavy clothing; improvised weapon", wantBreak: "Protect the crew or keep a service running. Breaks when the job becomes impossible or someone is Wounded." },
  // ---- Tier 2, hardened opposition (Grit 8, Reaction 1) ----
  { id: "veteran-deputy", name: "Veteran Deputy", tier: 2, kind: "human", init: 3, grit: 8, defense: 4, move: 6, reaction: 1, pools: "Shoot 5d6, Command 4d6, Investigate 4d6, Melee 3d6", gear: "Semi-auto rifle, Cap 6; trauma plate vest, Prot 2", trick: "Return Fire, Reaction: after defending a ranged attack, attack at -1d6.", wantBreak: "Restore visible order. Offers surrender terms when civilians or infrastructure become the greater risk." },
  { id: "outlaw-hunter", name: "Outlaw Hunter", tier: 2, kind: "human", init: 3, grit: 8, defense: 4, move: 6, reaction: 1, pools: "Track 5d6, Shoot 4d6, Stealth 4d6, Insight 3d6", gear: "Bolt-action carbine, Cap 5; reinforced duster; sensor tags", trick: "Cutoff Route, forces a fleeing target toward worse terrain.", wantBreak: "Bring back proof, not always a body. Withdraws when the quarry is worth more alive elsewhere." },
  { id: "caravan-outrider", name: "Caravan Outrider", tier: 2, kind: "human", init: 4, grit: 8, defense: 4, move: 6, reaction: 1, pools: "Drive/Ride 5d6, Shoot 4d6, Scout 4d6, Survival 3d6", gear: "Pistol or carbine; Dry Courser or runabout", trick: "Sure Footing, ignore the first terrain penalty each scene.", wantBreak: "Keep the convoy moving. Abandons a duel the moment it endangers the route or passengers." },
  { id: "field-mechanic-npc", name: "Field Mechanic", tier: 2, kind: "human", init: 2, grit: 8, defense: 3, move: 6, reaction: 1, pools: "Repair 5d6, Engineering 4d6, Computers 4d6, Shoot 3d6", gear: "Modular tool rig; compact pistol; diagnostic scanner", trick: "Field Patch, restore 3 Grit/Hull to an ally or machine.", wantBreak: "Keep a machine or installation running. Surrenders before irreplaceable infrastructure is destroyed." },
  { id: "faction-agitator", name: "Faction Agitator", tier: 2, kind: "human", init: 3, grit: 8, defense: 2, move: 6, reaction: 1, pools: "Persuade 5d6, Leadership 4d6, Insight 4d6, Deceive 3d6", gear: "Amplifier; witnesses; documents; concealed sidearm", trick: "Rally / Call for Terms.", wantBreak: "Win the public meaning of the scene. May accept physical defeat if the story already favors them." },
  { id: "settlement-enforcer", name: "Settlement Enforcer", tier: 2, kind: "human", init: 3, grit: 8, defense: 4, move: 6, reaction: 1, pools: "Melee 5d6, Endure 4d6, Intimidate 4d6, Shoot 3d6", gear: "Shock baton; trauma vest, Prot 2; restraints", trick: "Body Check, on a Melee hit deal damage or move + prone.", wantBreak: "Control the target and be seen doing it. Breaks when publicly humiliated or ordered to harm their own community." },
  // ---- Tier 3, Gunslinger-level opposition (full three-Wound structure) ----
  { id: "named-duelist", name: "Named Duelist", tier: 3, kind: "human", init: 4, grit: 10, defense: 5, move: 8, reaction: 1, pools: "Shoot 6d6, Reflex 5d6, Read Opponent 4d6, Ride 4d6, Negotiate 3d6", gear: "Dueling pistol, Cap 1; service pistol, Cap 6; reinforced duster", trick: "Abilities: Too Slow, Nerve, Sidearm.", wantBreak: "Prove control of the encounter. Calls out terms when the first ally falls." },
  { id: "systems-operator", name: "Systems Operator", tier: 3, kind: "human", init: 3, grit: 9, defense: 4, move: 6, reaction: 1, pools: "Engineering 5d6, Computers 5d6, Deception 4d6, Shoot 4d6, Insight 3d6", gear: "Suppressed sidearm, Cap 6; bypass tools; signal jammer; weave undersuit", trick: "Abilities: System Read, Backdoor, Deadman, Slip Away.", wantBreak: "Leave the system changed and the evidence pointing elsewhere. Withdraws when access is lost or the op becomes attributable." },
  // ---- Creatures and machines ----
  { id: "dust-stalker", name: "Dust Stalker", tier: 1, kind: "creature", init: 3, grit: 8, defense: 3, move: 8, reaction: 1, pools: "Pounce 3d6, Track 3d6, Hide 3d6, Resist 2d6", gear: "Low profile; treats ordinary scrub and rubble as clear terrain", wantBreak: "Isolate prey. Flees after a Wound, open flame, or losing the pack advantage." },
  { id: "plateback-predator", name: "Plateback Predator", tier: 2, kind: "creature", init: 2, grit: 10, defense: 3, move: 5, reaction: 1, pools: "Charge 5d6, Bite 4d6, Endure 4d6, Track 3d6", gear: "Natural armor Prot 1; a charge ignores difficult terrain", trick: "Body Check.", wantBreak: "Defend territory or young. Retreats when intruders leave or after the first Wound unless trapped." },
  { id: "maintained-labor-frame", name: "Maintained Labor Frame", tier: 1, kind: "machine", init: 2, grit: 8, defense: 2, move: 5, reaction: 1, pools: "Lift/Repair 3d6, Operate Infrastructure 3d6, Restrain 2d6, Negotiate 2d6", gear: "Integrated work tools; reinforced shell, Prot 1", wantBreak: "Complete inherited work and preserve the site. Stops when the task becomes impossible, contradictory, or harmful to its purpose." },
  { id: "security-drone", name: "Security Drone", tier: 2, kind: "machine", init: 3, grit: 8, defense: 4, move: 8, reaction: 1, pools: "Shoot 5d6, Scan 4d6, Pursue 4d6, Resist Intrusion 3d6", gear: "Integrated service weapon, Cap 6; recorder; Armor 1 (Hull)", trick: "Lock-On, +1d6 on the next attack after scanning.", wantBreak: "Identify and contain unauthorized movement. Stands down when valid authority overrides the directive." },
];

export const NPC_BY_ID: Record<string, NpcProfile> = Object.fromEntries(NPC_PROFILES.map((n) => [n.id, n]));
