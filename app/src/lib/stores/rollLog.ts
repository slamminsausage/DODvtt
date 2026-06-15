import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { OutcomeBand } from "@/game/dice";

/**
 * Roll log — the Golden Loop history / shared dice feed. Persisted locally now;
 * maps onto the campaign-scoped roll_log table for the multiplayer phase.
 */
export interface RollEntry {
  id: string;
  intent: string;
  pool: number;
  values: number[];
  successes: number;
  difficulty: number;
  net: number;
  band: OutcomeBand;
  bandLabel: string;
  createdAt: string;
}

interface RollLogState {
  entries: RollEntry[];
  add: (entry: Omit<RollEntry, "id" | "createdAt">) => void;
  clear: () => void;
}

export const useRollLog = create<RollLogState>()(
  persist(
    (set) => ({
      entries: [],
      add: (entry) =>
        set((s) => ({
          entries: [
            { ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, createdAt: new Date().toISOString() },
            ...s.entries,
          ].slice(0, 50),
        })),
      clear: () => set({ entries: [] }),
    }),
    { name: "dod-roll-log-v1" },
  ),
);
