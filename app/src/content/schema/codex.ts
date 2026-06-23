import { z } from "zod";

/**
 * Codex content model, schema-first and data-driven.
 *
 * Chapters are arrays of typed blocks. New block types are additive: add a
 * variant here and a renderer in content/blocks/registry.tsx. This is the path
 * to authoring the rulebook (and later loading it from Supabase) without
 * touching feature code.
 */

export const calloutToneSchema = z.enum(["engine", "cia", "rust", "heat"]);
export type CalloutTone = z.infer<typeof calloutToneSchema>;

export const codexBlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("p"), text: z.string() }),
  z.object({
    type: z.literal("callout"),
    tone: calloutToneSchema.default("rust"),
    label: z.string().optional(),
    text: z.string(),
  }),
  z.object({ type: z.literal("quote"), text: z.string() }),
  z.object({
    type: z.literal("table"),
    widths: z.string().optional(),
    cols: z.array(z.string()),
    rows: z.array(z.array(z.string())),
  }),
  z.object({
    type: z.literal("steps"),
    items: z.array(z.object({ t: z.string(), d: z.string() })),
  }),
  z.object({ type: z.literal("mono"), text: z.string() }),
  z.object({ type: z.literal("diceLegend") }),
  z.object({ type: z.literal("heatLadder") }),
  z.object({ type: z.literal("heliosReach") }),
]);
export type CodexBlock = z.infer<typeof codexBlockSchema>;
export type CodexBlockType = CodexBlock["type"];

export const codexSectionSchema = z.enum(["mechanics", "lore"]);
export type CodexSection = z.infer<typeof codexSectionSchema>;

export const chapterSchema = z.object({
  id: z.string(),
  title: z.string(),
  lede: z.string(),
  section: codexSectionSchema.default("mechanics"),
  blocks: z.array(codexBlockSchema),
});
export type Chapter = z.infer<typeof chapterSchema>;

export const codexSchema = z.object({
  meta: z.object({
    code: z.string(),
    title: z.string(),
    subtitle: z.string(),
  }),
  chapters: z.array(chapterSchema),
});
export type Codex = z.infer<typeof codexSchema>;
