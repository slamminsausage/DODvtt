import { describe, it, expect, beforeEach } from "vitest";
import { blankCharacter, withDerivedStats, characterSchema } from "./schema";
import { characterRepo } from "./repository";
import { PREGENS } from "@/content/data";

describe("character schema", () => {
  it("a blank character starts at the 12-across baseline and needs only a name", () => {
    const c = blankCharacter();
    expect(Object.values(c.characteristics).every((v) => v === 12)).toBe(true);
    // Blank is invalid until named...
    expect(characterSchema.safeParse(c).success).toBe(false);
    // ...and valid once a name is supplied.
    expect(characterSchema.safeParse({ ...c, name: "Named" }).success).toBe(true);
  });

  it("derives Grit (Hits) and movement from Characteristics", () => {
    const c = withDerivedStats({ ...blankCharacter(), characteristics: { STR: 18, WIL: 18, AGI: 18, INT: 6, CHA: 6, TEC: 6 } });
    expect(c.grit).toBe(12); // floor((18+18)/3)
    expect(c.movement).toBe(8); // 6 + 2*floor((18-12)/6)
  });

  it("all six pregens validate against the character schema", () => {
    for (const p of PREGENS) expect(characterSchema.safeParse(p).success).toBe(true);
  });
});

describe("character repository (local mode)", () => {
  beforeEach(() => localStorage.clear());

  it("saves, lists, gets, and removes a character", async () => {
    const c = { ...blankCharacter(), name: "Test Slinger" };
    await characterRepo.save(c);

    const list = await characterRepo.list();
    expect(list).toHaveLength(1);
    expect(list[0].name).toBe("Test Slinger");
    expect(list[0].updatedAt).toBeTruthy();

    const got = await characterRepo.get(c.id);
    expect(got?.id).toBe(c.id);

    await characterRepo.remove(c.id);
    expect(await characterRepo.list()).toHaveLength(0);
  });
});
