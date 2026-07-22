import type { Gear } from "@/content/schema/world";
import { withGearCounters } from "@/game/gear";

/**
 * Starting gear packages by role (Quickstart). Encoded as gear templates with
 * role-flavored descriptions; startingGearFor() stamps ids to make instances.
 * Consumables carry subtype/uses so the sheet's Use button works.
 */
type GearSpec = Omit<Gear, "id">;

export const STARTING_GEAR: Record<string, GearSpec[]> = {
  Gunman: [
    { name: "Service Pistol", category: "weapon", rating: "Medium · 12", bonus: "+1d6", condition: "Functional", description: "Reliable mid-range sidearm. Suppressor-compatible. 12 rounds standard load." },
    { name: "Bolt-Action Carbine", category: "weapon", rating: "Long · 10", bonus: "+2d6", condition: "Functional", description: "Long-range accuracy. Requires a Minor Action to cycle between shots." },
    { name: "Reinforced Duster", category: "armor", rating: "-1 Grit once per scene", condition: "Functional", description: "Treated composite-woven coat. Reduces incoming Grit damage by 1 once per scene before the Wound check. Does not stack." },
    { name: "Combat Blade", category: "weapon", rating: "Melee", bonus: "+0", condition: "Functional", description: "Heavy utility knife. Counts as proper equipment for Melee, removing untrained disadvantage." },
    { name: "Field Toolkit (Basic)", category: "gear", subtype: "Tool", bonus: "Required", condition: "Functional", description: "Cleaning kit, basic tools, spare parts for standard firearms. Required for field maintenance on personal weapons." },
    { name: "Caravan Papers (Falsified)", category: "gear", bonus: "+1d6 Deception / Persuasion", condition: "Falsified", description: "Pass checkpoints and settlement gates. Scrutiny beyond a routine check exposes them." },
    { name: "3 Days Rations + Water Canteen", category: "gear", subtype: "Consumable", uses: "3 days", condition: "Functional", description: "Sufficient for short-range operations without resupply." },
  ],
  Mechanic: [
    { name: "Modular Tool Rig", category: "gear", subtype: "Tool", bonus: "+1d6 Repair / Engineering", condition: "Functional", description: "Wearable harness with integrated tool mounts. Counts as a full toolkit for all field work." },
    { name: "Diagnostic Scanner", category: "gear", subtype: "Tool", bonus: "+1d6 Deduction / Computers", condition: "Functional", description: "Reads power signatures, outputs, and fault states. ~18hr battery." },
    { name: "Salvage Pack", category: "gear", subtype: "Tool", bonus: "Required", condition: "Functional", description: "Scavenged components: wiring, connectors, fittings, sealant. Required for improvised repairs on non-standard systems." },
    { name: "Compact Sidearm", category: "weapon", rating: "Close · 6", bonus: "+0", condition: "Functional", description: "Short-barreled pistol. A wrench does not stop a person with a weapon. 6-round capacity." },
    { name: "Emergency Patching Kit", category: "gear", subtype: "Tool", bonus: "+1d6 vs system failure", condition: "Functional", description: "Rapid-seal foam, clamps, tape rated for pressure systems. Prevents immediate failure under time pressure." },
    { name: "Encrypted Data Chip", category: "gear", subtype: "Tool", bonus: "+1d6 Engineering", condition: "Functional", description: "Pre-loaded schematics for common Periphery infrastructure: condensers, transit pylons, power nodes." },
    { name: "3 Days Rations + Water Canteen", category: "gear", subtype: "Consumable", uses: "3 days", condition: "Functional", description: "Standard field provisions." },
  ],
  Wanderer: [
    { name: "Drifter's Pack", category: "gear", bonus: "Narrative", condition: "Functional", description: "Ultralight carry system. No movement penalty during chase, pursuit, or endurance march checks." },
    { name: "Hunting Rifle (Worn)", category: "weapon", rating: "Long · 8", bonus: "+1d6", condition: "Worn", description: "Long-range weapon, clearly used but well-maintained. Suppressor mount present. 8-round capacity." },
    { name: "Survival Kit", category: "gear", subtype: "Survival", bonus: "+1d6 Survival", condition: "Functional", description: "Filtration membrane, shelter sheeting, fire tools, signal suppressor. Without it, harsh environment rolls are at -1d6." },
    { name: "Terrain Maps (Regional)", category: "gear", bonus: "+1d6 Tracking / Navigation", condition: "Functional", description: "Hand-annotated maps of the Central Spine and surrounding regions." },
    { name: "Weathered Knife", category: "weapon", rating: "Melee", bonus: "+0", condition: "Functional", description: "Long single-edge blade. A tool first, a weapon second. Has never let you down." },
    { name: "Trade Goods (Mixed)", category: "gear", bonus: "+1d6 Streetwise / Persuasion", condition: "Functional", description: "Clean water filters, sealed medical tape, a working lighter. Exchange value for information or passage." },
    { name: "5 Days Rations (Compressed)", category: "gear", subtype: "Consumable", uses: "5 days", condition: "Functional", description: "Dense, tasteless, calorie-sufficient. You have eaten worse." },
  ],
  Speaker: [
    { name: "Tailored Coat (Composite-Lined)", category: "gear", bonus: "+1d6 Charm / Persuasion (formal)", condition: "Functional", description: "Reads as civilian wealth without advertising it. Conceals a sidearm at standard inspection." },
    { name: "Concealable Pistol", category: "weapon", rating: "Close · 5", bonus: "+0", condition: "Functional", description: "Small-frame, low-profile sidearm. Passes casual inspection if the coat is on. 5-round capacity." },
    { name: "Negotiation Files", category: "gear", bonus: "+1d6 Persuasion / Leadership", condition: "Functional", description: "Contracts, precedents, faction dispute records, caravan agreements. When the documentation is directly relevant." },
    { name: "Personal Communicator (Encrypted)", category: "gear", bonus: "Narrative", condition: "Functional", description: "Short-range secure comms with known parties, off monitored public channels." },
    { name: "Forged Credentials", category: "gear", bonus: "+1d6 Deception", condition: "Falsified", description: "A plausible professional identity of your choice. Holds below formal verification." },
    { name: "Stimulant Tabs (x4)", category: "gear", subtype: "Consumable", uses: "4", bonus: "+1d6 to one WIL-based roll", condition: "Functional", description: "Legal-grade focus compounds. Four uses. Side effects accumulate with repeated use at GM discretion." },
    { name: "3 Days Rations + Filtered Water", category: "gear", subtype: "Consumable", uses: "3 days", condition: "Functional", description: "You eat what is available. You drink what is clean." },
  ],
  Outlaw: [
    { name: "Suppressed Sidearm", category: "weapon", rating: "Close · 10", bonus: "+1d6", condition: "Functional", description: "Mid-frame pistol with integrated suppressor. Reduces Heat by 1 on successful attacks from stealth or concealment. 10-round capacity." },
    { name: "Compact Submachine Gun (Folded)", category: "weapon", rating: "Close · 25", bonus: "+1d6", condition: "Functional", description: "High rate of fire, short range. +1 Heat when used in populated or infrastructure-adjacent areas. 25-round magazine." },
    { name: "Infiltration Rig", category: "gear", bonus: "+1d6 Stealth", condition: "Functional", description: "Dark-fabric layered clothing with signal-dampening panels. Does not function as armor." },
    { name: "Bypass Tools", category: "gear", subtype: "Tool", bonus: "+1d6 Infiltration", condition: "Functional", description: "Lock picks, signal spoofers, a cloned access card template, a short-range jammer. Does not affect Critical or regulated systems." },
    { name: "Safe House Key", category: "gear", bonus: "Narrative", condition: "Functional", description: "Access to a pre-arranged location outside the Inner City. 3 days of provisions and a change of clothing. One guaranteed use per settlement." },
    { name: "Burner Credentials (x2)", category: "gear", subtype: "Consumable", uses: "2", bonus: "+1d6 Deception", condition: "Falsified", description: "Two minimal-documentation identities. Each single-use under meaningful scrutiny." },
    { name: "3 Days Rations (No Markings)", category: "gear", subtype: "Consumable", uses: "3 days", condition: "Functional", description: "Unbranded, untraceable. As intended." },
  ],
  Pugilist: [
    { name: "Reinforced Gauntlets", category: "weapon", rating: "Melee", bonus: "+1d6", condition: "Functional", description: "Heavy-knuckle work gloves with composite striking surface. Reduces hand injury against armored targets." },
    { name: "Heavy Sidearm", category: "weapon", rating: "Medium · 6", bonus: "+1d6 Intimidation when drawn", condition: "Functional", description: "Large-frame revolver. Loud. Reliable. No Firearms modifier (functional but not the point). 6-round capacity." },
    { name: "Trauma Plate Vest", category: "armor", rating: "-1 Grit, first Wound check each combat", condition: "Functional", description: "Rigid front and back panels over a soft carrier. Reduces movement by 1m." },
    { name: "Combat Stimulant (x2)", category: "gear", subtype: "Consumable", uses: "2", bonus: "Delays Wound penalties one scene", condition: "Functional", description: "Penalties apply in full at scene end. Two uses. Dependency risk with regular use at GM discretion." },
    { name: "Work Belt (Loaded)", category: "gear", bonus: "Narrative", condition: "Functional", description: "Short-handled tool usable as a bludgeon, a folding knife, restraints, and a basic first aid pouch. Everything on it has a purpose." },
    { name: "Reputation Token", category: "gear", bonus: "+1d6 Intimidation", condition: "Functional", description: "A marker recognized in specific Fringe communities. Where its meaning is recognized." },
    { name: "3 Days Rations + Water Canteen", category: "gear", subtype: "Consumable", uses: "3 days", condition: "Functional", description: "Standard. You burn more calories than most." },
  ],
};

function gearId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/** Instantiate a role's starting gear package (fresh ids). */
export function startingGearFor(role: string): Gear[] {
  return (STARTING_GEAR[role] ?? []).map((g) => withGearCounters({ ...g, id: gearId() }));
}
