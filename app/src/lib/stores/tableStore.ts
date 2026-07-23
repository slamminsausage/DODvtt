import { create } from "zustand";
import { persist } from "zustand/middleware";
import { HEAT_CAP } from "@/game/heat";
import { DEBT_CAP, LEDGER_CAP, clampPool } from "@/game/debt";

/**
 * Posse-table resources (Debt System) plus scratch-pad scene heat. Debt Tokens
 * are the shared Posse pool (max 5); spending one moves it to the Ledger, the
 * GM pool (max 5) that later pays out obligations. Scene Heat is persisted so it
 * survives sheet navigation.
 */
interface TableState {
  debt: number;
  ledger: number;
  sceneHeat: number;
  addDebt: (d: number) => void;
  /** Spend a Debt Token: it moves to the GM Ledger (both pools cap at 5). */
  spendDebt: () => void;
  addLedger: (d: number) => void;
  /** Spend a Ledger Token: the GM pays out an obligation. */
  spendLedger: () => void;
  setSceneHeat: (v: number) => void;
  bumpSceneHeat: (d: number) => void;
  reset: () => void;
}

export const useTableStore = create<TableState>()(
  persist(
    (set, get) => ({
      debt: 0,
      ledger: 0,
      sceneHeat: 8,
      addDebt: (d) => set((s) => ({ debt: clampPool(s.debt + d, DEBT_CAP) })),
      spendDebt: () => {
        if (get().debt <= 0) return;
        set((s) => ({ debt: s.debt - 1, ledger: clampPool(s.ledger + 1, LEDGER_CAP) }));
      },
      addLedger: (d) => set((s) => ({ ledger: clampPool(s.ledger + d, LEDGER_CAP) })),
      spendLedger: () => {
        if (get().ledger <= 0) return;
        set((s) => ({ ledger: s.ledger - 1 }));
      },
      setSceneHeat: (v) => set({ sceneHeat: Math.max(0, Math.min(HEAT_CAP, v)) }),
      bumpSceneHeat: (d) => get().setSceneHeat(get().sceneHeat + d),
      reset: () => set({ debt: 0, ledger: 0 }),
    }),
    {
      name: "dod-table-ledger-v1",
      version: 1,
      migrate: (persisted: unknown, version: number) => {
        const s = (persisted ?? {}) as Record<string, unknown>;
        if (version < 1 && "consequence" in s) {
          s.ledger = s.consequence;
          delete s.consequence;
        }
        return s as unknown as TableState;
      },
    },
  ),
);
