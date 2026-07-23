import { describe, it, expect } from "vitest";
import { DEBT_CAP, LEDGER_CAP, DEBT_SPENDS, LEDGER_SPENDS, DEBT_BY_ID, LEDGER_BY_ID, clampPool } from "./debt";

describe("debt and ledger pools", () => {
  it("caps both pools at 5", () => {
    expect(DEBT_CAP).toBe(5);
    expect(LEDGER_CAP).toBe(5);
  });

  it("offers five distinct Debt spends and five Ledger spends", () => {
    expect(DEBT_SPENDS).toHaveLength(5);
    expect(LEDGER_SPENDS).toHaveLength(5);
    expect(new Set(DEBT_SPENDS.map((o) => o.id)).size).toBe(5);
    expect(new Set(LEDGER_SPENDS.map((o) => o.id)).size).toBe(5);
  });

  it("indexes options by id", () => {
    expect(DEBT_BY_ID.avert.label).toBe("Avert catastrophe");
    expect(LEDGER_BY_ID.pressure.label).toBe("Advance a Pressure Track");
  });

  it("clamps pools into 0..cap", () => {
    expect(clampPool(-2, DEBT_CAP)).toBe(0);
    expect(clampPool(9, DEBT_CAP)).toBe(5);
    expect(clampPool(3, DEBT_CAP)).toBe(3);
  });
});
