import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ArmorState } from "@/game/combat";

/** A participant in the initiative order (a Gunslinger or an NPC). */
export interface Combatant {
  id: string;
  name: string;
  baseMax: number;
  hits: number;
  wounds: number;
  wil: number;
  initiative: number;
  /** Dice rolled for initiative (AGI pool for PCs; defaults to 2 for NPCs). */
  iniDice?: number;
  isPC: boolean;
  /** Reactions available this turn (reset to 1 each round; Guard/Full Defense raise it). */
  reactions?: number;
  /** Worn armor: Grit reduction with its own Durability track. */
  armor?: ArmorState;
  /** Last Shock Check: the WIL successes rolled and the attack net they had to beat. */
  shock?: { sux: number; net?: number };
  /** NPC opposition tier (1/2/3); sets the Wound count that removes them. */
  tier?: 1 | 2 | 3;
  /** Machines/vehicles: track Hull + condition ladder instead of Grit + Wounds. */
  hull?: boolean;
  /** Display label for the kind (e.g. "Machine", "Mount"); NPCs use their tier. */
  kindLabel?: string;
  /** Profile summary shown in the tracker (final pools, gear, trick). */
  note?: string;
}

export interface Encounter {
  combatants: Combatant[];
  round: number;
}

/** Write-through to the campaign's combat_state row (set when cloud is live). */
export interface CombatRemote {
  push: (encounter: Encounter, updatedAt: string) => void;
}

interface CombatState extends Encounter {
  updatedAt: string;
  remote: CombatRemote | null;
  /** Apply a local edit: replace the encounter, stamp it, and write through. */
  setEncounter: (next: Partial<Encounter>) => void;
  setRemote: (r: CombatRemote | null) => void;
  hydrate: (encounter: Encounter, updatedAt?: string) => void;
  /** Apply an incoming snapshot, ignoring our own echo / stale writes. */
  applyRemote: (encounter: Encounter, updatedAt: string) => void;
  clear: () => void;
}

const EMPTY: Encounter = { combatants: [], round: 1 };

export const useCombatStore = create<CombatState>()(
  persist(
    (set, get) => ({
      ...EMPTY,
      updatedAt: "",
      remote: null,
      setEncounter: (next) => {
        const updatedAt = new Date().toISOString();
        const combatants = next.combatants ?? get().combatants;
        const round = next.round ?? get().round;
        set({ combatants, round, updatedAt });
        get().remote?.push({ combatants, round }, updatedAt);
      },
      setRemote: (remote) => set({ remote }),
      hydrate: (encounter, updatedAt = "") => set({ ...encounter, updatedAt }),
      applyRemote: (encounter, updatedAt) =>
        set((s) => (updatedAt <= s.updatedAt ? s : { ...encounter, updatedAt })),
      clear: () => get().setEncounter({ ...EMPTY }),
    }),
    // Encounters are durable in Local Mode; cloud hydrate overrides on join.
    { name: "dod-combat-v1", partialize: (s) => ({ combatants: s.combatants, round: s.round }) },
  ),
);
