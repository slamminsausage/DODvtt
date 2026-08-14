import { describe, it, expect } from "vitest";
import {
  skillDice, resistanceBand, totalBubbles, skillPointsForBubble, careerPointsGained,
  bubblesAllowedThisSession, roleStates, MAX_BUBBLES_PER_SESSION,
} from "./progression";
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

  it("sums bubbles across roles", () => {
    expect(totalBubbles({ Gunman: 10, Outlaw: 7 })).toBe(17);
  });

  it("caps bubbles placed per session by band (3/2/1/0)", () => {
    expect(resistanceBand(0).maxPerSession).toBe(3);
    expect(resistanceBand(10).maxPerSession).toBe(2);
    expect(resistanceBand(20).maxPerSession).toBe(1);
    expect(resistanceBand(30).maxPerSession).toBe(0);
    expect(MAX_BUBBLES_PER_SESSION).toBe(3);
    expect(bubblesAllowedThisSession(10)).toBe(2);
    expect(bubblesAllowedThisSession(10, 1)).toBe(1);
    expect(bubblesAllowedThisSession(30)).toBe(0);
  });

  it("awards 1 Skill Point per bubble, 2 on multiples of five", () => {
    expect(skillPointsForBubble(1)).toBe(1);
    expect(skillPointsForBubble(4)).toBe(1);
    expect(skillPointsForBubble(5)).toBe(2);
    expect(skillPointsForBubble(10)).toBe(2);
    expect(skillPointsForBubble(30)).toBe(2);
    expect(skillPointsForBubble(0)).toBe(0);
  });

  it("awards 3 Characteristic Points at each career threshold crossed", () => {
    expect(careerPointsGained(9, 10)).toBe(3);
    expect(careerPointsGained(10, 19)).toBe(0);
    expect(careerPointsGained(19, 20)).toBe(3);
    expect(careerPointsGained(9, 20)).toBe(6); // crossed 10 and 20
    expect(careerPointsGained(0, 30)).toBe(9);
  });

  it("holds the Primary Role until a rival leads by three", () => {
    // Held Primary keeps the seat on a tie and on a 2-bubble lead.
    expect(roleStates({ Gunman: 10, Outlaw: 10 }, "Gunman").primary).toBe("Gunman");
    expect(roleStates({ Gunman: 10, Outlaw: 12 }, "Gunman").primary).toBe("Gunman");
    // A three-bubble lead displaces it.
    expect(roleStates({ Gunman: 10, Outlaw: 13 }, "Gunman").primary).toBe("Outlaw");
  });

  it("names a Secondary only at five or more bubbles", () => {
    expect(roleStates({ Gunman: 10, Outlaw: 4 }, "Gunman").secondary).toBeUndefined();
    expect(roleStates({ Gunman: 10, Outlaw: 5 }, "Gunman").secondary).toBe("Outlaw");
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
