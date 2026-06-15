import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LOCATIONS, LOCATIONS_BY_ID } from "@/content/data/regions";
import { clampHeat } from "@/game/heat";
import { clampFill } from "@/game/pressure";
import { regionHeat as deriveRegionHeat } from "@/game/region";

/**
 * Region map state for The Dry. Campaign-scoped + version-stamped in the data
 * model (see supabase/migrations); persisted to localStorage here. Swapping in
 * Supabase map_state/pressure_state later keeps this same interface — the GM
 * map components don't change.
 */
interface RegionState {
  heat: Record<string, number>;
  pressure: Record<string, number>;
  selected: string | null;
  select: (id: string | null) => void;
  setHeat: (id: string, v: number) => void;
  bumpHeat: (id: string, d: number) => void;
  setPressure: (trackId: string, v: number, total: number) => void;
  bumpPressure: (trackId: string, d: number, total: number) => void;
  reset: () => void;
}

function defaults() {
  const heat: Record<string, number> = {};
  const pressure: Record<string, number> = {};
  for (const l of LOCATIONS) {
    heat[l.id] = l.heat;
    for (const t of l.tracks) pressure[t.id] = t.filled;
  }
  return { heat, pressure, selected: "kestrel" as string | null };
}

export const useRegionStore = create<RegionState>()(
  persist(
    (set, get) => ({
      ...defaults(),
      select: (id) => set({ selected: id }),
      setHeat: (id, v) => set((s) => ({ heat: { ...s.heat, [id]: clampHeat(v) } })),
      bumpHeat: (id, d) => get().setHeat(id, (get().heat[id] ?? 0) + d),
      setPressure: (trackId, v, total) => set((s) => ({ pressure: { ...s.pressure, [trackId]: clampFill(v, total) } })),
      bumpPressure: (trackId, d, total) => get().setPressure(trackId, (get().pressure[trackId] ?? 0) + d, total),
      reset: () => set(defaults()),
    }),
    {
      name: "dod-region-map-v1",
      partialize: (s) => ({ heat: s.heat, pressure: s.pressure, selected: s.selected }),
    },
  ),
);

/** Heat for a location, falling back to its seeded value. */
export function locationHeat(heat: Record<string, number>, id: string): number {
  return heat[id] ?? LOCATIONS_BY_ID[id]?.heat ?? 0;
}

/** Derived regional Heat from current location Heat values. */
export function regionHeatFor(regionId: string, heat: Record<string, number>): number {
  const vals = LOCATIONS.filter((l) => l.region === regionId).map((l) => locationHeat(heat, l.id));
  return deriveRegionHeat(vals);
}
