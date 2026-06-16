import { describe, it, expect } from "vitest";
import { SKILLS } from "./skills";
import { LINEAGES } from "./lineages";
import { BACKGROUND_NAMES, rollName } from "./names";

describe("seeded content", () => {
  it("provides a d100 background name table, and rollName stays in range", () => {
    expect(BACKGROUND_NAMES).toHaveLength(100);
    expect(new Set(BACKGROUND_NAMES).size).toBe(100); // no duplicates
    for (let i = 0; i < 50; i++) expect(BACKGROUND_NAMES).toContain(rollName());
  });

  it("every skill carries a governing characteristic and a description", () => {
    expect(SKILLS).toHaveLength(36);
    for (const s of SKILLS) {
      expect(s.characteristic).toBeTruthy();
      expect((s.description ?? "").length).toBeGreaterThan(0);
    }
  });

  it("every lineage has an origin, trait, and flaw", () => {
    expect(LINEAGES).toHaveLength(6);
    for (const l of LINEAGES) {
      expect(l.origin && l.origin.length).toBeTruthy();
      expect(l.trait.length).toBeGreaterThan(0);
      expect(l.flaw.length).toBeGreaterThan(0);
    }
  });
});
