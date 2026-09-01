import { z } from "zod";
import { voiceSchema } from "./world";

/**
 * Campaign Pack: the authored layer of a campaign, as data.
 *
 * The seeded content in `content/data/` is the published setting (The Dry, its
 * regions, its painted map). A Campaign Pack is everything a table invents on
 * top of it: other worlds, sites on those worlds, found documents (terminal
 * logs, dossiers, transmissions), the agendas factions are actually running,
 * and research programmes. It is a plain JSON file, so it can be written by
 * hand, generated, diffed, committed, and handed to another GM.
 *
 * Every array defaults to empty, so a pack that carries a single terminal log
 * is as valid as one that seeds a whole planet. Ids are the merge key: an
 * incoming record with an existing id replaces it, anything else is added.
 * See CONTENT_AUTHORING.md for the authoring spec.
 */

/** Readable names for the institutional voices, for the file editor's picker. */
export const voiceLabels: Record<string, string> = {
  engine: "Engine (system, procedural)",
  cia: "CIA (corporate, deniable)",
  iem: "IEM (institutional, measured)",
  field: "Field (a person, writing fast)",
};

/** Kinds of place a campaign can hang content on. */
export const worldKindSchema = z.enum(["planet", "moon", "station", "ship", "orbital", "reach"]);
export type WorldKind = z.infer<typeof worldKindSchema>;

export const worldSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: worldKindSchema.default("planet"),
  /** One or two sentences a player would get on approach. */
  summary: z.string().default(""),
  /** Who actually runs the place, whatever the charter says. */
  control: z.string().default(""),
  /** GM-only: what is really going on here. */
  gm: z.string().default(""),
  notes: z.string().default(""),
});
export type WorldProfile = z.infer<typeof worldSchema>;

export const siteKindSchema = z.enum([
  "settlement", "facility", "terminal", "ruin", "route", "orbital", "wreck", "camp",
]);
export type SiteKind = z.infer<typeof siteKindSchema>;

export const siteSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** World this site sits on. Unresolved ids still import; the UI flags them. */
  worldId: z.string(),
  kind: siteKindSchema.default("facility"),
  summary: z.string().default(""),
  /** Who holds it, if anyone. */
  holder: z.string().default(""),
  gm: z.string().default(""),
  notes: z.string().default(""),
});
export type SiteProfile = z.infer<typeof siteSchema>;

/** What sort of found text a document is. Drives how the reader frames it. */
export const documentKindSchema = z.enum([
  "terminal", "dossier", "transmission", "research", "ledger", "manifest", "testimony", "notice",
]);
export type DocumentKind = z.infer<typeof documentKindSchema>;

/** How hard the thing is to reach. Not a rule, a prompt for the opposition pool. */
export const accessSchema = z.enum(["open", "restricted", "sealed", "black"]);
export type AccessLevel = z.infer<typeof accessSchema>;

export const documentSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: documentKindSchema.default("terminal"),
  /** Where it is found. Either may be omitted for a free-floating file. */
  worldId: z.string().optional(),
  siteId: z.string().optional(),
  access: accessSchema.default("restricted"),
  /** Institutional voice for the copy (engine, cia, iem, field). */
  voice: voiceSchema.default("engine"),
  /** Header line: who filed it, under what code. */
  author: z.string().default(""),
  /** In-world date stamp, free text so any calendar works. */
  filed: z.string().default(""),
  /** The text itself. Blank lines separate paragraphs. */
  body: z.string().default(""),
  /** Passages the file will not surrender without more work. */
  redactions: z.array(z.string()).default([]),
  /** What a table learns by reading it. GM-facing. */
  reveals: z.array(z.string()).default([]),
  /** Agendas this file is evidence for. */
  agendaIds: z.array(z.string()).default([]),
});
export type CampaignDocument = z.infer<typeof documentSchema>;

/** A clock: the shape the Pressure Track component already renders. */
export const clockSchema = z.object({
  name: z.string().default("Progress"),
  total: z.number().int().min(1).max(12).default(6),
  filled: z.number().int().min(0).default(0),
  caption: z.string().default(""),
});
export type Clock = z.infer<typeof clockSchema>;

export const agendaSchema = z.object({
  id: z.string(),
  title: z.string(),
  /** Faction driving it. A name is enough; an id links to a tracked faction. */
  factionId: z.string().optional(),
  factionName: z.string().default(""),
  worldId: z.string().optional(),
  /** What the faction says it is doing. */
  publicGoal: z.string().default(""),
  /** What it is actually doing. Never shown to players. */
  hiddenGoal: z.string().default(""),
  /** Who is doing it, by name where it matters. */
  actors: z.string().default(""),
  /** What stands in the way, including rival agendas. */
  obstacles: z.string().default(""),
  clock: clockSchema.default({ name: "Progress", total: 6, filled: 0, caption: "" }),
  /** What the table notices as the clock fills, one line per segment or so. */
  tells: z.array(z.string()).default([]),
  notes: z.string().default(""),
});
export type Agenda = z.infer<typeof agendaSchema>;

export const researchStatusSchema = z.enum(["rumoured", "active", "stalled", "suppressed", "recovered"]);
export type ResearchStatus = z.infer<typeof researchStatusSchema>;

export const researchSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** The body of knowledge, e.g. "Builder Tech", "Terraform Core", "Pre-Collapse AI". */
  subject: z.string().default(""),
  status: researchStatusSchema.default("active"),
  worldId: z.string().optional(),
  siteId: z.string().optional(),
  /** Who is running it and why. */
  sponsor: z.string().default(""),
  /** What has been established so far. */
  findings: z.string().default(""),
  /** What it costs to keep going, and who pays. */
  risk: z.string().default(""),
  /** What a Posse would have to supply to move it forward. */
  requirements: z.string().default(""),
  /** What completing it puts in play. */
  unlocks: z.string().default(""),
  clock: clockSchema.default({ name: "Progress", total: 6, filled: 0, caption: "" }),
  notes: z.string().default(""),
});
export type ResearchProgram = z.infer<typeof researchSchema>;

export const packMetaSchema = z.object({
  id: z.string(),
  name: z.string(),
  author: z.string().default(""),
  /** Free-form; bump it when you re-issue a pack so a GM can tell versions apart. */
  version: z.string().default("1"),
  summary: z.string().default(""),
});
export type PackMeta = z.infer<typeof packMetaSchema>;

export const campaignPackSchema = z.object({
  meta: packMetaSchema,
  worlds: z.array(worldSchema).default([]),
  sites: z.array(siteSchema).default([]),
  documents: z.array(documentSchema).default([]),
  agendas: z.array(agendaSchema).default([]),
  research: z.array(researchSchema).default([]),
});
export type CampaignPack = z.infer<typeof campaignPackSchema>;
export type CampaignPackInput = z.input<typeof campaignPackSchema>;
