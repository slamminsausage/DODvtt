import { z } from "zod";
import { characterSchema, type Character } from "@/lib/characters/schema";
import { withGearCounters } from "@/game/gear";

/**
 * Six pre-generated Gunslingers from the Quickstart Guide, seeded from
 * ui_kits/character-sheet/data.js. Used as ready-to-play characters and as
 * starting templates in the builder.
 */
const raw: z.input<typeof characterSchema>[] = [
  {
    id: "pregen-ezra", name: "Ezra Vale", tagline: "He doesn't talk much. When he does, people stop.",
    role: "Gunman", lineageId: "heavyworld",
    characteristics: { STR: 18, AGI: 16, INT: 10, WIL: 12, CHA: 8, TEC: 8 },
    grit: 10, movement: 6,
    skills: ["Firearms", "Reflex", "Tactics", "Evasion", "Insight", "Intimidation"],
    additionalSkills: ["Survival", "Melee", "Endurance", "Wrangle/Ride"],
    gear: [
      { id: "g1", name: "Service Pistol", category: "weapon", rating: "Medium · 6", bonus: "+1d6", condition: "Functional", description: "Reliable mid-range sidearm. Suppressor-compatible." },
      { id: "g2", name: "Bolt-Action Carbine", category: "weapon", rating: "Long · 5", bonus: "+2d6", condition: "Functional", description: "Long-range accuracy. Single-Shot." },
      { id: "g3", name: "Reinforced Duster", category: "armor", rating: "-1 Grit", condition: "Functional", description: "Treated coat. Conceals a sidearm at standard inspection." },
      { id: "g4", name: "Combat Blade", category: "weapon", rating: "Melee", bonus: "+0", condition: "Functional", description: "Heavy utility knife. Removes untrained Melee disadvantage." },
      { id: "g5", name: "Field Toolkit", category: "gear", subtype: "Tool", bonus: "Required", condition: "Functional", description: "Field maintenance on personal weapons and standard gear." },
      { id: "g6", name: "Caravan Papers", category: "gear", bonus: "+1d6 Deception / Persuasion", condition: "Falsified", description: "Pass checkpoints and gates. Fails formal verification." },
      { id: "g7", name: "3 Days Rations", category: "gear", subtype: "Consumable", uses: "3 days", condition: "Functional", description: "Three person-days of food and water." },
    ],
    perks: [
      { label: "primary", name: "Controlled Pairs", text: "On a +2 or better Firearms success, make a second attack using Characteristic pool only. No added Heat." },
      { label: "secondary", name: "Hard Cover", text: "Full Defense raises cover bonus to −2d6 against ranged until your next turn." },
    ],
    notes: "",
  },
  {
    id: "pregen-sable", name: "Sable Corvin", tagline: "She's not lying. She's just not finished telling the truth yet.",
    role: "Speaker", lineageId: "baseline",
    characteristics: { STR: 8, AGI: 10, INT: 14, WIL: 14, CHA: 18, TEC: 8 },
    grit: 7, movement: 6,
    skills: ["Persuasion", "Leadership", "Insight", "Inspire", "Performance", "Deception"],
    additionalSkills: ["Streetwise", "Investigation", "Stealth"],
    gear: [
      { id: "g1", name: "Tailored Coat (Composite-Lined)", category: "gear", bonus: "+1d6 Charm / Persuasion", condition: "Functional", description: "Reads as civilian wealth. Conceals a sidearm at standard inspection." },
      { id: "g2", name: "Concealable Pistol", category: "weapon", rating: "Close · 4", bonus: "+0", condition: "Functional", description: "Small-frame, low-profile sidearm. Concealable." },
      { id: "g3", name: "Negotiation Files", category: "gear", bonus: "+1d6 Persuasion / Leadership", condition: "Functional", description: "Contracts, precedents, and agreements, when directly relevant." },
      { id: "g4", name: "Personal Communicator", category: "gear", bonus: "Narrative", condition: "Functional", description: "Short-range secure comms off monitored public channels." },
      { id: "g5", name: "Forged Credentials", category: "gear", bonus: "+1d6 Deception", condition: "Falsified", description: "A plausible professional identity. Holds below formal verification." },
      { id: "g6", name: "Stimulant Tabs ×4", category: "gear", subtype: "Consumable", uses: "4", bonus: "+1d6 to one WIL-based roll", condition: "Functional", description: "Legal focus compounds. Four doses." },
      { id: "g7", name: "3 Days Rations", category: "gear", subtype: "Consumable", uses: "3 days", condition: "Functional", description: "Three person-days of food and clean water." },
    ],
    perks: [
      { label: "primary", name: "Pull", text: "Once per scene, interrupt before a hostile NPC action. Persuasion or Insight vs their WIL. Success: they delay." },
      { label: "secondary", name: "Plant the Seed", text: "On a failed Persuasion roll the target stays neutral rather than hostile." },
    ],
    notes: "",
  },
  {
    id: "pregen-dorn", name: "Dorn Halstrom", tagline: "He keeps things running. On The Dry that's not a trade. It's leverage.",
    role: "Mechanic", lineageId: "terraformer",
    characteristics: { STR: 10, AGI: 10, INT: 16, WIL: 12, CHA: 8, TEC: 16 },
    grit: 7, movement: 6,
    skills: ["Repair", "Engineering", "Modding", "Computers", "Scavenge", "Deduction"],
    additionalSkills: ["Medicine", "Survival", "Streetwise", "Discipline"],
    gear: [
      { id: "g1", name: "Modular Tool Rig", category: "gear", subtype: "Tool", bonus: "+1d6 Repair / Engineering", condition: "Functional", description: "Wearable full toolkit for all field work." },
      { id: "g2", name: "Diagnostic Scanner", category: "gear", subtype: "Tool", bonus: "+1d6 Deduction / Computers", condition: "Functional", description: "Reads power signatures, outputs, and fault states." },
      { id: "g3", name: "Salvage Pack", category: "gear", subtype: "Tool", bonus: "Required", condition: "Functional", description: "Components for improvised repairs on non-standard systems." },
      { id: "g4", name: "Compact Sidearm", category: "weapon", rating: "Close · 6", bonus: "+0", condition: "Functional", description: "Short-barreled pistol. A wrench does not stop a person with a weapon." },
      { id: "g5", name: "Emergency Patching Kit", category: "gear", subtype: "Tool", bonus: "+1d6 vs system failure", condition: "Functional", description: "Rapid-seal foam, clamps, pressure tape. One use vs immediate collapse." },
      { id: "g6", name: "Encrypted Data Chip", category: "gear", subtype: "Tool", bonus: "+1d6 Engineering", condition: "Functional", description: "Schematics for common Periphery infrastructure." },
      { id: "g7", name: "3 Days Rations", category: "gear", subtype: "Consumable", uses: "3 days", condition: "Functional", description: "Three person-days of food and water." },
    ],
    perks: [
      { label: "primary", name: "System Read", text: "On first contact with any infrastructure, vehicle, or installation, ask the GM two honest questions before rolling." },
      { label: "secondary", name: "Steady Hands", text: "Repair and Engineering rolls under time pressure do not suffer the haste penalty." },
    ],
    notes: "",
  },
  {
    id: "pregen-mara", name: "Mara Ivers", tagline: "She was here before the caravan arrived. She'll be here after it leaves.",
    role: "Wanderer", lineageId: "voidborn",
    characteristics: { STR: 12, AGI: 18, INT: 12, WIL: 12, CHA: 8, TEC: 10 },
    grit: 8, movement: 8,
    skills: ["Survival", "Tracking", "Athletics", "Stealth", "Endurance", "Streetwise"],
    additionalSkills: ["Firearms", "Evasion", "Medicine", "Drive"],
    gear: [
      { id: "g1", name: "Drifter's Pack", category: "gear", bonus: "Narrative", condition: "Functional", description: "Ultralight carry. No movement penalty on chase, pursuit, or march." },
      { id: "g2", name: "Hunting Rifle", category: "weapon", rating: "Long · 6", bonus: "+1d6", condition: "Worn", description: "Long-range weapon, clearly used but well-maintained." },
      { id: "g3", name: "Survival Kit", category: "gear", subtype: "Survival", bonus: "+1d6 Survival", condition: "Functional", description: "Filtration, shelter, fire tools. Without it, harsh-environment rolls are -1d6." },
      { id: "g4", name: "Terrain Maps (Regional)", category: "gear", bonus: "+1d6 Tracking / Navigation", condition: "Functional", description: "Hand-annotated maps of the Central Spine and surrounds." },
      { id: "g5", name: "Weathered Knife", category: "weapon", rating: "Melee", bonus: "+0", condition: "Worn", description: "Long single-edge blade. A tool first, a weapon second." },
      { id: "g6", name: "Trade Goods (Mixed)", category: "gear", bonus: "+1d6 Streetwise / Persuasion", condition: "Functional", description: "Filters, tape, a lighter. Exchange value for information or passage." },
      { id: "g7", name: "5 Days Rations (Compressed)", category: "gear", subtype: "Consumable", uses: "5 days", condition: "Functional", description: "Dense, tasteless, calorie-sufficient. Five person-days." },
    ],
    perks: [
      { label: "primary", name: "Known Country", text: "In any previously visited region, you always know one exit route, one concealed position, and one local contact." },
      { label: "secondary", name: "Light Load", text: "You never suffer movement penalties from environmental conditions that affect other characters." },
    ],
    notes: "",
  },
  {
    id: "pregen-petra", name: "Petra Malvek", tagline: "She was never issued this. She acquired it. All of it.",
    role: "Outlaw", lineageId: "augmented",
    characteristics: { STR: 8, AGI: 18, INT: 12, WIL: 10, CHA: 14, TEC: 10 },
    grit: 8, movement: 8,
    skills: ["Firearms", "Stealth", "Deception", "Streetwise", "Infiltration", "Drive"],
    additionalSkills: ["Evasion", "Reflex", "Computers", "Athletics"],
    gear: [
      { id: "g1", name: "Suppressed Sidearm", category: "weapon", rating: "Close · 6", bonus: "+1d6", condition: "Functional", description: "Silent. Reduces Heat by 1 on attacks from stealth or concealment." },
      { id: "g2", name: "Compact SMG (Folded)", category: "weapon", rating: "Close · 6", bonus: "+1d6", condition: "Functional", description: "Burst, Suppressive. +1 Heat in populated or infrastructure-adjacent areas." },
      { id: "g3", name: "Infiltration Rig", category: "gear", bonus: "+1d6 Stealth", condition: "Functional", description: "Signal-dampening layered clothing. Not armor." },
      { id: "g4", name: "Bypass Tools", category: "gear", subtype: "Tool", bonus: "+1d6 Infiltration", condition: "Functional", description: "Picks, spoofer, jammer, cloned card. Not for Critical systems." },
      { id: "g5", name: "Safe House Key", category: "gear", bonus: "Narrative", condition: "Functional", description: "A pre-arranged shelter with provisions. One use per settlement." },
      { id: "g6", name: "Burner Credentials ×2", category: "gear", subtype: "Consumable", uses: "2", bonus: "+1d6 Deception", condition: "Falsified", description: "Two disposable identities. Each single-use under scrutiny." },
      { id: "g7", name: "3 Days Rations", category: "gear", subtype: "Consumable", uses: "3 days", condition: "Functional", description: "Unmarked, untraceable. Three person-days." },
    ],
    perks: [
      { label: "primary", name: "Borrowed Time", text: "Once per session when you would be caught or identified beyond doubt, declare you had an exit prepared. You are gone." },
      { label: "secondary", name: "Blend", text: "In any crowd or busy public space, pursuit rolls against you suffer −1d6." },
    ],
    notes: "",
  },
  {
    id: "pregen-cael", name: "Cael Rho", tagline: "He ends things. That's the job. He's good at the job.",
    role: "Pugilist", lineageId: "heavyworld",
    characteristics: { STR: 20, AGI: 10, INT: 8, WIL: 16, CHA: 10, TEC: 8 },
    grit: 10, movement: 4,
    skills: ["Melee", "Endurance", "Athletics", "Intimidation", "Resist", "Evasion"],
    additionalSkills: ["Survival", "Firearms", "Insight", "Discipline"],
    gear: [
      { id: "g1", name: "Reinforced Gauntlets", category: "weapon", rating: "Melee", bonus: "+0", condition: "Functional", description: "Modify unarmed strikes. Reduce hand injury against armored targets." },
      { id: "g2", name: "Heavy Revolver", category: "weapon", rating: "Medium · 5", bonus: "+1d6", condition: "Functional", description: "Loud, Slow Reload. +1d6 Intimidation when visibly drawn." },
      { id: "g3", name: "Trauma Plate Vest", category: "armor", rating: "-2 Grit", condition: "Functional", description: "Rigid front and back panels. -1 square movement." },
      { id: "g4", name: "Combat Stimulant ×2", category: "gear", subtype: "Consumable", uses: "2", bonus: "Delays Wound penalties one scene", condition: "Functional", description: "Penalties apply in full at scene end. Two doses." },
      { id: "g5", name: "Work Belt (Loaded)", category: "gear", bonus: "Narrative", condition: "Functional", description: "Bludgeon, folding knife, restraints, and a first-aid pouch." },
      { id: "g6", name: "Reputation Token", category: "gear", bonus: "+1d6 Intimidation", condition: "Functional", description: "Recognized in specific Fringe communities." },
      { id: "g7", name: "3 Days Rations", category: "gear", subtype: "Consumable", uses: "3 days", condition: "Functional", description: "Three person-days. You burn more calories than most." },
    ],
    perks: [
      { label: "primary", name: "Structural", text: "On inflicting a melee Wound, apply one Shocked condition automatically; a failed Shock Check then applies a second, different one." },
      { label: "secondary", name: "Shake It Off", text: "Once per combat when you take a Wound, delay the Grit ceiling reduction until end of scene." },
    ],
    notes: "",
  },
];

export const PREGENS: Character[] = z.array(characterSchema).parse(raw).map((c) => ({
  ...c,
  gear: c.gear.map(withGearCounters),
}));

export const ROLES = ["Gunman", "Speaker", "Mechanic", "Wanderer", "Outlaw", "Pugilist"] as const;
