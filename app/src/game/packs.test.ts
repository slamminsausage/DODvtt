import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parsePackJson, mergePack, danglingRefs, EMPTY_DOSSIER } from "./dossier";

/**
 * The packs shipped in /packs are worked examples of the authoring format
 * (see CONTENT_AUTHORING.md). Validate them here so a schema change cannot
 * silently leave the reference material behind.
 */
const PACK_DIR = join(__dirname, "../../../packs");
const files = readdirSync(PACK_DIR).filter((f) => f.endsWith(".json"));

/** The repo bans em-dashes in prose; packs are prose. Escaped so this file is clean too. */
const EM_DASH = "\u2014";

describe("shipped campaign packs", () => {
  it("finds at least one pack to check", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)("%s parses and resolves its own references", (file) => {
    const parsed = parsePackJson(readFileSync(join(PACK_DIR, file), "utf8"));
    expect(parsed.ok ? [] : parsed.errors).toEqual([]);
    if (!parsed.ok) return;
    expect(danglingRefs(mergePack(EMPTY_DOSSIER, parsed.pack).next)).toEqual([]);
  });

  it.each(files)("%s uses no em-dashes", (file) => {
    expect(readFileSync(join(PACK_DIR, file), "utf8")).not.toContain(EM_DASH);
  });
});
