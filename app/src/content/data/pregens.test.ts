import { describe, it, expect } from "vitest";
import { PREGENS } from "./pregens";
import { tracksAmmo, tracksUses } from "@/game/gear";

describe("pregen gear counters", () => {
  it("gives every pregen at least one ammo-tracked weapon and one supply charge", () => {
    expect(PREGENS.length).toBe(6);
    for (const pc of PREGENS) {
      const weapons = pc.gear.filter((g) => (g.category ?? "gear") === "weapon");
      // Every ranged weapon (has a numeric capacity in its rating) tracks ammo.
      const ranged = weapons.filter((g) => tracksAmmo(g));
      expect(ranged.length, `${pc.name} ranged weapons`).toBeGreaterThan(0);
      for (const w of ranged) {
        expect(w.ammo).toBe(w.ammoMax);
        expect(w.ammoMax).toBeGreaterThan(0);
      }
      // Rations/doses track finite uses.
      const supplies = pc.gear.filter((g) => tracksUses(g));
      expect(supplies.length, `${pc.name} supplies`).toBeGreaterThan(0);
      for (const s of supplies) expect(s.usesRemaining).toBeGreaterThan(0);
    }
  });

  it("melee weapons carry no ammo track", () => {
    for (const pc of PREGENS) {
      for (const g of pc.gear) {
        if ((g.rating ?? "") === "Melee") expect(tracksAmmo(g)).toBe(false);
      }
    }
  });
});
