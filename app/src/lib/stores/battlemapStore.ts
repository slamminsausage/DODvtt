import { create } from "zustand";
import { persist } from "zustand/middleware";

/** A piece on the tactical grid. x/y are pixel coords in the map's own space. */
export interface BattleToken {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
}

/** The shareable battlemap snapshot (image as a URL, never a data: URL). */
export interface BattlemapSnapshot {
  image: string | null;
  imageW: number;
  imageH: number;
  gridSize: number;
  showGrid: boolean;
  tokens: Record<string, BattleToken>;
}

/** Write-through to the campaign's battlemap_state row (set when cloud is live). */
export interface BattlemapRemote {
  push: (snapshot: BattlemapSnapshot, updatedAt: string) => void;
}

interface BattlemapState extends BattlemapSnapshot {
  updatedAt: string;
  remote: BattlemapRemote | null;
  setImage: (image: string | null, w?: number, h?: number) => void;
  setGridSize: (px: number) => void;
  toggleGrid: () => void;
  addToken: (t: BattleToken) => void;
  /** Live drag, local only (no write-through); call commitTokens on drop. */
  moveToken: (id: string, x: number, y: number) => void;
  commitTokens: () => void;
  removeToken: (id: string) => void;
  clearTokens: () => void;
  reset: () => void;
  setRemote: (r: BattlemapRemote | null) => void;
  hydrate: (snapshot: BattlemapSnapshot, updatedAt?: string) => void;
  applyRemote: (snapshot: BattlemapSnapshot, updatedAt: string) => void;
}

export const MIN_GRID = 20;
export const MAX_GRID = 160;
const DEFAULT_GRID = 64;

const snapshotOf = (s: BattlemapState): BattlemapSnapshot => ({
  // Never broadcast a local data: URL, only a shared Storage URL syncs.
  image: s.image && s.image.startsWith("data:") ? null : s.image,
  imageW: s.imageW,
  imageH: s.imageH,
  gridSize: s.gridSize,
  showGrid: s.showGrid,
  tokens: s.tokens,
});

export const useBattlemapStore = create<BattlemapState>()(
  persist(
    (set, get) => {
      // Stamp + write-through the current state to the campaign row.
      const push = () => {
        const updatedAt = new Date().toISOString();
        set({ updatedAt });
        get().remote?.push(snapshotOf(get()), updatedAt);
      };
      return {
        image: null,
        imageW: 1200,
        imageH: 800,
        gridSize: DEFAULT_GRID,
        showGrid: true,
        tokens: {},
        updatedAt: "",
        remote: null,
        setImage: (image, w, h) => {
          set((s) => ({ image, imageW: w ?? s.imageW, imageH: h ?? s.imageH }));
          push();
        },
        setGridSize: (px) => {
          set({ gridSize: Math.min(MAX_GRID, Math.max(MIN_GRID, Math.round(px))) });
          push();
        },
        toggleGrid: () => {
          set((s) => ({ showGrid: !s.showGrid }));
          push();
        },
        addToken: (t) => {
          set((s) => ({ tokens: { ...s.tokens, [t.id]: t } }));
          push();
        },
        moveToken: (id, x, y) =>
          set((s) => (s.tokens[id] ? { tokens: { ...s.tokens, [id]: { ...s.tokens[id], x, y } } } : s)),
        commitTokens: () => push(),
        removeToken: (id) => {
          set((s) => {
            const tokens = { ...s.tokens };
            delete tokens[id];
            return { tokens };
          });
          push();
        },
        clearTokens: () => {
          set({ tokens: {} });
          push();
        },
        reset: () => {
          set({ image: null, tokens: {}, gridSize: DEFAULT_GRID, showGrid: true });
          push();
        },
        setRemote: (remote) => set({ remote }),
        hydrate: (snapshot, updatedAt = "") => set({ ...snapshot, updatedAt }),
        applyRemote: (snapshot, updatedAt) =>
          set((s) => (updatedAt <= s.updatedAt ? s : { ...snapshot, updatedAt })),
      };
    },
    {
      name: "dod-battlemap-v1",
      // Don't persist the remote writer; image is kept for Local Mode continuity.
      partialize: (s) => ({
        image: s.image,
        imageW: s.imageW,
        imageH: s.imageH,
        gridSize: s.gridSize,
        showGrid: s.showGrid,
        tokens: s.tokens,
      }),
    },
  ),
);

/** Snap a coordinate to the nearest cell center for a given grid size. */
export function snapToCell(value: number, gridSize: number): number {
  return Math.round((value - gridSize / 2) / gridSize) * gridSize + gridSize / 2;
}
