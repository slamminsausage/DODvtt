import { describe, it, expect } from "vitest";
import { skillDice, resistanceBand, totalBubbles, milestoneCount } from "./progression";
import { normalizeCharacter, blankCharacter } from "@/lib/characters/schema";

describe("progression", () => {
  it("grants skill dice only at 6-point thresholds", () => {
    expect(skillDice(0)).toBe(0); // untrained
    expect(skillDice(1)).toBe(0); // still untrained
    expect(skillDice(5)).toBe(0);
    expect(skillDice(6)).toBe(1);
    expect(skillDice(11)).toBe(1);
    expect(skillDice(12)).toBe(2);
    expect(skillDice(18)).toBe(3);
    expect(skillDice(24)).toBe(4);
  });

  it("maps bubble counts to resistance bands", () => {
    expect(resistanceBand(0).name).toBe("Emergent");
    expect(resistanceBand(9).name).toBe("Emergent");
    expect(resistanceBand(10).name).toBe("Established");
    expect(resistanceBand(20).name).toBe("Vector");
    expect(resistanceBand(30).name).toBe("Symbol");
  });

  it("sums bubbles and counts 5-bubble milestones", () => {
    const b = { Gunman: 10, Outlaw: 7 };
    expect(totalBubbles(b)).toBe(17);
    expect(milestoneCount(b)).toBe(3);
  });
});

describe("character normalizer", () => {
  it("a fresh Gunslinger has 6 proficient skills at 6 points and a 10-bubble primary", () => {
    const c = blankCharacter();
    expect(Object.keys(c.skillPoints)).toHaveLength(6);
    expect(Object.values(c.skillPoints).every((p) => p === 6)).toBe(true);
    expect(c.bubbles.Gunman).toBe(10);
  });

  it("backfills skillPoints + bubbles from a legacy record", () => {
    const legacy = {
      ...blankCharacter(),
      skillPoints: {},
      bubbles: {},
      role: "Speaker",
      skills: ["Persuasion", "Leadership"],
      additionalSkills: ["Charm"],
    };
    const n = normalizeCharacter(legacy);
    expect(n.skillPoints.Persuasion).toBe(6);
    expect(n.skillPoints.Charm).toBe(6);
    expect(n.bubbles.Speaker).toBe(10);
  });
});
