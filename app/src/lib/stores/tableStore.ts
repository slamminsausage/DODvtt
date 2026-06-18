import { create } from "zustand";
import { persist } from "zustand/middleware";
import { HEAT_CAP } from "@/game/heat";

/**
 * Posse-table resources (Debt System) plus scratch-pad scene heat. Debt Tokens
 * are the shared Posse pool; spending one hands the GM a Consequence Token.
 * Scene Heat is persisted so it survives sheet navigation.
 */
interface TableState {
  debt: number;
  consequence: number;
  sceneHeat: number;
  addDebt: (d: number) => void;
  /** Spend a Debt Token: the GM gains a Consequence Token. */
  spendDebt: () => void;
  addConsequence: (d: number) => void;
  setSceneHeat: (v: number) => void;
  bumpSceneHeat: (d: number) => void;
  reset: () => void;
}

export const useTableStore = create<TableState>()(
  persist(
    (set, get) => ({
      debt: 0,
      consequence: 0,
      sceneHeat: 8,
      addDebt: (d) => set((s) => ({ debt: Math.max(0, s.debt + d) })),
      spendDebt: () => {
        if (get().debt <= 0) return;
        set((s) => ({ debt: s.debt - 1, consequence: s.consequence + 1 }));
      },
      addConsequence: (d) => set((s) => ({ consequence: Math.max(0, s.consequence + d) })),
      setSceneHeat: (v) => set({ sceneHeat: Math.max(0, Math.min(HEAT_CAP, v)) }),
      bumpSceneHeat: (d) => get().setSceneHeat(get().sceneHeat + d),
      reset: () => set({ debt: 0, consequence: 0 }),
    }),
    { name: "dod-table-ledger-v1" },
  ),
);
