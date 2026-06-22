import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LocationType } from "@/content/schema/world";

/**
 * GM homebrew: custom map locations the table invents, layered over the canon
 * survey. Local-first (persisted to localStorage); the shape mirrors the seam
 * the custom-tracks store uses, so cloud sync can be added later the same way.
 */
export interface CustomLocation {
  id: string;
  name: string;
  type: LocationType;
  region: string;
  /** viewBox coordinates on the 1000x1000 disc. */
  x: number;
  y: number;
  heat: number;
  blurb: string;
}

interface CustomLocationsState {
  locations: CustomLocation[];
  add: (loc: CustomLocation) => void;
  update: (id: string, patch: Partial<CustomLocation>) => void;
  move: (id: string, x: number, y: number) => void;
  remove: (id: string) => void;
}

export const useCustomLocations = create<CustomLocationsState>()(
  persist(
    (set) => ({
      locations: [],
      add: (loc) => set((s) => ({ locations: [...s.locations, loc] })),
      update: (id, patch) =>
        set((s) => ({ locations: s.locations.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),
      move: (id, x, y) =>
        set((s) => ({ locations: s.locations.map((l) => (l.id === id ? { ...l, x, y } : l)) })),
      remove: (id) => set((s) => ({ locations: s.locations.filter((l) => l.id !== id) })),
    }),
    { name: "dod-custom-locations-v1" },
  ),
);

/** Lookup a custom location by id (or undefined). */
export function findCustomLocation(locations: CustomLocation[], id: string | null): CustomLocation | undefined {
  return id ? locations.find((l) => l.id === id) : undefined;
}
