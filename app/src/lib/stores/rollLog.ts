import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { OutcomeBand } from "@/game/dice";

/**
 * Roll log, the Golden Loop history / shared dice feed. Local-first (persisted),
 * and campaign-synced when cloud is live: `add` write-throughs to the campaign's
 * roll_log table, incoming INSERTs arrive via `applyRemoteAdd`. Mirrors the
 * region / tokens store seam so multiplayer stayed wiring, not a rewrite.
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
  /** Supabase user id of whoever rolled; absent for local / own rolls. */
  actorId?: string;
  createdAt: string;
}

/** Write-through to the campaign's roll_log row (set when cloud sync is live). */
export interface RollLogRemote {
  add: (entry: RollEntry) => void;
}

interface RollLogState {
  entries: RollEntry[];
  remote: RollLogRemote | null;
  add: (entry: Omit<RollEntry, "id" | "createdAt">) => void;
  setRemote: (r: RollLogRemote | null) => void;
  hydrate: (entries: RollEntry[]) => void;
  applyRemoteAdd: (entry: RollEntry) => void;
  clear: () => void;
}

const MAX_ENTRIES = 50;

function newRollId(): string {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const useRollLog = create<RollLogState>()(
  persist(
    (set, get) => ({
      entries: [],
      remote: null,
      add: (entry) => {
        const full: RollEntry = { ...entry, id: newRollId(), createdAt: new Date().toISOString() };
        set((s) => ({ entries: [full, ...s.entries].slice(0, MAX_ENTRIES) }));
        get().remote?.add(full);
      },
      setRemote: (remote) => set({ remote }),
      hydrate: (entries) => set({ entries: entries.slice(0, MAX_ENTRIES) }),
      applyRemoteAdd: (entry) =>
        set((s) =>
          s.entries.some((e) => e.id === entry.id)
            ? s // echo of our own write, or a duplicate, ignore
            : { entries: [entry, ...s.entries].slice(0, MAX_ENTRIES) },
        ),
      clear: () => set({ entries: [] }),
    }),
    // Only the entries are durable; the remote writer is rebound each session.
    { name: "dod-roll-log-v1", partialize: (s) => ({ entries: s.entries }) },
  ),
);
