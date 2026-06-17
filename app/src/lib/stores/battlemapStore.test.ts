import { describe, it, expect, beforeEach } from "vitest";
import { useBattlemapStore, snapToCell, type BattlemapSnapshot } from "./battlemapStore";

const token = { id: "t1", label: "Raider", x: 100, y: 100, color: "red" };

describe("battlemap store", () => {
  beforeEach(() => {
    localStorage.clear();
    useBattlemapStore.setState({ image: null, imageW: 1200, imageH: 800, gridSize: 64, showGrid: true, tokens: {}, updatedAt: "", remote: null });
  });

  it("snaps coordinates to cell centers", () => {
    expect(snapToCell(100, 64)).toBe(96); // nearest center: 1*64 + 32
    expect(snapToCell(0, 64)).toBe(32);
  });

  it("write-throughs settings and token add/commit, but not live drag", () => {
    const pushes: BattlemapSnapshot[] = [];
    useBattlemapStore.getState().setRemote({ push: (s) => pushes.push(s) });

    useBattlemapStore.getState().addToken(token); // push #1
    useBattlemapStore.getState().moveToken("t1", 300, 300); // local only, no push
    expect(pushes).toHaveLength(1);
    expect(useBattlemapStore.getState().tokens.t1.x).toBe(300);

    useBattlemapStore.getState().commitTokens(); // push #2 on drop
    expect(pushes).toHaveLength(2);
    expect(pushes[1].tokens.t1.x).toBe(300);
  });

  it("never broadcasts a local data: URL as the shared image", () => {
    const pushes: BattlemapSnapshot[] = [];
    useBattlemapStore.getState().setRemote({ push: (s) => pushes.push(s) });
    useBattlemapStore.getState().setImage("data:image/png;base64,AAAA", 10, 10);
    expect(pushes[0].image).toBeNull();
    // A real (Storage) URL does sync.
    useBattlemapStore.getState().setImage("https://cdn/x.png", 10, 10);
    expect(pushes[1].image).toBe("https://cdn/x.png");
  });

  it("applyRemote is last-write-wins and does not re-broadcast", () => {
    let pushes = 0;
    useBattlemapStore.getState().setRemote({ push: () => { pushes++; } });
    const snap: BattlemapSnapshot = { image: "https://cdn/a.png", imageW: 800, imageH: 600, gridSize: 50, showGrid: false, tokens: { t1: token } };
    useBattlemapStore.getState().applyRemote(snap, "2026-02-01T00:00:00.000Z");
    expect(useBattlemapStore.getState().gridSize).toBe(50);
    expect(pushes).toBe(0);
    // Stale snapshot ignored.
    useBattlemapStore.getState().applyRemote({ ...snap, gridSize: 99 }, "2025-01-01T00:00:00.000Z");
    expect(useBattlemapStore.getState().gridSize).toBe(50);
  });
});
