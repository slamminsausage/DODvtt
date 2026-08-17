import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LOCATIONS, LOCATIONS_BY_ID } from "@/content/data/regions";
import { clampHeat, heatState, heatPair, propagateHeat, coolRegional, regionalTotal, bandCrossedUpward, type HeatPair } from "@/game/heat";
import { clampFill } from "@/game/pressure";
import { regionPressure as deriveRegionPressure } from "@/game/region";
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

/**
 * A region rising into a new band, and the Pressure Track that answered it.
 * `trackName` is null when the region had no track with room, in which case
 * the GM establishes a response rather than inventing unrelated Pressure.
 */
export interface BandCrossing {
  region: string;
  band: string;
  trackName: string | null;
}

/** Write-through target for per-entity map notes (set by useCampaignSync). */
export interface NotesRemote {
  set: (entityId: string, body: string) => void;
}

interface RegionState {
  /** Local Action Heat per location: attention from deliberate, identifiable acts. */
  heat: Record<string, number>;
  /** Local Pattern Heat per location: recognition of a repeated method or identity. */
  localPattern: Record<string, number>;
  /**
   * Regional Action and Pattern subtotals per region id. Only these set a
   * region's band; local records reach them through propagation (Chapter 7).
   */
  regional: Record<string, HeatPair>;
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
  /** Local Pattern Heat at a location (advancement recognition, Chapter 4/7). */
  bumpLocalPattern: (id: string, d: number) => void;
  /**
   * Carry local points to the region once a connected response exists. The
   * local record keeps its points so the source stays visible. Returns the
   * band crossing this caused, if any, so the caller can report it.
   */
  propagate: (locationId: string, regionId: string, points: Partial<HeatPair>) => BandCrossing | null;
  /** Resolve a rising band into its Pressure advance. Returns what happened. */
  answerBandCrossing: (regionId: string, before: number, after: number) => BandCrossing | null;
  /** Regional subtotals directly (Heat created at regional scope). */
  bumpRegional: (regionId: string, axis: keyof HeatPair, d: number) => BandCrossing | null;
  /**
   * Bands this region has already answered, so a crossing fires its Pressure
   * advance only the first time (Chapter 7).
   */
  bandsFired: Record<string, string[]>;
  /** Clear a region's fired bands: it spent a session below and may respond again. */
  clearBandsFired: (regionId: string) => void;
  /**
   * End-of-session cooling. Local Action Heat falls by 1 where it can, and
   * regional Action cools only while the rules allow (never below a total of
   * 5, never at Critical or Intervention, never Pattern). Returns how many
   * records cooled.
   */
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
  // Seed each region's Action subtotal from the loudest incident it already
  // holds, standing in for what has propagated before play begins. Pattern
  // starts clean: recognition is something the Posse earns.
  const regional: Record<string, HeatPair> = {};
  for (const l of LOCATIONS) {
    const cur = regional[l.region]?.action ?? 0;
    if (l.heat > cur) regional[l.region] = { action: clampHeat(l.heat), pattern: 0 };
  }

  return {
    heat,
    localPattern: {} as Record<string, number>,
    regional,
    bandsFired: {} as Record<string, string[]>,
    pressure,
    morality,
    selected: "kestrel" as string | null,
    selectedRegion: null as string | null,
    selectedIntrigue: null as string | null,
  };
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
      bumpLocalPattern: (id, d) =>
        set((s) => ({ localPattern: { ...s.localPattern, [id]: clampHeat((s.localPattern[id] ?? 0) + d) } })),

      propagate: (locationId, regionId, points) => {
        const s = get();
        const local: HeatPair = { action: s.heat[locationId] ?? 0, pattern: s.localPattern[locationId] ?? 0 };
        const r = propagateHeat(local, s.regional[regionId], points);
        if (r.moved.action === 0 && r.moved.pattern === 0) return null;
        const before = regionalTotal(s.regional[regionId]);
        set({ regional: { ...s.regional, [regionId]: r.regional } });
        return get().answerBandCrossing(regionId, before, regionalTotal(r.regional));
      },

      bumpRegional: (regionId, axis, d) => {
        const s = get();
        const cur = heatPair(s.regional[regionId]);
        const next = { ...cur, [axis]: clampHeat(cur[axis] + d) };
        const before = regionalTotal(cur);
        set({ regional: { ...s.regional, [regionId]: next } });
        return get().answerBandCrossing(regionId, before, regionalTotal(next));
      },

      clearBandsFired: (regionId) =>
        set((s) => {
          const bandsFired = { ...s.bandsFired };
          delete bandsFired[regionId];
          return { bandsFired };
        }),

      /**
       * A region rising into Warm, Hot, Critical, or Intervention advances one
       * relevant Pressure Track by 1, the first time it reaches that band. When
       * the region has no track to carry it, the crossing is reported without
       * one so the GM can establish a response rather than invent Pressure.
       */
      answerBandCrossing: (regionId, before, after) => {
        const band = bandCrossedUpward(before, after);
        if (!band) return null;
        const s = get();
        if ((s.bandsFired[regionId] ?? []).includes(band)) return null;

        const hidden = new Set(s.hiddenTracks);
        const candidates: { id: string; name: string; total: number; filled: number }[] = [];
        for (const l of LOCATIONS) {
          if (l.region !== regionId) continue;
          for (const t of l.tracks) {
            if (hidden.has(t.id)) continue;
            candidates.push({ id: t.id, name: t.name, total: t.total, filled: s.pressure[t.id] ?? t.filled });
          }
        }
        for (const t of s.customTracks) {
          if (hidden.has(t.id) || LOCATIONS_BY_ID[t.locationId]?.region !== regionId) continue;
          candidates.push({ id: t.id, name: t.name, total: t.total, filled: s.pressure[t.id] ?? 0 });
        }
        // Prefer a track with room; a full track cannot absorb the escalation.
        const target = candidates.find((t) => t.filled < t.total);

        set({ bandsFired: { ...s.bandsFired, [regionId]: [...(s.bandsFired[regionId] ?? []), band] } });
        if (!target) return { region: regionId, band, trackName: null };
        get().setPressure(target.id, target.filled + 1, target.total);
        return { region: regionId, band, trackName: target.name };
      },

      decayHeat: () => {
        const { heat, regional, remote } = get();
        const nextHeat = { ...heat };
        let cooled = 0;
        // Local Action Heat cools during absence; Local Pattern never does.
        for (const l of LOCATIONS) {
          const cur = heat[l.id] ?? l.heat;
          const state = heatState(cur).name;
          if (cur > 0 && state !== "Critical" && state !== "Intervention") {
            const nv = clampHeat(cur - 1);
            nextHeat[l.id] = nv;
            remote?.heat(l.id, nv);
            cooled++;
          }
        }
        // Regional Action cools only where Chapter 7 permits it.
        const nextRegional = { ...regional };
        for (const [rid, pair] of Object.entries(regional)) {
          const next = coolRegional(pair);
          if (next.action !== pair.action) {
            nextRegional[rid] = next;
            cooled++;
          }
        }
        set({ heat: nextHeat, regional: nextRegional });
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
      version: 1,
      // v0 stored one scalar per location. That value was Local Action Heat, so
      // it carries over unchanged; the Pattern axis and the regional subtotals
      // start empty and fill through play.
      migrate: (persisted: unknown, version: number) => {
        const s = (persisted ?? {}) as Record<string, unknown>;
        if (version < 1) {
          s.localPattern = s.localPattern ?? {};
          s.regional = s.regional ?? {};
          s.bandsFired = s.bandsFired ?? {};
        }
        return s as unknown as RegionState;
      },
      partialize: (s) => ({ heat: s.heat, localPattern: s.localPattern, regional: s.regional, bandsFired: s.bandsFired, pressure: s.pressure, morality: s.morality, notes: s.notes, selected: s.selected, selectedRegion: s.selectedRegion, selectedIntrigue: s.selectedIntrigue, customTracks: s.customTracks, hiddenTracks: s.hiddenTracks }),
    },
  ),
);

/** Heat for a location, falling back to its seeded value. */
export function locationHeat(heat: Record<string, number>, id: string): number {
  return heat[id] ?? LOCATIONS_BY_ID[id]?.heat ?? 0;
}

/**
 * A region's Heat: Regional Action plus Regional Pattern (Chapter 7). This is
 * the only value that sets the band. Local records never count toward it
 * directly; they must propagate first.
 */
export function regionHeatFor(regionId: string, regional: Record<string, HeatPair>): number {
  return regionalTotal(regional[regionId]);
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
