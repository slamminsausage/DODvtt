import type { GearCategory } from "../schema/world";
import type { Gear } from "../schema/world";
import { withGearCounters } from "@/game/gear";

/**
 * Gear Reference catalog (Quickstart). Each item is a template; adding one to a
 * Gunslinger creates a Gear instance at Functional condition. Bonus is free text
 * (e.g. "+1d6", "Required", "Narrative"). Weapons carry range/capacity; armor
 * carries protection. Traits hold the rules text.
 */
export type GearSubtype = "Sidearm" | "Long Arm" | "Heavy" | "Melee" | "Armor" | "Tool" | "Gear" | "Survival" | "Consumable" | "Black Market";

export interface GearCatalogItem {
  name: string;
  category: GearCategory;
  subtype: GearSubtype;
  bonus: string;
  range?: string;
  capacity?: string;
  protection?: string;
  /** Consumable charges/uses. */
  uses?: string;
  /** Black-market acquisition Heat (baseline). */
  acqHeat?: string;
  traits: string;
}

export const GEAR_CATALOG: GearCatalogItem[] = [
  // ---- Sidearms ----
  { name: "Hold-Out Pistol", category: "weapon", subtype: "Sidearm", bonus: "+0", range: "Close", capacity: "4", traits: "Concealable. Passes all but a dedicated search." },
  { name: "Compact Pistol", category: "weapon", subtype: "Sidearm", bonus: "+0", range: "Close", capacity: "6", traits: "Concealable. Standard fallback arm." },
  { name: "Service Pistol", category: "weapon", subtype: "Sidearm", bonus: "+1d6", range: "Medium", capacity: "6", traits: "Reliable. Suppressor-compatible." },
  { name: "Heavy Revolver", category: "weapon", subtype: "Sidearm", bonus: "+1d6", range: "Medium", capacity: "5", traits: "Loud. Slow Reload. +1d6 Intimidation when visibly drawn. Cannot be suppressed." },
  { name: "Suppressed Sidearm", category: "weapon", subtype: "Sidearm", bonus: "+1d6", range: "Close", capacity: "6", traits: "Silent. Once per scene, reduce by 1 the Heat created by firing from stealth or concealment." },
  { name: "Dueling Pistol", category: "weapon", subtype: "Sidearm", bonus: "+2d6", range: "Medium", capacity: "1", traits: "Single-Shot. +1d6 if Aim was taken immediately before the attack." },
  // ---- Long Arms ----
  { name: "Hunting Rifle", category: "weapon", subtype: "Long Arm", bonus: "+1d6", range: "Long", capacity: "6", traits: "Reliable field rifle. Suppressor mount present." },
  { name: "Bolt-Action Carbine", category: "weapon", subtype: "Long Arm", bonus: "+2d6", range: "Long", capacity: "5", traits: "Single-Shot. Compact enough for caravan use." },
  { name: "Semi-Auto Rifle", category: "weapon", subtype: "Long Arm", bonus: "+2d6", range: "Long", capacity: "6", traits: "Loud, Burst. Restricted in many Spine settlements." },
  { name: "Designated Marksman Rifle", category: "weapon", subtype: "Long Arm", bonus: "+3d6", range: "Extreme", capacity: "4", traits: "Single-Shot, Cumbersome. +1d6 when Aiming from a braced position." },
  { name: "Scattergun", category: "weapon", subtype: "Long Arm", bonus: "+2d6", range: "Close", capacity: "5", traits: "Slow Reload. Drops to +0 at Medium. Cannot attack at Long or beyond." },
  { name: "Compact Submachine Gun", category: "weapon", subtype: "Long Arm", bonus: "+1d6", range: "Close", capacity: "6", traits: "Burst, Suppressive, Loud, Restricted. Folded carry is Concealable beneath a large coat or pack." },
  // ---- Heavy / Crew-Served ----
  { name: "Support Autogun", category: "weapon", subtype: "Heavy", bonus: "+2d6", range: "Medium", capacity: "8", traits: "Cumbersome, Burst, Suppressive, Slow Reload. Setup costs a Minor Action." },
  { name: "Anti-Material Rifle", category: "weapon", subtype: "Heavy", bonus: "+3d6", range: "Extreme", capacity: "3", traits: "Cumbersome, Single-Shot, Slow Reload, Loud. Ignores up to 1d6 cover. Effective against light vehicle armor." },
  { name: "Grenade Launcher", category: "weapon", subtype: "Heavy", bonus: "+2d6", range: "Medium", capacity: "4", traits: "Cumbersome, Slow Reload, Area, Loud. 3x3 blast. At least 3 Heat when witnessed." },
  { name: "Plasma Cutter (Weaponized)", category: "weapon", subtype: "Heavy", bonus: "+2d6", range: "Close", capacity: "6", traits: "Cumbersome. Ignores armor. +2 Heat and a Pressure Track advance on infrastructure damage." },
  { name: "Crew-Served Turret", category: "weapon", subtype: "Heavy", bonus: "+3d6", range: "Long", capacity: "8", traits: "Mounted, Suppressive, Slow Reload. Requires a second operator to reload. Cannot move in combat." },
  { name: "Salvaged Rail Lance", category: "weapon", subtype: "Heavy", bonus: "+4d6", range: "Extreme", capacity: "3", traits: "Cumbersome, Single-Shot, Slow Reload, Loud. Ignores ordinary cover and light vehicle armor. At least 3 Heat per public use." },
  // ---- Melee ----
  { name: "Combat Knife", category: "weapon", subtype: "Melee", bonus: "+0", traits: "Removes untrained Melee disadvantage. Concealable." },
  { name: "Heavy Blade", category: "weapon", subtype: "Melee", bonus: "+1d6", traits: "Two or one-handed. Visible carry generates minor Heat in settled areas." },
  { name: "Shock Baton", category: "weapon", subtype: "Melee", bonus: "+1d6", traits: "On wound: target WIL check or Disoriented. Non-lethal option." },
  { name: "Reinforced Gauntlets", category: "weapon", subtype: "Melee", bonus: "+0", traits: "Unarmed strikes. Reduces hand injury risk against armored targets." },
  { name: "Pry Tool / Work Maul", category: "weapon", subtype: "Melee", bonus: "+0", traits: "Doubles as TEC tool for forced entry and demolition." },
  { name: "Monowire Garrote", category: "weapon", subtype: "Melee", bonus: "+2d6", traits: "Close only. Silent. On critical success, automatic death outside of combat. +0 bonus during combat; the +2d6 only applies with a stealth roll outside combat." },
  // ---- Armor ----
  { name: "Civilian Jacket (Reinforced)", category: "armor", subtype: "Armor", bonus: "", protection: "-1 Grit damage once per scene", traits: "Passes visual inspection. No movement penalty." },
  { name: "Reinforced Duster", category: "armor", subtype: "Armor", bonus: "", protection: "-1 Grit damage once per scene", traits: "Conceals sidearm at standard inspection. No movement penalty." },
  { name: "Trauma Plate Vest", category: "armor", subtype: "Armor", bonus: "", protection: "-1 Grit, first Wound check each combat", traits: "-1m movement. Visible carry." },
  { name: "Combat Hardsuit", category: "armor", subtype: "Armor", bonus: "", protection: "-1d6 incoming damage, all hits", traits: "-2m movement. Full visibility. Generates Heat in civilian areas. Requires Mechanic to repair beyond Worn." },
  { name: "Ballistic Weave Undersuit", category: "armor", subtype: "Armor", bonus: "", protection: "-1 Grit damage once per scene", traits: "Worn under clothing. Undetectable without physical search." },
  { name: "Exo-Frame (Partial)", category: "armor", subtype: "Armor", bonus: "", protection: "-1d6 incoming damage once per combat", traits: "+1d6 STR-based rolls. -2m movement. Lineage penalties may apply." },
  // ---- Tools ----
  { name: "Basic Field Toolkit", category: "gear", subtype: "Tool", bonus: "Required", traits: "Required for field Repair on personal weapons and standard gear. Without it, degraded gear cannot be repaired in the field." },
  { name: "Modular Tool Rig", category: "gear", subtype: "Tool", bonus: "+1d6 Repair / Engineering", traits: "Wearable. Counts as a full toolkit. Required for most Mechanic field work." },
  { name: "Diagnostic Scanner", category: "gear", subtype: "Tool", bonus: "+1d6 Deduction / Computers", traits: "Reads power signatures and fault states. 18hr battery." },
  { name: "Emergency Patching Kit", category: "gear", subtype: "Tool", bonus: "+1d6 vs system failure", traits: "Rapid-seal foam, clamps, pressure tape. +1d6 to prevent immediate infrastructure collapse under time pressure." },
  { name: "Bypass Tools", category: "gear", subtype: "Tool", bonus: "+1d6 Infiltration", traits: "Lock picks, signal spoofer, short-range jammer, cloned access card template. Does not affect Critical or regulated systems." },
  { name: "Encrypted Data Chip", category: "gear", subtype: "Tool", bonus: "+1d6 Engineering", traits: "Pre-loaded schematics for common Periphery infrastructure: condensers, transit pylons, power nodes." },
  { name: "Salvage Pack", category: "gear", subtype: "Tool", bonus: "Required", traits: "Components for improvised repairs on non-standard systems. Required for Scavenge-adjacent tasks." },
  { name: "Medkit (Standard)", category: "gear", subtype: "Tool", bonus: "+1d6 Medicine", traits: "1 use. Treats W1 or W2 in the field, reducing penalties for the remainder of the scene. Does not restore Grit. Does not stabilize W3." },
  { name: "Medkit (Advanced)", category: "gear", subtype: "Tool", bonus: "+2d6 Medicine", traits: "1 use. Required to stabilize a W3 Mortal character in the field. Rare. Without one, Mortal characters require a settlement with medical facilities." },
  { name: "Signal Jammer", category: "gear", subtype: "Tool", bonus: "Special", traits: "Blocks comms and scanner reads in a 10-square radius. +1 Heat per scene active in a monitored region." },
  { name: "Grapple Rig", category: "gear", subtype: "Tool", bonus: "Narrative", traits: "Vertical movement on structures. Supports STR 20 load. Minor Action to deploy." },
  { name: "Breaching Charge", category: "gear", subtype: "Tool", bonus: "+3d6 Engineering", traits: "Single use. Destroys standard doors, locks, and light walls. +2 Heat and Pressure Track advance on use." },
  // ---- Gear and Equipment ----
  { name: "Caravan Papers (Falsified)", category: "gear", subtype: "Gear", bonus: "+1d6 Deception / Persuasion", traits: "At checkpoints and gates. Fails under formal verification." },
  { name: "Forged Credentials", category: "gear", subtype: "Gear", bonus: "+1d6 Deception", traits: "Single identity. Single-use under meaningful scrutiny." },
  { name: "Burner Credentials", category: "gear", subtype: "Gear", bonus: "+1d6 Deception", traits: "Two identities. Each single-use under scrutiny." },
  { name: "Safe House Key", category: "gear", subtype: "Gear", bonus: "Narrative", traits: "Pre-arranged location. 3 days provisions, a change of clothing. One use per settlement." },
  { name: "Reputation Token", category: "gear", subtype: "Gear", bonus: "+1d6 Intimidation", traits: "Recognized in specific Fringe communities. No effect outside that context." },
  { name: "Personal Communicator (Encrypted)", category: "gear", subtype: "Gear", bonus: "Narrative", traits: "Short-range secure comms. Settlement-scale range. Does not pass through monitored relay infrastructure." },
  { name: "Long-Range Communicator", category: "gear", subtype: "Gear", bonus: "Narrative", traits: "Region-scale range. Passes through relay infrastructure. Subject to CIA monitoring and interception." },
  { name: "Terrain Maps (Regional)", category: "gear", subtype: "Gear", bonus: "+1d6 Tracking / Navigation", traits: "Covers the Central Spine and surrounding regions. Does not cover hidden or classified locations." },
  { name: "Trade Goods (Mixed)", category: "gear", subtype: "Gear", bonus: "+1d6 Streetwise / Persuasion", traits: "Water filters, medical tape, working lighter. Exchange value for information or passage." },
  { name: "Drifter's Pack", category: "gear", subtype: "Gear", bonus: "Narrative", traits: "Ultralight carry. No movement penalty during chase, pursuit, or endurance checks." },
  { name: "Restraints (Standard)", category: "gear", subtype: "Gear", bonus: "Narrative", traits: "Binds wrists or ankles. STR check to break (opposed 2d6). Cutting tool required otherwise." },
  { name: "Void Suit (Partial)", category: "gear", subtype: "Gear", bonus: "Narrative", traits: "Sealed environment protection. 4hr air supply. -1d6 physical while worn. Required for vacuum or toxic atmosphere." },
  // ---- Environmental Survival Gear ----
  { name: "Survival Kit (Standard)", category: "gear", subtype: "Survival", bonus: "+1d6 Survival", traits: "Water filtration, shelter sheeting, fire tools, signal suppressor. Without it, harsh environment rolls suffer -1d6." },
  { name: "Survival Kit (Extended)", category: "gear", subtype: "Survival", bonus: "+2d6 Survival", traits: "Full kit plus radiation shielding, extended rations, emergency beacon. Covers extreme conditions including Southern Deep Desert." },
  { name: "Water Filtration Membrane", category: "gear", subtype: "Survival", bonus: "Narrative", traits: "Converts contaminated water to drinkable. 50 liters before replacement." },
  { name: "Radsuit Liner", category: "gear", subtype: "Survival", bonus: "Narrative", traits: "Radiation protection for 24hr continuous exposure in moderately contaminated zones. Single use." },
  { name: "Thermal Weave Cloak", category: "gear", subtype: "Survival", bonus: "+1d6 Stealth", traits: "Masks heat signature. Confuses thermal scanning. Ineffective against direct visual contact." },
  { name: "Sand Anchor", category: "gear", subtype: "Survival", bonus: "Narrative", traits: "Stakes and line system. Prevents displacement in high winds. Required for shelter setup on High Wastes Plateau." },
  { name: "Atmospheric Stabilizer (Personal)", category: "gear", subtype: "Survival", bonus: "Narrative", traits: "Compact unit worn on back. Extends breathable air range at Northern High Desert and Margin regions by 6hr. 3 charges." },
  { name: "Emergency Beacon", category: "gear", subtype: "Survival", bonus: "Narrative", traits: "Broadcasts location on Consensus Engine relay frequencies. Guarantees Engine awareness of position. High Heat cost in contested regions." },
  // ---- Consumables ----
  { name: "Stimulant Tab (Legal)", category: "gear", subtype: "Consumable", bonus: "+1d6 to one WIL-based roll", uses: "1", traits: "Side effects accumulate with repeated use at GM discretion." },
  { name: "Combat Stimulant", category: "gear", subtype: "Consumable", bonus: "Delays Wound penalties one scene. Apply in full at scene end.", uses: "1", traits: "Dependency risk with regular use." },
  { name: "Adrenaline Spike", category: "gear", subtype: "Consumable", bonus: "+1d6 all physical rolls for one scene. -1d6 WIL following scene.", uses: "1", traits: "Cannot be used on consecutive scenes." },
  { name: "Trauma Stimulant", category: "gear", subtype: "Consumable", bonus: "Restore 1d6 Grit immediately. Cannot exceed current Wound ceiling.", uses: "1", traits: "Injectable. Does not treat the Wound itself." },
  { name: "Adrenaline Flush", category: "gear", subtype: "Consumable", bonus: "Restore Grit to current Wound-adjusted maximum immediately.", uses: "1", traits: "Full reset to current ceiling. After scene ends: -1d6 WIL until rest." },
  { name: "Field Coagulant Spray", category: "gear", subtype: "Consumable", bonus: "Restore 1 Grit. No roll required.", uses: "2 per canister", traits: "Fast apply. Common at most Oasis settlements." },
  { name: "Coagulant Patch", category: "gear", subtype: "Consumable", bonus: "Prevents one Wound from advancing to next step. Apply on Wound.", uses: "1", traits: "Does not restore Grit. Does not remove Wound." },
  { name: "Pain Suppressant", category: "gear", subtype: "Consumable", bonus: "Removes Wound penalties for one scene. Wound still counts.", uses: "1", traits: "GM may require WIL check to avoid masking a Mortal wound." },
  { name: "Clarity Compound", category: "gear", subtype: "Consumable", bonus: "+1d6 INT-based rolls for one scene. Removes Disoriented immediately.", uses: "1", traits: "Legal. Common among Mechanic and Speaker archetypes." },
  { name: "Anti-Toxin", category: "gear", subtype: "Consumable", bonus: "Negates one poison or contamination effect.", uses: "1", traits: "Requires correct compound for toxin. Generic variant halves severity instead." },
  { name: "Ration Pack (Standard)", category: "gear", subtype: "Consumable", bonus: "Sustains one person one day.", uses: "3 per unit", traits: "Tasteless. Calorie-sufficient." },
  { name: "Ration Pack (Extended)", category: "gear", subtype: "Consumable", bonus: "Sustains one person three days.", uses: "1 per unit", traits: "Wanderer and field-operation standard." },
  { name: "Filtered Water Canteen", category: "gear", subtype: "Consumable", bonus: "2 liters clean water. Refillable with filtration.", uses: "Refillable", traits: "Essential on The Dry." },
  // ---- Black Market and Illegal Gear (generate Heat on acquisition, possession, and use) ----
  { name: "Ghost Kit", category: "gear", subtype: "Black Market", bonus: "+2d6 Stealth / Infiltration", acqHeat: "+1", traits: "Full signal-suppression suit. Defeats standard scanners. Detected by military-grade or Conclave monitoring." },
  { name: "Hollow Credentials", category: "gear", subtype: "Black Market", bonus: "+2d6 Deception", acqHeat: "+1", traits: "Multi-identity forged documentation. Survives formal verification once before burning." },
  { name: "Scrambler Round (Ammo)", category: "gear", subtype: "Black Market", bonus: "Weapon +1d6 vs electronic targets", acqHeat: "+1 per use", traits: "Disables cybernetics and electronic systems on hit. Illegal on all Spine Run settlements." },
  { name: "Dead Drop Cache", category: "gear", subtype: "Black Market", bonus: "Narrative", acqHeat: "+0", traits: "Pre-placed supply cache at agreed location. Contents negotiated separately with contact." },
  { name: "Black Market Medkit", category: "gear", subtype: "Black Market", bonus: "+2d6 Medicine", acqHeat: "+1", traits: "1 use. Military-grade stabilization. Treats W3 Mortal. Unlicensed. Flagged on any medical scan afterward." },
  { name: "Untraceable Sidearm", category: "weapon", subtype: "Black Market", bonus: "+1d6 Firearms", acqHeat: "+1", traits: "No serial data. No manufacture signature. Cannot be linked to owner." },
  { name: "Signal Ghost Device", category: "gear", subtype: "Black Market", bonus: "Narrative", acqHeat: "+2 per scene active", traits: "Feeds false location data to Engine monitoring. Detected on prolonged use. Single charge per day." },
  { name: "Inhibitor Patch", category: "gear", subtype: "Black Market", bonus: "Delays Spliced maintenance dependency 48hr", acqHeat: "+1", traits: "Allows Augmented characters to delay post-Wound repair requirement. Black market pharmaceutical." },
  { name: "CIA Intercept Decoder", category: "gear", subtype: "Black Market", bonus: "+2d6 Computers vs communications", acqHeat: "+2", traits: "Decodes CIA advisory traffic. Possession is grounds for immediate escalation in monitored regions." },
  { name: "Enforcement Override Chip", category: "gear", subtype: "Black Market", bonus: "+2d6 Infiltration vs regulated systems", acqHeat: "+2", traits: "Bypasses Regulated-tier security. Single use. Burns on detection. Conclave-origin." },
];

/** Posse-level vehicles and mounts. Tracked at the Posse with their own
 * Condition track; damage requires Engineering rather than Repair. */
export interface VehicleItem {
  name: string;
  capacity: string;
  speed: string;
  bonus: string;
  traits: string;
}
export const VEHICLES: VehicleItem[] = [
  { name: "Sand Runner (Light)", capacity: "2 crew", speed: "Fast", bonus: "+1d6 Drive", traits: "Open frame. No cover. Agile in open terrain. -1d6 Drive in urban or confined spaces." },
  { name: "Caravan Hauler", capacity: "8 crew + cargo", speed: "Slow", bonus: "+0 Drive", traits: "Enclosed cab provides cover. -2d6 Drive in pursuit or evasion. Full Posse cargo capacity." },
  { name: "Armored Transit Crawler", capacity: "6 crew", speed: "Slow", bonus: "+0 Drive", traits: "Full cover for passengers. -1d6 on incoming ranged vs occupants. Generates Heat in civilian zones." },
  { name: "Stripped Dirt Runner", capacity: "1-2 crew", speed: "Very Fast", bonus: "+2d6 Drive", traits: "No cargo. No cover. Built for speed and terrain. Worn typical. Breaks on a Catastrophic Failure Drive roll." },
  { name: "Salvage Rig", capacity: "4 crew + crane", speed: "Very Slow", bonus: "+1d6 Engineering / Scavenge", traits: "Mobile workshop with basic tool facilities. Cannot evade or pursue." },
  { name: "Draft Beast (Standard)", capacity: "1 rider + light load", speed: "Moderate", bonus: "+0 Wrangle / Ride", traits: "Common on The Dry. Low Heat profile. Cannot operate in extreme heat without Survival support." },
  { name: "Trained War Mount", capacity: "1 rider", speed: "Fast", bonus: "+1d6 Wrangle / Ride", traits: "Trained for combat noise. Rider gains +1d6 to mounted Melee. Rare and expensive." },
  { name: "Pack Animal", capacity: "Cargo only", speed: "Slow", bonus: "+0", traits: "4x carrying capacity of a single character. No rider." },
];

export const GEAR_SUBTYPES: GearSubtype[] = ["Sidearm", "Long Arm", "Heavy", "Melee", "Armor", "Tool", "Gear", "Survival", "Consumable", "Black Market"];

function gearId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/** Build a Gear instance (Functional) from a catalog template. */
export function gearFromCatalog(item: GearCatalogItem): Gear {
  const rating = item.category === "armor"
    ? (item.protection ?? "")
    : item.range
      ? `${item.range}${item.capacity ? ` · ${item.capacity}` : ""}`
      : item.uses
        ? `${item.uses} use`
        : item.subtype;
  return withGearCounters({
    id: gearId(),
    name: item.name,
    category: item.category,
    subtype: item.subtype,
    uses: item.uses,
    rating: rating || undefined,
    bonus: item.bonus || undefined,
    condition: "Functional",
    description: item.traits,
  });
}
