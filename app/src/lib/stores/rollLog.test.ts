import { describe, it, expect, beforeEach } from "vitest";
import { useRollLog } from "./rollLog";

const base = { intent: "x", pool: 3, values: [4, 5, 6], successes: 4, difficulty: 2, net: 2, band: "success" as const, bandLabel: "Success" };

describe("roll log store", () => {
  beforeEach(() => {
    localStorage.clear();
    useRollLog.setState({ entries: [] });
  });

  it("prepends new entries with id + timestamp", () => {
    useRollLog.getState().add({ ...base, intent: "first" });
    useRollLog.getState().add({ ...base, intent: "second" });
    const { entries } = useRollLog.getState();
    expect(entries[0].intent).toBe("second");
    expect(entries[0].id).toBeTruthy();
    expect(entries[0].createdAt).toBeTruthy();
  });

  it("caps history at 50 entries", () => {
    for (let i = 0; i < 60; i++) useRollLog.getState().add({ ...base, intent: `roll-${i}` });
    expect(useRollLog.getState().entries).toHaveLength(50);
  });

  it("clears the log", () => {
    useRollLog.getState().add(base);
    useRollLog.getState().clear();
    expect(useRollLog.getState().entries).toHaveLength(0);
  });
});
