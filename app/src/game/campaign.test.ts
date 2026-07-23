import { describe, it, expect } from "vitest";
import {
  SETTLEMENT_SCALES, FACTION_SCALES, FACTION_RELATIONSHIPS, ESSENTIAL_SYSTEMS,
  SETTLEMENT_SCALE_BY_ID, FACTION_SCALE_BY_ID, relationshipTone, newSettlement, newFaction,
} from "./campaign";

describe("campaign scales and relationships", () => {
  it("lists the five settlement scales and four faction scales", () => {
    expect(SETTLEMENT_SCALES.map((s) => s.id)).toEqual(["outpost", "hamlet", "town", "city", "hub"]);
    expect(FACTION_SCALES.map((s) => s.id)).toEqual(["local", "regional", "planetary", "reach"]);
  });

  it("orders relationships warmest to coldest with distinct tones", () => {
    expect(FACTION_RELATIONSHIPS[0].id).toBe("allied");
    expect(FACTION_RELATIONSHIPS[FACTION_RELATIONSHIPS.length - 1].id).toBe("conflict");
    expect(new Set(FACTION_RELATIONSHIPS.map((r) => r.id)).size).toBe(6);
  });

  it("offers the ten essential systems", () => {
    expect(ESSENTIAL_SYSTEMS).toHaveLength(10);
    expect(ESSENTIAL_SYSTEMS).toContain("Water");
    expect(ESSENTIAL_SYSTEMS).toContain("Trade access");
  });

  it("indexes scales and resolves relationship tone", () => {
    expect(SETTLEMENT_SCALE_BY_ID.hub.label).toBe("Regional Hub");
    expect(FACTION_SCALE_BY_ID.reach.label).toBe("Reach-wide");
    expect(relationshipTone("hostile")).toBe("danger");
    expect(relationshipTone("allied")).toBe("ok");
  });

  it("builds blank records with overridable seeds", () => {
    const s = newSettlement("s1", { name: "Kestrel", scale: "hub" });
    expect(s).toMatchObject({ id: "s1", name: "Kestrel", scale: "hub", systems: [] });
    const f = newFaction("f1", { name: "Sheriff", relationship: "transactional" });
    expect(f).toMatchObject({ id: "f1", name: "Sheriff", scale: "local", relationship: "transactional" });
  });
});
