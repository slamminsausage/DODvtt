import type { GearCategory } from "../schema/world";
import type { Gear } from "../schema/world";

/**
 * Gear Reference catalog (Quickstart). Each item is a template; adding one to a
 * Gunslinger creates a Gear instance at Functional condition. Bonus is free text
 * (e.g. "+1d6", "Required", "Narrative"). Weapons carry range/capacity; armor
 * carries protection. Traits hold the rules text.
 */
export type GearSubtype = "Sidearm" | "Long Arm" | "Heavy" | "Melee" | "Armor" | "Tool" | "Gear";

export interface GearCatalogItem {
  name: string;
  category: GearCategory;
  subtype: GearSubtype;
  bonus: string;
  range?: string;
  capacity?: string;
  protection?: string;
  traits: string;
}

export const GEAR_CATALOG: GearCatalogItem[] = [
  // ---- Sidearms ----
  { name: "Hold-Out Pistol", category: "weapon", subtype: "Sidearm", bonus: "+0", range: "Close", capacity: "4", traits: "Concealable. Passes all but dedicated searches." },
  { name: "Compact Pistol", category: "weapon", subtype: "Sidearm", bonus: "+1d6", range: "Close", capacity: "5", traits: "Concealable at standard inspection." },
  { name: "Service Pistol", category: "weapon", subtype: "Sidearm", bonus: "+1d6", range: "Medium", capacity: "12", traits: "Suppressor-compatible. Reliable in all conditions." },
  { name: "Heavy Revolver", category: "weapon", subtype: "Sidearm", bonus: "+1d6", range: "Medium", capacity: "6", traits: "+1d6 Intimidation when visibly drawn. Loud. Cannot be suppressed." },
  { name: "Suppressed Sidearm", category: "weapon", subtype: "Sidearm", bonus: "+1d6", range: "Close", capacity: "10", traits: "Reduces Heat by 1 on attacks made from stealth or concealment." },
  { name: "Dueling Pistol", category: "weapon", subtype: "Sidearm", bonus: "+2d6", range: "Medium", capacity: "1", traits: "Single shot. +1d6 if Aim action taken first. Reload costs a full Minor Action." },
  // ---- Long Arms ----
  { name: "Hunting Rifle", category: "weapon", subtype: "Long Arm", bonus: "+1d6", range: "Long", capacity: "8", traits: "Suppressor mount present. Worn condition typical on The Dry." },
  { name: "Bolt-Action Carbine", category: "weapon", subtype: "Long Arm", bonus: "+2d6", range: "Long", capacity: "10", traits: "Requires Minor Action to cycle between shots." },
  { name: "Semi-Auto Rifle", category: "weapon", subtype: "Long Arm", bonus: "+1d6", range: "Long", capacity: "20", traits: "No cycling penalty. +1 Heat if fired in populated areas." },
  { name: "Designated Marksman Rifle", category: "weapon", subtype: "Long Arm", bonus: "+2d6", range: "Extreme", capacity: "8", traits: "+1d6 when Aim action used. Requires bipod or surface for Extreme range bonus." },
  { name: "Scattergun", category: "weapon", subtype: "Long Arm", bonus: "+2d6", range: "Close", capacity: "6", traits: "Drops to +0 at Medium. Cannot be used at Long." },
  { name: "Compact Submachine Gun", category: "weapon", subtype: "Long Arm", bonus: "+1d6", range: "Close", capacity: "25", traits: "+1d6 in close-quarters. +1 Heat in infrastructure-adjacent areas." },
  // ---- Heavy / Crew-Served ----
  { name: "Support Autogun", category: "weapon", subtype: "Heavy", bonus: "+2d6", range: "Medium", capacity: "100-belt", traits: "Suppression: targets in area must pass WIL check or go Full Defense. Setup costs Minor Action." },
  { name: "Anti-Material Rifle", category: "weapon", subtype: "Heavy", bonus: "+3d6", range: "Extreme", capacity: "5", traits: "Ignores standard cover bonus. Penetrates light vehicle armor. Reload costs full turn." },
  { name: "Grenade Launcher", category: "weapon", subtype: "Heavy", bonus: "+2d6", range: "Medium", capacity: "6", traits: "Area effect: all targets within 2 squares of impact take full damage. +3 Heat per use." },
  { name: "Plasma Cutter (Weaponized)", category: "weapon", subtype: "Heavy", bonus: "+2d6", range: "Close", capacity: "8 charges", traits: "Ignores armor. Damages infrastructure. +2 Heat and Pressure Track advance on infrastructure damage." },
  { name: "Crew-Served Turret", category: "weapon", subtype: "Heavy", bonus: "+3d6", range: "Long", capacity: "Mounted", traits: "Requires mounting point and second operator to reload. Cannot move in combat. Intervention-level Heat if used publicly." },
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
];

export const GEAR_SUBTYPES: GearSubtype[] = ["Sidearm", "Long Arm", "Heavy", "Melee", "Armor", "Tool", "Gear"];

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
      : item.subtype;
  return {
    id: gearId(),
    name: item.name,
    category: item.category,
    rating: rating || undefined,
    bonus: item.bonus || undefined,
    condition: "Functional",
    description: item.traits,
  };
}
