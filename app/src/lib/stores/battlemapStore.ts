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

interface BattlemapState {
  /** Uploaded map background, a data URL (local to this browser). */
  image: string | null;
  /** Natural pixel size of the uploaded image, for the canvas extent. */
  imageW: number;
  imageH: number;
  /** Grid cell size in pixels. */
  gridSize: number;
  showGrid: boolean;
  tokens: Record<string, BattleToken>;
  setImage: (image: string | null, w?: number, h?: number) => void;
  setGridSize: (px: number) => void;
  toggleGrid: () => void;
  addToken: (t: BattleToken) => void;
  moveToken: (id: string, x: number, y: number) => void;
  removeToken: (id: string) => void;
  clearTokens: () => void;
  reset: () => void;
}

export const MIN_GRID = 20;
export const MAX_GRID = 160;
const DEFAULT_GRID = 64;

export const useBattlemapStore = create<BattlemapState>()(
  persist(
    (set) => ({
      image: null,
      imageW: 1200,
      imageH: 800,
      gridSize: DEFAULT_GRID,
      showGrid: true,
      tokens: {},
      setImage: (image, w, h) =>
        set((s) => ({ image, imageW: w ?? s.imageW, imageH: h ?? s.imageH })),
      setGridSize: (px) => set({ gridSize: Math.min(MAX_GRID, Math.max(MIN_GRID, Math.round(px))) }),
      toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
      addToken: (t) => set((s) => ({ tokens: { ...s.tokens, [t.id]: t } })),
      moveToken: (id, x, y) =>
        set((s) => (s.tokens[id] ? { tokens: { ...s.tokens, [id]: { ...s.tokens[id], x, y } } } : s)),
      removeToken: (id) =>
        set((s) => {
          const tokens = { ...s.tokens };
          delete tokens[id];
          return { tokens };
        }),
      clearTokens: () => set({ tokens: {} }),
      reset: () => set({ image: null, tokens: {}, gridSize: DEFAULT_GRID, showGrid: true }),
    }),
    { name: "dod-battlemap-v1" },
  ),
);

/** Snap a coordinate to the nearest cell center for a given grid size. */
export function snapToCell(value: number, gridSize: number): number {
  return Math.round((value - gridSize / 2) / gridSize) * gridSize + gridSize / 2;
}
