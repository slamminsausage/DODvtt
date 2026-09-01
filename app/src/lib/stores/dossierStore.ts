import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  mergePack, EMPTY_DOSSIER, type DossierContent, type MergeResult,
} from "@/game/dossier";
import type {
  CampaignPack, WorldProfile, SiteProfile, CampaignDocument, Agenda, ResearchProgram,
} from "@/content/schema/dossier";

/**
 * The campaign's authored content: worlds, sites, found files, agendas, and
 * research. Distinct from `campaignStateStore`, which tracks the rulebook's
 * Chapter 19 settlement and faction records. This store holds whatever the
 * table invents, and it is the target of the Campaign Pack import, so content
 * can be written as JSON outside the app and installed here.
 *
 * Local-first (persisted to localStorage). The store shape is the pack shape
 * minus meta, so export is a straight read.
 */
interface DossierState extends DossierContent {
  /** Install a validated pack. Returns what changed so the UI can report it. */
  install: (pack: CampaignPack) => MergeResult;
  addWorld: (w: WorldProfile) => void;
  updateWorld: (id: string, patch: Partial<WorldProfile>) => void;
  removeWorld: (id: string) => void;
  addSite: (s: SiteProfile) => void;
  updateSite: (id: string, patch: Partial<SiteProfile>) => void;
  removeSite: (id: string) => void;
  addDocument: (d: CampaignDocument) => void;
  updateDocument: (id: string, patch: Partial<CampaignDocument>) => void;
  removeDocument: (id: string) => void;
  addAgenda: (a: Agenda) => void;
  updateAgenda: (id: string, patch: Partial<Agenda>) => void;
  removeAgenda: (id: string) => void;
  addResearch: (r: ResearchProgram) => void;
  updateResearch: (id: string, patch: Partial<ResearchProgram>) => void;
  removeResearch: (id: string) => void;
  clear: () => void;
}

const patchIn = <T extends { id: string }>(list: T[], id: string, patch: Partial<T>): T[] =>
  list.map((x) => (x.id === id ? { ...x, ...patch } : x));

export const useDossierStore = create<DossierState>()(
  persist(
    (set, get) => ({
      ...EMPTY_DOSSIER,
      install: (pack) => {
        const { worlds, sites, documents, agendas, research } = get();
        const result = mergePack({ worlds, sites, documents, agendas, research }, pack);
        set(result.next);
        return result;
      },
      addWorld: (w) => set((s) => ({ worlds: [...s.worlds, w] })),
      updateWorld: (id, patch) => set((s) => ({ worlds: patchIn(s.worlds, id, patch) })),
      // Removing a world leaves its sites and files in place: they keep a
      // dangling reference the UI flags, which is recoverable. Cascading the
      // delete would silently destroy authored text.
      removeWorld: (id) => set((s) => ({ worlds: s.worlds.filter((x) => x.id !== id) })),
      addSite: (site) => set((s) => ({ sites: [...s.sites, site] })),
      updateSite: (id, patch) => set((s) => ({ sites: patchIn(s.sites, id, patch) })),
      removeSite: (id) => set((s) => ({ sites: s.sites.filter((x) => x.id !== id) })),
      addDocument: (d) => set((s) => ({ documents: [...s.documents, d] })),
      updateDocument: (id, patch) => set((s) => ({ documents: patchIn(s.documents, id, patch) })),
      removeDocument: (id) => set((s) => ({ documents: s.documents.filter((x) => x.id !== id) })),
      addAgenda: (a) => set((s) => ({ agendas: [...s.agendas, a] })),
      updateAgenda: (id, patch) => set((s) => ({ agendas: patchIn(s.agendas, id, patch) })),
      removeAgenda: (id) => set((s) => ({ agendas: s.agendas.filter((x) => x.id !== id) })),
      addResearch: (r) => set((s) => ({ research: [...s.research, r] })),
      updateResearch: (id, patch) => set((s) => ({ research: patchIn(s.research, id, patch) })),
      removeResearch: (id) => set((s) => ({ research: s.research.filter((x) => x.id !== id) })),
      clear: () => set({ ...EMPTY_DOSSIER }),
    }),
    {
      name: "dod-dossier-v1",
      partialize: (s) => ({
        worlds: s.worlds, sites: s.sites, documents: s.documents,
        agendas: s.agendas, research: s.research,
      }),
    },
  ),
);

/** Read the content out of the store without subscribing a component to it. */
export function dossierContent(): DossierContent {
  const { worlds, sites, documents, agendas, research } = useDossierStore.getState();
  return { worlds, sites, documents, agendas, research };
}
