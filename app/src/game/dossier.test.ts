import { describe, it, expect } from "vitest";
import {
  parsePack, parsePackJson, mergePack, packSummary, packCounts,
  danglingRefs, exportPack, sitesOfWorld, filesAt,
  EMPTY_DOSSIER, type DossierContent,
} from "./dossier";
import type { CampaignPack, CampaignPackInput } from "@/content/schema/dossier";

const minimal: CampaignPackInput = {
  meta: { id: "test", name: "Test Pack" },
  documents: [{ id: "doc-a", title: "Terminal A" }],
};

function pack(input: CampaignPackInput): CampaignPack {
  const r = parsePack(input);
  if (!r.ok) throw new Error(r.errors.join("; "));
  return r.pack;
}

describe("parsePack", () => {
  it("accepts a pack carrying only meta", () => {
    const r = parsePack({ meta: { id: "x", name: "X" } });
    expect(r.ok).toBe(true);
    if (r.ok) expect(packCounts(r.pack)).toEqual({ worlds: 0, sites: 0, documents: 0, agendas: 0, research: 0 });
  });

  it("fills defaults so authors only write what they care about", () => {
    const p = pack(minimal);
    const doc = p.documents[0];
    expect(doc.kind).toBe("terminal");
    expect(doc.access).toBe("restricted");
    expect(doc.voice).toBe("engine");
    expect(doc.redactions).toEqual([]);
    expect(p.meta.version).toBe("1");
  });

  it("reports the path of a bad field", () => {
    const r = parsePack({ meta: { id: "x", name: "X" }, worlds: [{ id: "w", name: "W", kind: "asteroid" }] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors[0]).toContain("worlds.0.kind");
  });

  it("rejects a pack with no meta", () => {
    expect(parsePack({ documents: [] }).ok).toBe(false);
  });
});

describe("parsePackJson", () => {
  it("round-trips valid JSON", () => {
    const r = parsePackJson(JSON.stringify(minimal));
    expect(r.ok).toBe(true);
  });

  it("names a syntax error rather than throwing", () => {
    const r = parsePackJson("{ nope");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors[0]).toContain("Not valid JSON");
  });
});

describe("mergePack", () => {
  it("appends records the table does not have", () => {
    const r = mergePack(EMPTY_DOSSIER, pack(minimal));
    expect(r.added).toBe(1);
    expect(r.replaced).toBe(0);
    expect(r.next.documents).toHaveLength(1);
  });

  it("replaces by id in place rather than duplicating", () => {
    const first = mergePack(EMPTY_DOSSIER, pack(minimal)).next;
    const second = mergePack(first, pack({
      meta: { id: "test", name: "Test Pack" },
      documents: [{ id: "doc-a", title: "Terminal A, revised" }],
    }));
    expect(second.added).toBe(0);
    expect(second.replaced).toBe(1);
    expect(second.next.documents).toHaveLength(1);
    expect(second.next.documents[0].title).toBe("Terminal A, revised");
  });

  it("keeps the position of a replaced record", () => {
    const base = mergePack(EMPTY_DOSSIER, pack({
      meta: { id: "t", name: "T" },
      documents: [{ id: "a", title: "A" }, { id: "b", title: "B" }, { id: "c", title: "C" }],
    })).next;
    const after = mergePack(base, pack({
      meta: { id: "t", name: "T" },
      documents: [{ id: "b", title: "B2" }],
    })).next;
    expect(after.documents.map((d) => d.id)).toEqual(["a", "b", "c"]);
    expect(after.documents[1].title).toBe("B2");
  });

  it("does not touch sections the pack omits", () => {
    const base = mergePack(EMPTY_DOSSIER, pack({
      meta: { id: "t", name: "T" },
      worlds: [{ id: "w", name: "World" }],
    })).next;
    const after = mergePack(base, pack(minimal)).next;
    expect(after.worlds).toHaveLength(1);
    expect(after.documents).toHaveLength(1);
  });
});

describe("packSummary", () => {
  it("lists only the sections that carry records", () => {
    const p = pack({
      meta: { id: "t", name: "T" },
      worlds: [{ id: "w", name: "W" }],
      documents: [{ id: "d", title: "D" }],
    });
    expect(packSummary(p)).toBe("1 worlds · 1 files");
  });

  it("says so when a pack is empty", () => {
    expect(packSummary(pack({ meta: { id: "t", name: "T" } }))).toBe("nothing");
  });
});

describe("danglingRefs", () => {
  const content = (input: CampaignPackInput): DossierContent => mergePack(EMPTY_DOSSIER, pack(input)).next;

  it("is quiet when every reference resolves", () => {
    const c = content({
      meta: { id: "t", name: "T" },
      worlds: [{ id: "w", name: "W" }],
      sites: [{ id: "s", name: "S", worldId: "w" }],
      documents: [{ id: "d", title: "D", worldId: "w", siteId: "s" }],
    });
    expect(danglingRefs(c)).toEqual([]);
  });

  it("flags a file filed against a world that is not in the content", () => {
    const c = content({
      meta: { id: "t", name: "T" },
      documents: [{ id: "d", title: "Terminal", worldId: "tech-world" }],
    });
    expect(danglingRefs(c)).toEqual(['File "Terminal" references unknown world "tech-world"']);
  });
});

describe("lookups", () => {
  const c = mergePack(EMPTY_DOSSIER, pack({
    meta: { id: "t", name: "T" },
    worlds: [{ id: "w1", name: "One" }, { id: "w2", name: "Two" }],
    sites: [{ id: "s1", name: "S1", worldId: "w1" }, { id: "s2", name: "S2", worldId: "w2" }],
    documents: [
      { id: "d1", title: "D1", worldId: "w1", siteId: "s1" },
      { id: "d2", title: "D2", worldId: "w1" },
    ],
  })).next;

  it("finds the sites of a world", () => {
    expect(sitesOfWorld(c, "w1").map((s) => s.id)).toEqual(["s1"]);
  });

  it("finds files by site, and by world when no site is given", () => {
    expect(filesAt(c, "w1", "s1").map((d) => d.id)).toEqual(["d1"]);
    expect(filesAt(c, "w1").map((d) => d.id)).toEqual(["d1", "d2"]);
  });
});

describe("exportPack", () => {
  it("round-trips through JSON back into a valid pack", () => {
    const c = mergePack(EMPTY_DOSSIER, pack(minimal)).next;
    const out = exportPack(c, { id: "out", name: "Out", author: "", version: "2", summary: "" });
    const back = parsePackJson(JSON.stringify(out));
    expect(back.ok).toBe(true);
    if (back.ok) expect(back.pack.documents[0].title).toBe("Terminal A");
  });
});
