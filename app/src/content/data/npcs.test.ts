import { describe, it, expect } from "vitest";
import { NPC_PROFILES, NPC_BY_ID, removalThreshold } from "./npcs";

describe("opposition bestiary", () => {
  it("provides ready profiles across all three tiers plus creatures and machines", () => {
    expect(NPC_PROFILES.length).toBeGreaterThanOrEqual(15);
    for (const t of [1, 2, 3] as const) {
      expect(NPC_PROFILES.some((n) => n.tier === t), `tier ${t}`).toBe(true);
    }
    expect(NPC_PROFILES.some((n) => n.kind === "creature")).toBe(true);
    expect(NPC_PROFILES.some((n) => n.kind === "machine")).toBe(true);
  });

  it("every profile is well-formed and instantiable", () => {
    const ids = new Set<string>();
    for (const n of NPC_PROFILES) {
      expect(ids.has(n.id), `duplicate ${n.id}`).toBe(false);
      ids.add(n.id);
      expect(n.name.length).toBeGreaterThan(0);
      expect(n.grit).toBeGreaterThan(0);
      expect(n.init).toBeGreaterThan(0);
      expect(n.pools.length).toBeGreaterThan(0);
      expect(NPC_BY_ID[n.id]).toBe(n);
    }
  });

  it("tier sets the removal threshold: 1 / 2 / 3 Wounds", () => {
    expect(removalThreshold(1)).toBe(1);
    expect(removalThreshold(2)).toBe(2);
    expect(removalThreshold(3)).toBe(3);
    expect(removalThreshold(undefined)).toBe(3); // PCs and quick NPCs
  });
});
