import { describe, it, expect, beforeEach } from "vitest";
import { useRollLog } from "./rollLog";

const base = { intent: "x", pool: 3, values: [4, 5, 6], successes: 4, difficulty: 2, net: 2, band: "success" as const, bandLabel: "Success" };

describe("roll log store", () => {
  beforeEach(() => {
    localStorage.clear();
    useRollLog.setState({ entries: [], remote: null });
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

  it("write-throughs added entries to the remote", () => {
    const sent: string[] = [];
    useRollLog.getState().setRemote({ add: (e) => sent.push(e.id) });
    useRollLog.getState().add({ ...base, intent: "synced" });
    const { entries } = useRollLog.getState();
    expect(sent).toEqual([entries[0].id]);
  });

  it("hydrate replaces entries; applyRemoteAdd is idempotent on echo", () => {
    const seed = { ...base, id: "11111111-1111-1111-1111-111111111111", createdAt: new Date().toISOString() };
    useRollLog.getState().hydrate([seed]);
    expect(useRollLog.getState().entries).toHaveLength(1);
    // An incoming remote roll is prepended.
    const remote = { ...base, id: "22222222-2222-2222-2222-222222222222", createdAt: new Date().toISOString() };
    useRollLog.getState().applyRemoteAdd(remote);
    expect(useRollLog.getState().entries).toHaveLength(2);
    // The echo of an entry we already hold is ignored (no double-count).
    useRollLog.getState().applyRemoteAdd(remote);
    expect(useRollLog.getState().entries).toHaveLength(2);
  });
});
