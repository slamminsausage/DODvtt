import { create } from "zustand";

/** A movable piece on the shared map (a Gunslinger, an NPC, a marker). */
export interface MapToken {
  id: string;
  label: string;
  x: number; // viewBox coords (0–1000)
  y: number;
  characterId?: string | null;
  color?: string;
  updatedAt?: string;
}

export interface TokensRemote {
  upsert: (t: MapToken) => void;
  remove: (id: string) => void;
}

interface TokensState {
  tokens: Record<string, MapToken>;
  remote: TokensRemote | null;
  add: (t: MapToken) => void;
  move: (id: string, x: number, y: number) => void;
  remove: (id: string) => void;
  setRemote: (r: TokensRemote | null) => void;
  hydrate: (tokens: MapToken[]) => void;
  applyRemoteUpsert: (t: MapToken) => void;
  applyRemoteRemove: (id: string) => void;
  clear: () => void;
}

function stamp(t: MapToken): MapToken {
  return { ...t, updatedAt: new Date().toISOString() };
}

export const useTokensStore = create<TokensState>((set, get) => ({
  tokens: {},
  remote: null,
  add: (t) => {
    const next = stamp(t);
    set((s) => ({ tokens: { ...s.tokens, [next.id]: next } }));
    get().remote?.upsert(next);
  },
  move: (id, x, y) => {
    const cur = get().tokens[id];
    if (!cur) return;
    const next = stamp({ ...cur, x, y });
    set((s) => ({ tokens: { ...s.tokens, [id]: next } }));
    get().remote?.upsert(next);
  },
  remove: (id) => {
    set((s) => {
      const tokens = { ...s.tokens };
      delete tokens[id];
      return { tokens };
    });
    get().remote?.remove(id);
  },
  setRemote: (remote) => set({ remote }),
  hydrate: (tokens) => set({ tokens: Object.fromEntries(tokens.map((t) => [t.id, t])) }),
  // Last-writer-wins: ignore the remote echo if our local copy is newer.
  applyRemoteUpsert: (t) =>
    set((s) => {
      const cur = s.tokens[t.id];
      if (cur?.updatedAt && t.updatedAt && t.updatedAt <= cur.updatedAt) return s;
      return { tokens: { ...s.tokens, [t.id]: t } };
    }),
  applyRemoteRemove: (id) =>
    set((s) => {
      const tokens = { ...s.tokens };
      delete tokens[id];
      return { tokens };
    }),
  clear: () => set({ tokens: {} }),
}));
