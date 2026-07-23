import { describe, it, expect } from "vitest";
import { unlockedPrimaryTiers, unlockedSecondaryTiers, unlockedMutationTiers, mutationRoles } from "./loadout";

describe("loadout slot activation", () => {
  it("unlocks primary tiers at 10 / 20 / 30", () => {
    expect(unlockedPrimaryTiers(9).map((t) => t.tier)).toEqual([]);
    expect(unlockedPrimaryTiers(10).map((t) => t.tier)).toEqual(["Established"]);
    expect(unlockedPrimaryTiers(20).map((t) => t.tier)).toEqual(["Established", "Vector"]);
    expect(unlockedPrimaryTiers(30).map((t) => t.tier)).toEqual(["Established", "Vector", "Symbol"]);
  });

  it("unlocks secondary tiers at 5 / 15 / 25", () => {
    expect(unlockedSecondaryTiers(4).map((t) => t.tier)).toEqual([]);
    expect(unlockedSecondaryTiers(5).map((t) => t.tier)).toEqual(["Emergent"]);
    expect(unlockedSecondaryTiers(25).map((t) => t.tier)).toEqual(["Emergent", "Established", "Vector"]);
  });

  it("unlocks mutations at 20 (Minor) and 30 (Major)", () => {
    expect(unlockedMutationTiers(19).map((t) => t.tier)).toEqual([]);
    expect(unlockedMutationTiers(20).map((t) => t.tier)).toEqual(["Minor"]);
    expect(unlockedMutationTiers(30).map((t) => t.tier)).toEqual(["Minor", "Major"]);
  });

  it("lists every role that has earned a mutation", () => {
    const roles = mutationRoles({ Gunman: 30, Outlaw: 22, Speaker: 10 });
    expect(roles.map((r) => r.role).sort()).toEqual(["Gunman", "Outlaw"]);
    expect(roles.find((r) => r.role === "Gunman")!.tiers.map((t) => t.tier)).toEqual(["Minor", "Major"]);
    expect(roles.find((r) => r.role === "Outlaw")!.tiers.map((t) => t.tier)).toEqual(["Minor"]);
  });
});
