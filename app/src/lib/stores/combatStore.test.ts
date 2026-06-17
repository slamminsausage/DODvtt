import { describe, it, expect, beforeEach } from "vitest";
import { useCombatStore, type Encounter } from "./combatStore";

const npc = { id: "a", name: "Raider", baseMax: 8, hits: 8, wounds: 0, wil: 12, initiative: 0, isPC: false };

describe("combat store", () => {
  beforeEach(() => {
    localStorage.clear();
    useCombatStore.setState({ combatants: [], round: 1, updatedAt: "", remote: null });
  });

  it("setEncounter merges, stamps, and write-throughs", () => {
    const pushed: Encounter[] = [];
    useCombatStore.getState().setRemote({ push: (e) => pushed.push(e) });
    useCombatStore.getState().setEncounter({ combatants: [npc] });
    const s = useCombatStore.getState();
    expect(s.combatants).toHaveLength(1);
    expect(s.round).toBe(1); // unspecified fields preserved
    expect(s.updatedAt).toBeTruthy();
    expect(pushed[0].combatants[0].id).toBe("a");
  });

  it("applyRemote ignores stale / echoed snapshots but accepts newer ones", () => {
    useCombatStore.getState().hydrate({ combatants: [npc], round: 2 }, "2026-01-01T00:00:00.000Z");
    // Stale snapshot is ignored.
    useCombatStore.getState().applyRemote({ combatants: [], round: 9 }, "2025-01-01T00:00:00.000Z");
    expect(useCombatStore.getState().round).toBe(2);
    // Newer snapshot wins.
    useCombatStore.getState().applyRemote({ combatants: [], round: 3 }, "2026-02-01T00:00:00.000Z");
    expect(useCombatStore.getState().round).toBe(3);
  });

  it("applyRemote does not re-broadcast (no remote push)", () => {
    let pushes = 0;
    useCombatStore.getState().setRemote({ push: () => { pushes++; } });
    useCombatStore.getState().applyRemote({ combatants: [npc], round: 1 }, "2026-03-01T00:00:00.000Z");
    expect(pushes).toBe(0);
  });
});
