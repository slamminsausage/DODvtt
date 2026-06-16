import { z } from "zod";
import { characterSchema, type Character } from "@/lib/characters/schema";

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
      { id: "g1", name: "Service Pistol", condition: "Functional" },
      { id: "g2", name: "Bolt-Action Carbine", condition: "Functional" },
      { id: "g3", name: "Reinforced Duster", condition: "Functional" },
      { id: "g4", name: "Combat Blade", condition: "Functional" },
      { id: "g5", name: "Field Toolkit", condition: "Functional" },
      { id: "g6", name: "Caravan Papers", condition: "Falsified" },
      { id: "g7", name: "3 Days Rations", condition: "Functional" },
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
      { id: "g1", name: "Tailored Coat (Composite-Lined)", condition: "Functional" },
      { id: "g2", name: "Concealable Pistol", condition: "Functional" },
      { id: "g3", name: "Negotiation Files", condition: "Functional" },
      { id: "g4", name: "Personal Communicator", condition: "Functional" },
      { id: "g5", name: "Forged Credentials", condition: "Functional" },
      { id: "g6", name: "Stimulant Tabs ×4", condition: "Functional" },
      { id: "g7", name: "3 Days Rations", condition: "Functional" },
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
      { id: "g1", name: "Modular Tool Rig", condition: "Functional" },
      { id: "g2", name: "Diagnostic Scanner", condition: "Functional" },
      { id: "g3", name: "Salvage Pack", condition: "Functional" },
      { id: "g4", name: "Compact Sidearm", condition: "Functional" },
      { id: "g5", name: "Emergency Patching Kit", condition: "Functional" },
      { id: "g6", name: "Encrypted Data Chip", condition: "Functional" },
      { id: "g7", name: "3 Days Rations", condition: "Functional" },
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
      { id: "g1", name: "Drifter's Pack", condition: "Functional" },
      { id: "g2", name: "Hunting Rifle", condition: "Worn" },
      { id: "g3", name: "Survival Kit", condition: "Functional" },
      { id: "g4", name: "Terrain Maps (Regional)", condition: "Functional" },
      { id: "g5", name: "Weathered Knife", condition: "Worn" },
      { id: "g6", name: "Trade Goods (Mixed)", condition: "Functional" },
      { id: "g7", name: "5 Days Rations (Compressed)", condition: "Functional" },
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
      { id: "g1", name: "Suppressed Sidearm", condition: "Functional" },
      { id: "g2", name: "Compact SMG (Folded)", condition: "Functional" },
      { id: "g3", name: "Infiltration Rig", condition: "Functional" },
      { id: "g4", name: "Bypass Tools", condition: "Functional" },
      { id: "g5", name: "Safe House Key", condition: "Functional" },
      { id: "g6", name: "Burner Credentials ×2", condition: "Functional" },
      { id: "g7", name: "3 Days Rations", condition: "Functional" },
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
      { id: "g1", name: "Reinforced Gauntlets", condition: "Functional" },
      { id: "g2", name: "Heavy Revolver", condition: "Functional" },
      { id: "g3", name: "Trauma Plate Vest", condition: "Functional" },
      { id: "g4", name: "Combat Stimulant ×2", condition: "Functional" },
      { id: "g5", name: "Work Belt (Loaded)", condition: "Functional" },
      { id: "g6", name: "Reputation Token", condition: "Functional" },
      { id: "g7", name: "3 Days Rations", condition: "Functional" },
    ],
    perks: [
      { label: "primary", name: "Presence", text: "At the start of any violent scene, NPCs in close range roll WIL vs your Intimidation. Those who fail start at Disadvantage." },
      { label: "secondary", name: "Shake It Off", text: "Once per combat when you take a Wound, delay the Grit ceiling reduction until end of scene." },
    ],
    notes: "",
  },
];

export const PREGENS: Character[] = z.array(characterSchema).parse(raw);

export const ROLES = ["Gunman", "Speaker", "Mechanic", "Wanderer", "Outlaw", "Pugilist"] as const;
