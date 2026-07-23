import { describe, it, expect } from "vitest";
import type { Gear } from "@/content/schema/world";
import {
  parseLeadingInt, weaponCapacity, usesCount, withGearCounters,
  fireWeapon, reloadWeapon, spendUse, parseBonus, rollContribution,
  spendAmmo, weaponFireModes, canFire, weaponAttack, isMelee,
  tracksArmorDur, absorbHit, dropCondition,
} from "./gear";

const SKILLS = ["Firearms", "Repair", "Engineering", "Deception", "Persuasion", "Intimidation", "Stealth", "Infiltration", "Medicine"];

function gear(p: Partial<Gear>): Gear {
  return { id: "g1", name: "x", condition: "Functional", ...p } as Gear;
}

describe("gear parsing", () => {
  it("parses leading integers from labels", () => {
    expect(parseLeadingInt("Medium · 12")).toBe(12);
    expect(parseLeadingInt("3 days")).toBe(3);
    expect(parseLeadingInt("100-belt")).toBe(100);
    expect(parseLeadingInt("Refillable")).toBeNull();
    expect(parseLeadingInt(undefined)).toBeNull();
  });

  it("reads weapon capacity from the rating tail", () => {
    expect(weaponCapacity(gear({ category: "weapon", rating: "Medium · 12" }))).toBe(12);
    expect(weaponCapacity(gear({ category: "weapon", rating: "Melee" }))).toBeNull();
    expect(weaponCapacity(gear({ category: "gear", rating: "Close · 6" }))).toBeNull();
  });

  it("reads supply charges from the uses label (non-weapons)", () => {
    expect(usesCount(gear({ category: "gear", uses: "3 days" }))).toBe(3);
    expect(usesCount(gear({ category: "gear", uses: "Refillable" }))).toBeNull();
    expect(usesCount(gear({ category: "weapon", uses: "5" }))).toBeNull();
  });
});

describe("counter initialization", () => {
  it("stamps ammo on a weapon with numeric capacity", () => {
    const g = withGearCounters(gear({ category: "weapon", rating: "Medium · 12", bonus: "+1d6" }));
    expect(g.ammoMax).toBe(12);
    expect(g.ammo).toBe(12);
  });

  it("stamps usesRemaining on a multi-use supply", () => {
    const g = withGearCounters(gear({ category: "gear", subtype: "Consumable", uses: "4" }));
    expect(g.usesRemaining).toBe(4);
  });

  it("is idempotent and preserves partial counters", () => {
    const once = withGearCounters(gear({ category: "weapon", rating: "Long · 10" }));
    const fired = fireWeapon(once);
    const twice = withGearCounters(fired);
    expect(twice.ammo).toBe(9); // not reset to max
    expect(twice.ammoMax).toBe(10);
  });
});

describe("consumption", () => {
  it("fires down to empty and no further", () => {
    let g = withGearCounters(gear({ category: "weapon", rating: "Medium · 1" }));
    g = fireWeapon(g);
    expect(g.ammo).toBe(0);
    g = fireWeapon(g); // empty
    expect(g.ammo).toBe(0);
  });

  it("reloads to full", () => {
    let g = withGearCounters(gear({ category: "weapon", rating: "Medium · 6" }));
    g = fireWeapon(fireWeapon(g));
    expect(g.ammo).toBe(4);
    expect(reloadWeapon(g).ammo).toBe(6);
  });

  it("spends supply charges down to zero", () => {
    let g = withGearCounters(gear({ category: "gear", uses: "3 days" }));
    g = spendUse(g);
    expect(g.usesRemaining).toBe(2);
    g = spendUse(spendUse(spendUse(g)));
    expect(g.usesRemaining).toBe(0);
  });
});

describe("roll contribution", () => {
  it("applies an unconditional weapon bonus to any use", () => {
    const c = rollContribution(gear({ category: "weapon", bonus: "+2d6" }), "Firearms", SKILLS);
    expect(c.dice).toBe(2);
    expect(c.applies).toBe(true);
    expect(c.conditional).toBe(false);
  });

  it("gates a tool bonus on its named skill", () => {
    const rig = gear({ category: "gear", bonus: "+1d6 Repair / Engineering" });
    expect(rollContribution(rig, "Repair", SKILLS).dice).toBe(1);
    expect(rollContribution(rig, "Firearms", SKILLS).applies).toBe(false);
    expect(rollContribution(rig, "Firearms", SKILLS).dice).toBe(0);
  });

  it("treats a non-skill qualifier as unconditional", () => {
    const kit = gear({ category: "gear", bonus: "+1d6 vs system failure" });
    const c = rollContribution(kit, "Engineering", SKILLS);
    expect(c.conditional).toBe(false);
    expect(c.dice).toBe(1);
  });

  it("shaves a die when Worn and blocks Damaged/Broken", () => {
    expect(rollContribution(gear({ category: "weapon", bonus: "+2d6", condition: "Worn" }), "Firearms", SKILLS).dice).toBe(1);
    const broken = rollContribution(gear({ category: "weapon", bonus: "+2d6", condition: "Broken" }), "Firearms", SKILLS);
    expect(broken.applies).toBe(false);
    expect(broken.unusable).toBe(true);
  });

  it("parses bonus dice and conditions", () => {
    expect(parseBonus("+1d6", SKILLS)).toEqual({ dice: 1, conditions: [] });
    expect(parseBonus("Required", SKILLS)).toEqual({ dice: 0, conditions: [] });
    expect(parseBonus("+2d6 Stealth / Infiltration", SKILLS).conditions).toEqual(["Stealth", "Infiltration"]);
  });
});

describe("fire modes", () => {
  const pistol = withGearCounters(gear({ category: "weapon", rating: "Medium · 6", bonus: "+1d6", description: "Reliable." }));
  const smg = withGearCounters(gear({ category: "weapon", rating: "Close · 6", bonus: "+1d6", description: "Burst, Suppressive, Loud." }));
  const blade = gear({ category: "weapon", rating: "Melee", bonus: "+0" });

  it("gives a single Fire mode to an ordinary firearm", () => {
    const modes = weaponFireModes(pistol);
    expect(modes.map((m) => m.name)).toEqual(["Fire"]);
    expect(modes[0].ammoCost).toBe(1);
  });

  it("adds a Burst mode (2 rounds, +1d6) to a Burst weapon", () => {
    const modes = weaponFireModes(smg);
    const burst = modes.find((m) => m.name === "Burst")!;
    expect(burst.ammoCost).toBe(2);
    expect(burst.bonusDice).toBe(1);
  });

  it("adds a Suppressive mode (2 rounds, no damage) to a Suppressive weapon", () => {
    const modes = weaponFireModes(smg);
    expect(modes.map((m) => m.name)).toEqual(["Fire", "Burst", "Suppressive"]);
    const supp = modes.find((m) => m.name === "Suppressive")!;
    expect(supp.ammoCost).toBe(2);
    expect(supp.bonusDice).toBe(0);
    expect(supp.suppressive).toBe(true);
  });

  it("omits Suppressive when the weapon lacks the trait", () => {
    expect(weaponFireModes(pistol).some((m) => m.suppressive)).toBe(false);
  });

  it("melee weapons Strike for no ammo", () => {
    expect(isMelee(blade)).toBe(true);
    const modes = weaponFireModes(blade);
    expect(modes).toEqual([{ name: "Strike", ammoCost: 0, bonusDice: 0 }]);
    expect(weaponAttack(blade)).toEqual({ char: "STR", skill: "Melee" });
    expect(weaponAttack(pistol)).toEqual({ char: "AGI", skill: "Firearms" });
  });

  it("gates Burst on having enough rounds", () => {
    const modes = weaponFireModes(smg);
    const burst = modes.find((m) => m.name === "Burst")!;
    const low = spendAmmo(smg, 5); // 1 round left
    expect(low.ammo).toBe(1);
    expect(canFire(low, burst)).toBe(false);
    expect(canFire(low, modes[0])).toBe(true); // single fire still ok
  });

  it("spendAmmo never drops below zero", () => {
    expect(spendAmmo(pistol, 99).ammo).toBe(0);
  });
});

describe("armor durability", () => {
  const vest = withGearCounters(gear({ category: "armor", name: "Trauma Plate Vest", armorDurMax: 3 }));

  it("backfills current durability from the max", () => {
    expect(tracksArmorDur(vest)).toBe(true);
    expect(vest.armorDur).toBe(3);
  });

  it("does not track durability without a max", () => {
    expect(tracksArmorDur(gear({ category: "armor", name: "Rag" }))).toBe(false);
    expect(tracksArmorDur(gear({ category: "weapon", armorDurMax: 3 }))).toBe(false);
  });

  it("spends one durability per absorbed hit", () => {
    const hit = absorbHit(vest);
    expect(hit.armorDur).toBe(2);
    expect(hit.condition).toBe("Functional");
  });

  it("drops a condition state and refills at zero", () => {
    const worn = absorbHit({ ...vest, armorDur: 1 });
    expect(worn.condition).toBe("Worn");
    expect(worn.armorDur).toBe(3); // refilled
  });

  it("cannot absorb once Damaged or Broken", () => {
    const damaged = { ...vest, condition: "Damaged" as const, armorDur: 2 };
    expect(absorbHit(damaged)).toEqual(damaged);
  });

  it("walks the condition ladder without passing Broken", () => {
    expect(dropCondition("Functional")).toBe("Worn");
    expect(dropCondition("Worn")).toBe("Damaged");
    expect(dropCondition("Damaged")).toBe("Broken");
    expect(dropCondition("Broken")).toBe("Broken");
  });
});
