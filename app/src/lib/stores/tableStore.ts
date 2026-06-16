import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Posse-table resources (Debt System). Debt Tokens are the shared Posse pool;
 * spending one hands the GM a Consequence Token. Tracked locally for now; the
 * same interface can move to a campaign-scoped Supabase row later.
 */
interface TableState {
  debt: number;
  consequence: number;
  addDebt: (d: number) => void;
  /** Spend a Debt Token: the GM gains a Consequence Token. */
  spendDebt: () => void;
  addConsequence: (d: number) => void;
  reset: () => void;
}

export const useTableStore = create<TableState>()(
  persist(
    (set, get) => ({
      debt: 0,
      consequence: 0,
      addDebt: (d) => set((s) => ({ debt: Math.max(0, s.debt + d) })),
      spendDebt: () => {
        if (get().debt <= 0) return;
        set((s) => ({ debt: s.debt - 1, consequence: s.consequence + 1 }));
      },
      addConsequence: (d) => set((s) => ({ consequence: Math.max(0, s.consequence + d) })),
      reset: () => set({ debt: 0, consequence: 0 }),
    }),
    { name: "dod-table-ledger-v1" },
  ),
);
