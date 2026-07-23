import { describe, it, expect } from "vitest";
import { SKILLS } from "./skills";
import { LINEAGES } from "./lineages";
import { BACKGROUND_NAMES, rollName } from "./names";
import { ROLE_PACKAGES } from "./roles";
import { GEAR_CATALOG, gearFromCatalog } from "./gear";
import { LOADOUTS } from "./perks";
import { STARTING_GEAR, startingGearFor } from "./startingGear";
import { CODEX } from "./codex";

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

  it("codex chapters split into mechanics and lore sections", () => {
    const sections = new Set(CODEX.chapters.map((c) => c.section));
    expect(sections.has("mechanics")).toBe(true);
    expect(sections.has("lore")).toBe(true);
    expect(CODEX.chapters.every((c) => c.section === "mechanics" || c.section === "lore")).toBe(true);
  });

  it("each role has a complete Signature Loadout: 6 perks + 4 mutations", () => {
    for (const r of ROLE_PACKAGES) {
      const l = LOADOUTS[r.role];
      expect(l, r.role).toBeTruthy();
      // Primary line: Established / Vector / Symbol, two choices each.
      for (const t of ["Established", "Vector", "Symbol"] as const) expect(l.primary[t], `${r.role} primary ${t}`).toHaveLength(2);
      // Secondary line: Emergent / Established / Vector, two choices each.
      for (const t of ["Emergent", "Established", "Vector"] as const) expect(l.secondary[t], `${r.role} secondary ${t}`).toHaveLength(2);
      // Mutations: two Minor, two Major.
      expect(l.mutations.Minor).toHaveLength(2);
      expect(l.mutations.Major).toHaveLength(2);
      // Every option has a name and non-empty text.
      const all = [...l.primary.Established, ...l.primary.Vector, ...l.primary.Symbol, ...l.secondary.Emergent, ...l.secondary.Established, ...l.secondary.Vector, ...l.mutations.Minor, ...l.mutations.Major];
      expect(all).toHaveLength(16);
      for (const o of all) { expect(o.name.length).toBeGreaterThan(0); expect(o.text.length).toBeGreaterThan(0); }
    }
  });

  it("every role has a starting gear package that instantiates with ids", () => {
    for (const r of ROLE_PACKAGES) {
      expect(STARTING_GEAR[r.role].length).toBeGreaterThan(0);
      const inst = startingGearFor(r.role);
      expect(inst.every((g) => g.id && g.condition)).toBe(true);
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

  it("the gear catalog is well-formed and instantiable at Functional", () => {
    expect(GEAR_CATALOG.length).toBeGreaterThan(40);
    const cats = new Set(GEAR_CATALOG.map((g) => g.category));
    expect([...cats].every((c) => ["weapon", "armor", "gear"].includes(c))).toBe(true);
    const item = gearFromCatalog(GEAR_CATALOG[0]);
    expect(item.condition).toBe("Functional");
    expect(item.id).toBeTruthy();
    expect(item.description).toBe(GEAR_CATALOG[0].traits);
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
