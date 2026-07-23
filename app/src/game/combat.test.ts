import { describe, it, expect } from "vitest";
import {
  criticalDamage, combatOutcome, applyArmor, gritCeiling, resolveExchange,
  gainReactions, spendReaction, MAX_REACTIONS, type ArmorState,
} from "./combat";

describe("critical damage", () => {
  it("matches the rulebook reference points", () => {
    expect(criticalDamage(3)).toBe(4);
    expect(criticalDamage(6)).toBe(11);
    expect(criticalDamage(9)).toBe(21);
  });
});

describe("combat outcome bands", () => {
  it("maps net successes to bands and damage", () => {
    expect(combatOutcome(-4)).toMatchObject({ band: "Catastrophic", damage: 0, counterMargin: 4, attackerConsequence: true });
    expect(combatOutcome(-1)).toMatchObject({ band: "Failure", damage: 0 });
    expect(combatOutcome(0)).toMatchObject({ band: "Success with Cost", damage: 1, attackerConsequence: true });
    expect(combatOutcome(2)).toMatchObject({ band: "Success", damage: 2 });
    expect(combatOutcome(3)).toMatchObject({ band: "Critical", damage: 4 });
  });
});

describe("armor", () => {
  const vest: ArmorState = { reduce: 2, dur: 3, durMax: 3, condition: "Functional" };

  it("reduces damage but always lets 1 through", () => {
    const r = applyArmor(1, vest);
    expect(r.damage).toBe(1); // max(1, 1-2)
    expect(r.absorbed).toBe(0); // nothing actually absorbed, no durability spent
    expect(r.armor.dur).toBe(3);
  });

  it("spends durability when it absorbs", () => {
    const r = applyArmor(5, vest);
    expect(r.damage).toBe(3); // 5 - 2
    expect(r.absorbed).toBe(2);
    expect(r.armor.dur).toBe(2);
  });

  it("drops a condition state and refills at zero durability", () => {
    const r = applyArmor(5, { ...vest, dur: 1 });
    expect(r.armor.condition).toBe("Worn");
    expect(r.armor.dur).toBe(3);
  });

  it("does nothing when Damaged or absent", () => {
    expect(applyArmor(5, { ...vest, condition: "Damaged" }).damage).toBe(5);
    expect(applyArmor(5).damage).toBe(5);
  });
});

describe("grit ceiling", () => {
  it("drops 25% of the unwounded max per Wound", () => {
    expect(gritCeiling(12, 0)).toBe(12);
    expect(gritCeiling(12, 1)).toBe(9);
    expect(gritCeiling(12, 2)).toBe(6);
  });
});

describe("resolveExchange", () => {
  it("chips Grit on a small success", () => {
    const r = resolveExchange({ net: 2, grit: 8, baseMax: 8, wounds: 0, removeAt: 3 });
    expect(r.grit).toBe(6);
    expect(r.wounded).toBe(false);
    expect(r.shockNet).toBeNull();
  });

  it("inflicts a Wound and owes a Shock Check when damage >= Grit", () => {
    const r = resolveExchange({ net: 4, grit: 4, baseMax: 8, wounds: 0, removeAt: 3 });
    expect(r.wounded).toBe(true);
    expect(r.wounds).toBe(1);
    expect(r.grit).toBe(gritCeiling(8, 1));
    expect(r.shockNet).toBe(4);
  });

  it("routes damage through armor before the Grit check", () => {
    const armor: ArmorState = { reduce: 2, dur: 3, durMax: 3, condition: "Functional" };
    const r = resolveExchange({ net: 3, grit: 3, baseMax: 8, wounds: 0, removeAt: 3, armor });
    expect(r.rawDamage).toBe(4);
    expect(r.damage).toBe(2); // 4 - 2 armor
    expect(r.grit).toBe(1); // 3 - 2, no Wound
    expect(r.wounded).toBe(false);
    expect(r.armor?.dur).toBe(2);
  });

  it("removes a combatant at its tier threshold", () => {
    const r = resolveExchange({ net: 5, grit: 2, baseMax: 8, wounds: 0, removeAt: 1 });
    expect(r.wounded).toBe(true);
    expect(r.removed).toBe(true);
  });

  it("deals no damage on a failure", () => {
    const r = resolveExchange({ net: -2, grit: 8, baseMax: 8, wounds: 0, removeAt: 3 });
    expect(r.damage).toBe(0);
    expect(r.grit).toBe(8);
  });
});

describe("reactions", () => {
  it("caps gains at the maximum and never spends below zero", () => {
    expect(gainReactions(1, 2)).toBe(3);
    expect(gainReactions(3, 2)).toBe(MAX_REACTIONS);
    expect(spendReaction(1)).toBe(0);
    expect(spendReaction(0)).toBe(0);
  });
});
