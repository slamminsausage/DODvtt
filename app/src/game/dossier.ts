import {
  campaignPackSchema,
  type CampaignPack, type WorldProfile, type SiteProfile,
  type CampaignDocument, type Agenda, type ResearchProgram,
} from "@/content/schema/dossier";

/**
 * Campaign Pack handling: parse, merge, export. Pure, so the import flow is
 * testable without a store or a file input.
 *
 * The merge rule is deliberately dumb and predictable: id is the key, an
 * incoming record replaces the record with that id in place, anything else is
 * appended. That makes a pack safe to re-import after an edit (you get an
 * update, not a duplicate) and makes hand-authored ids meaningful.
 */

export interface DossierContent {
  worlds: WorldProfile[];
  sites: SiteProfile[];
  documents: CampaignDocument[];
  agendas: Agenda[];
  research: ResearchProgram[];
}

export const EMPTY_DOSSIER: DossierContent = {
  worlds: [], sites: [], documents: [], agendas: [], research: [],
};

/** The collections a pack can carry, in the order the UI lists them. */
export const DOSSIER_SECTIONS = ["worlds", "sites", "documents", "agendas", "research"] as const;
export type DossierSection = (typeof DOSSIER_SECTIONS)[number];

export const SECTION_LABEL: Record<DossierSection, string> = {
  worlds: "Worlds", sites: "Sites", documents: "Files", agendas: "Agendas", research: "Research",
};

export type ParseResult =
  | { ok: true; pack: CampaignPack }
  | { ok: false; errors: string[] };

/** Validate an already-parsed value against the pack schema. */
export function parsePack(raw: unknown): ParseResult {
  const result = campaignPackSchema.safeParse(raw);
  if (result.success) return { ok: true, pack: result.data };
  return {
    ok: false,
    errors: result.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`),
  };
}

/** Parse pack JSON text, reporting a syntax error the same way as a shape error. */
export function parsePackJson(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    return { ok: false, errors: [`Not valid JSON: ${e instanceof Error ? e.message : String(e)}`] };
  }
  return parsePack(raw);
}

/** How many records a pack carries, per section (zero-count sections included). */
export function packCounts(pack: CampaignPack): Record<DossierSection, number> {
  return {
    worlds: pack.worlds.length,
    sites: pack.sites.length,
    documents: pack.documents.length,
    agendas: pack.agendas.length,
    research: pack.research.length,
  };
}

/** One-line description of what installing a pack would do. */
export function packSummary(pack: CampaignPack): string {
  const counts = packCounts(pack);
  const parts = DOSSIER_SECTIONS
    .filter((s) => counts[s] > 0)
    .map((s) => `${counts[s]} ${SECTION_LABEL[s].toLowerCase()}`);
  return parts.length ? parts.join(" · ") : "nothing";
}

interface Identified { id: string }

/** Replace by id in place, append what is new. Returns the counts of each. */
function mergeById<T extends Identified>(current: T[], incoming: T[]): { next: T[]; added: number; replaced: number } {
  const next = [...current];
  let added = 0;
  let replaced = 0;
  for (const record of incoming) {
    const at = next.findIndex((x) => x.id === record.id);
    if (at >= 0) {
      next[at] = record;
      replaced += 1;
    } else {
      next.push(record);
      added += 1;
    }
  }
  return { next, added, replaced };
}

export interface MergeResult {
  next: DossierContent;
  added: number;
  replaced: number;
}

/** Install a pack over existing content. */
export function mergePack(current: DossierContent, pack: CampaignPack): MergeResult {
  const worlds = mergeById(current.worlds, pack.worlds);
  const sites = mergeById(current.sites, pack.sites);
  const documents = mergeById(current.documents, pack.documents);
  const agendas = mergeById(current.agendas, pack.agendas);
  const research = mergeById(current.research, pack.research);
  const all = [worlds, sites, documents, agendas, research];
  return {
    next: {
      worlds: worlds.next, sites: sites.next, documents: documents.next,
      agendas: agendas.next, research: research.next,
    },
    added: all.reduce((n, r) => n + r.added, 0),
    replaced: all.reduce((n, r) => n + r.replaced, 0),
  };
}

/**
 * References that point at a world or site the content does not contain. A
 * pack that names a world it does not define still imports (a table may add
 * the world later), so this is a warning surfaced in the UI, not an error.
 */
export function danglingRefs(content: DossierContent): string[] {
  const worldIds = new Set(content.worlds.map((w) => w.id));
  const siteIds = new Set(content.sites.map((s) => s.id));
  const out: string[] = [];
  const checkWorld = (label: string, id: string | undefined) => {
    if (id && !worldIds.has(id)) out.push(`${label} references unknown world "${id}"`);
  };
  const checkSite = (label: string, id: string | undefined) => {
    if (id && !siteIds.has(id)) out.push(`${label} references unknown site "${id}"`);
  };
  for (const s of content.sites) checkWorld(`Site "${s.name}"`, s.worldId);
  for (const d of content.documents) {
    checkWorld(`File "${d.title}"`, d.worldId);
    checkSite(`File "${d.title}"`, d.siteId);
  }
  for (const a of content.agendas) checkWorld(`Agenda "${a.title}"`, a.worldId);
  for (const r of content.research) {
    checkWorld(`Research "${r.name}"`, r.worldId);
    checkSite(`Research "${r.name}"`, r.siteId);
  }
  return out;
}

/** Everything currently held, as a pack ready to write to a file. */
export function exportPack(content: DossierContent, meta: CampaignPack["meta"]): CampaignPack {
  return { meta, ...content };
}

/** Sites belonging to a world, in insertion order. */
export function sitesOfWorld(content: DossierContent, worldId: string): SiteProfile[] {
  return content.sites.filter((s) => s.worldId === worldId);
}

/** Files found at a site, or anywhere on a world when no site is given. */
export function filesAt(content: DossierContent, worldId: string, siteId?: string): CampaignDocument[] {
  return content.documents.filter((d) =>
    siteId ? d.siteId === siteId : d.worldId === worldId,
  );
}
