import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LOCATIONS, LOCATIONS_BY_ID } from "@/content/data/regions";
import { clampHeat, heatState } from "@/game/heat";
import { clampFill } from "@/game/pressure";
import { regionHeat as deriveRegionHeat, regionPressure as deriveRegionPressure } from "@/game/region";
import type { MoralProfile } from "@/game/morality";

/**
 * Region map state for The Dry. Campaign-scoped + version-stamped in the data
 * model (see supabase/migrations); persisted to localStorage here. Swapping in
 * Supabase map_state/pressure_state later keeps this same interface, the GM
 * map components don't change.
 */

/** A GM-created pressure track attached to a location. */
export interface CustomTrack {
  id: string;
  locationId: string;
  name: string;
  total: 4 | 6 | 8 | 10;
  caption?: string;
}

/** Write-through target for campaign-synced map state (set by useCampaignSync). */
export interface RegionRemote {
  heat: (id: string, v: number) => void;
  pressure: (trackId: string, v: number) => void;
}

/** Write-through target for custom track CRUD (set by useCampaignSync). */
export interface CustomTracksRemote {
  add: (track: CustomTrack) => void;
  remove: (id: string) => void;
}

/** Write-through target for hidden (deleted) seeded-track ids (set by useCampaignSync). */
export interface HiddenTracksRemote {
  add: (id: string) => void;
  remove: (id: string) => void;
}

/** Write-through target for per-entity map notes (set by useCampaignSync). */
export interface NotesRemote {
  set: (entityId: string, body: string) => void;
}

interface RegionState {
  heat: Record<string, number>;
  pressure: Record<string, number>;
  morality: Record<string, MoralProfile>;
  /** Free-text notes keyed by entity id (location or intrigue-area id). */
  notes: Record<string, string>;
  selected: string | null;
  selectedRegion: string | null;
  selectedIntrigue: string | null;
  remote: RegionRemote | null;
  customTracks: CustomTrack[];
  customTracksRemote: CustomTracksRemote | null;
  hiddenTracks: string[];
  hiddenTracksRemote: HiddenTracksRemote | null;
  notesRemote: NotesRemote | null;
  setMorality: (id: string, profile: MoralProfile) => void;
  select: (id: string | null) => void;
  selectRegion: (id: string | null) => void;
  selectIntrigue: (id: string | null) => void;
  // ---- map notes ----
  setNote: (entityId: string, body: string) => void;
  hydrateNotes: (notes: Record<string, string>) => void;
  applyRemoteNote: (entityId: string, body: string) => void;
  setNotesRemote: (r: NotesRemote | null) => void;
  setHeat: (id: string, v: number) => void;
  bumpHeat: (id: string, d: number) => void;
  /** End-of-session decay: −1 Heat at every location, skipping Critical/Intervention. Returns how many locations cooled. */
  decayHeat: () => number;
  setPressure: (trackId: string, v: number, total: number) => void;
  bumpPressure: (trackId: string, d: number, total: number) => void;
  reset: () => void;
  // ---- custom tracks ----
  addCustomTrack: (track: CustomTrack) => void;
  removeCustomTrack: (id: string) => void;
  hydrateCustomTracks: (tracks: CustomTrack[]) => void;
  applyRemoteAddCustomTrack: (track: CustomTrack) => void;
  applyRemoteRemoveCustomTrack: (id: string) => void;
  setCustomTracksRemote: (r: CustomTracksRemote | null) => void;
  // ---- hidden seeded tracks ----
  hideTrack: (id: string) => void;
  restoreTrack: (id: string) => void;
  hydrateHiddenTracks: (ids: string[]) => void;
  applyRemoteHideTrack: (id: string) => void;
  applyRemoteRestoreTrack: (id: string) => void;
  setHiddenTracksRemote: (r: HiddenTracksRemote | null) => void;
  // ---- campaign sync plumbing ----
  setRemote: (remote: RegionRemote | null) => void;
  hydrate: (heat: Record<string, number>, pressure: Record<string, number>) => void;
  applyRemoteHeat: (id: string, v: number) => void;
  applyRemotePressure: (trackId: string, v: number) => void;
}

function defaults() {
  const heat: Record<string, number> = {};
  const pressure: Record<string, number> = {};
  for (const l of LOCATIONS) {
    heat[l.id] = l.heat;
    for (const t of l.tracks) pressure[t.id] = t.filled;
  }
  // Kestrel ships with the worked example from the rules (Pragmatic region).
  const morality: Record<string, MoralProfile> = {
    kestrel: { dominant: "Pragmatic", tolerated: "Pacifist", rejected: "Apex" },
  };
  return { heat, pressure, morality, selected: "kestrel" as string | null, selectedRegion: null as string | null, selectedIntrigue: null as string | null };
}

export const useRegionStore = create<RegionState>()(
  persist(
    (set, get) => ({
      ...defaults(),
      notes: {},
      remote: null,
      customTracks: [],
      customTracksRemote: null,
      hiddenTracks: [],
      hiddenTracksRemote: null,
      notesRemote: null,
      setMorality: (id, profile) => set((s) => ({ morality: { ...s.morality, [id]: profile } })),
      select: (id) => set({ selected: id, selectedRegion: null, selectedIntrigue: null }),
      selectRegion: (id) => set({ selectedRegion: id, selected: null, selectedIntrigue: null }),
      selectIntrigue: (id) => set({ selectedIntrigue: id, selected: null, selectedRegion: null }),
      setNote: (entityId, body) => {
        set((s) => ({ notes: { ...s.notes, [entityId]: body } }));
        get().notesRemote?.set(entityId, body);
      },
      hydrateNotes: (notes) => set((s) => ({ notes: { ...s.notes, ...notes } })),
      applyRemoteNote: (entityId, body) => set((s) => ({ notes: { ...s.notes, [entityId]: body } })),
      setNotesRemote: (r) => set({ notesRemote: r }),
      setHeat: (id, v) => {
        const nv = clampHeat(v);
        set((s) => ({ heat: { ...s.heat, [id]: nv } }));
        get().remote?.heat(id, nv);
      },
      bumpHeat: (id, d) => get().setHeat(id, (get().heat[id] ?? 0) + d),
      decayHeat: () => {
        const { heat, remote } = get();
        const next = { ...heat };
        let cooled = 0;
        for (const l of LOCATIONS) {
          const cur = heat[l.id] ?? l.heat;
          // Heat only falls during absence, and never under Critical/Intervention.
          const state = heatState(cur).name;
          if (cur > 0 && state !== "Critical" && state !== "Intervention") {
            const nv = clampHeat(cur - 1);
            next[l.id] = nv;
            remote?.heat(l.id, nv);
            cooled++;
          }
        }
        if (cooled > 0) set({ heat: next });
        return cooled;
      },
      setPressure: (trackId, v, total) => {
        const nv = clampFill(v, total);
        set((s) => ({ pressure: { ...s.pressure, [trackId]: nv } }));
        get().remote?.pressure(trackId, nv);
      },
      bumpPressure: (trackId, d, total) => get().setPressure(trackId, (get().pressure[trackId] ?? 0) + d, total),
      reset: () => set({ ...defaults(), customTracks: [], hiddenTracks: [] }),
      addCustomTrack: (track) => {
        set((s) => ({ customTracks: [...s.customTracks.filter((t) => t.id !== track.id), track] }));
        get().customTracksRemote?.add(track);
      },
      removeCustomTrack: (id) => {
        set((s) => ({ customTracks: s.customTracks.filter((t) => t.id !== id) }));
        get().customTracksRemote?.remove(id);
      },
      hydrateCustomTracks: (tracks) => set({ customTracks: tracks }),
      applyRemoteAddCustomTrack: (track) =>
        set((s) => ({ customTracks: [...s.customTracks.filter((t) => t.id !== track.id), track] })),
      applyRemoteRemoveCustomTrack: (id) =>
        set((s) => ({ customTracks: s.customTracks.filter((t) => t.id !== id) })),
      setCustomTracksRemote: (r) => set({ customTracksRemote: r }),
      hideTrack: (id) => {
        set((s) => (s.hiddenTracks.includes(id) ? s : { hiddenTracks: [...s.hiddenTracks, id] }));
        get().hiddenTracksRemote?.add(id);
      },
      restoreTrack: (id) => {
        set((s) => ({ hiddenTracks: s.hiddenTracks.filter((t) => t !== id) }));
        get().hiddenTracksRemote?.remove(id);
      },
      hydrateHiddenTracks: (ids) => set({ hiddenTracks: ids }),
      applyRemoteHideTrack: (id) =>
        set((s) => (s.hiddenTracks.includes(id) ? s : { hiddenTracks: [...s.hiddenTracks, id] })),
      applyRemoteRestoreTrack: (id) =>
        set((s) => ({ hiddenTracks: s.hiddenTracks.filter((t) => t !== id) })),
      setHiddenTracksRemote: (r) => set({ hiddenTracksRemote: r }),
      setRemote: (remote) => set({ remote }),
      hydrate: (heat, pressure) => set((s) => ({ heat: { ...s.heat, ...heat }, pressure: { ...s.pressure, ...pressure } })),
      applyRemoteHeat: (id, v) => set((s) => ({ heat: { ...s.heat, [id]: v } })),
      applyRemotePressure: (trackId, v) => set((s) => ({ pressure: { ...s.pressure, [trackId]: v } })),
    }),
    {
      name: "dod-region-map-v1",
      partialize: (s) => ({ heat: s.heat, pressure: s.pressure, morality: s.morality, notes: s.notes, selected: s.selected, selectedRegion: s.selectedRegion, selectedIntrigue: s.selectedIntrigue, customTracks: s.customTracks, hiddenTracks: s.hiddenTracks }),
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

/**
 * Derived regional Pressure (0–20) cumulative of the region's location tracks.
 * Includes both seeded and custom tracks, skipping any hidden (deleted) ones.
 */
export function regionPressureFor(
  regionId: string,
  pressure: Record<string, number>,
  customTracks: CustomTrack[],
  hiddenTracks: string[],
  customLocations: { id: string; region: string }[] = [],
): number {
  const hidden = new Set(hiddenTracks);
  const customLocRegion = new Map(customLocations.map((l) => [l.id, l.region]));
  const tracks: { filled: number; total: number }[] = [];
  for (const l of LOCATIONS) {
    if (l.region !== regionId) continue;
    for (const t of l.tracks) {
      if (hidden.has(t.id)) continue;
      tracks.push({ filled: pressure[t.id] ?? t.filled, total: t.total });
    }
  }
  for (const t of customTracks) {
    if (hidden.has(t.id)) continue;
    // A custom track may hang off a seeded location or a homebrew one.
    const r = LOCATIONS_BY_ID[t.locationId]?.region ?? customLocRegion.get(t.locationId);
    if (r !== regionId) continue;
    tracks.push({ filled: pressure[t.id] ?? 0, total: t.total });
  }
  return deriveRegionPressure(tracks);
}
