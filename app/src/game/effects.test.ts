import { describe, it, expect } from "vitest";
import type { Gear } from "@/content/schema/world";
import { effectFromConsumable, rollEffectBonus } from "./effects";

function gear(p: Partial<Gear>): Gear {
  return { id: "g", name: "x", condition: "Functional", ...p } as Gear;
}

describe("effectFromConsumable", () => {
  it("primes a single-use WIL buff from stimulant tabs", () => {
    const e = effectFromConsumable(gear({ subtype: "Consumable", name: "Stimulant Tabs", bonus: "+1d6 to one WIL-based roll" }));
    expect(e).not.toBeNull();
    expect(e!.bonus).toBe(1);
    expect(e!.chars).toEqual(["WIL"]);
    expect(e!.consumeOnUse).toBe(true);
  });

  it("makes a scene-long INT buff persist", () => {
    const e = effectFromConsumable(gear({ subtype: "Consumable", name: "Clarity Compound", bonus: "+1d6 INT-based rolls for one scene" }));
    expect(e!.consumeOnUse).toBe(false);
    expect(e!.chars).toEqual(["INT"]);
  });

  it("expands 'physical' to STR and AGI", () => {
    const e = effectFromConsumable(gear({ subtype: "Consumable", name: "Adrenaline Spike", bonus: "+1d6 all physical rolls for one scene" }));
    expect(e!.chars.sort()).toEqual(["AGI", "STR"]);
  });

  it("ignores non-buff consumables and non-consumables", () => {
    expect(effectFromConsumable(gear({ subtype: "Consumable", name: "Ration", bonus: "Sustains one person one day." }))).toBeNull();
    expect(effectFromConsumable(gear({ subtype: "Consumable", name: "Trauma Stimulant", bonus: "Restore 1d6 Grit immediately." }))).toBeNull();
    expect(effectFromConsumable(gear({ subtype: "Tool", name: "Rig", bonus: "+1d6 Repair" }))).toBeNull();
  });
});

describe("rollEffectBonus", () => {
  const wil = { id: "e1", source: "Tabs", bonus: 1, chars: ["WIL" as const], consumeOnUse: true, label: "+1d6 WIL" };
  const scene = { id: "e2", source: "Clarity", bonus: 1, chars: ["INT" as const], consumeOnUse: false, label: "+1d6 INT (scene)" };

  it("adds matching bonuses and only spends single-use ones", () => {
    const r = rollEffectBonus([wil, scene], "WIL");
    expect(r.bonus).toBe(1);
    expect(r.consumeIds).toEqual(["e1"]);
  });

  it("applies a scene effect without consuming it", () => {
    const r = rollEffectBonus([wil, scene], "INT");
    expect(r.bonus).toBe(1);
    expect(r.consumeIds).toEqual([]);
  });

  it("contributes nothing to an unrelated Characteristic", () => {
    expect(rollEffectBonus([wil, scene], "STR")).toEqual({ bonus: 0, consumeIds: [] });
  });
});
