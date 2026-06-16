import { describe, it, expect } from "vitest";
import { SKILLS } from "./skills";
import { LINEAGES } from "./lineages";
import { BACKGROUND_NAMES, rollName } from "./names";
import { ROLE_PACKAGES } from "./roles";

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

  it("each of the six roles has six proficient skills that exist", () => {
    const names = new Set(SKILLS.map((s) => s.name));
    expect(ROLE_PACKAGES).toHaveLength(6);
    for (const r of ROLE_PACKAGES) {
      expect(r.skills).toHaveLength(6);
      for (const s of r.skills) expect(names).toContain(s);
    }
  });

  it("every adjacency points at a real skill", () => {
    const names = new Set(SKILLS.map((s) => s.name));
    for (const s of SKILLS) {
      for (const a of s.adjacent ?? []) expect(names).toContain(a);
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
