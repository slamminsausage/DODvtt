import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CODEX } from "@/content/data";
import { renderBlock } from "@/content/blocks/registry";
import { BrandMark } from "@/ui";

type Chapter = (typeof CODEX.chapters)[number];

/** All searchable text in a chapter: title, lede, and every block's prose. */
function chapterText(c: Chapter): string {
  const parts: string[] = [c.title, c.lede];
  for (const b of c.blocks) {
    if ("text" in b && b.text) parts.push(b.text);
    if (b.type === "callout" && b.label) parts.push(b.label);
    if (b.type === "table") {
      parts.push(...b.cols);
      for (const row of b.rows) parts.push(...row);
    }
    if (b.type === "steps") for (const it of b.items) parts.push(it.t, it.d);
  }
  return parts.join(" ").toLowerCase();
}

/**
 * The Field Codex, the in-app rulebook. Sidebar chapter nav + a prose reading
 * column rendered entirely from typed Codex data via the block registry. The
 * search box filters the nav by any text in a chapter (title, prose, tables).
 */
export function CodexPage() {
  const { chapterId } = useParams();
  const navigate = useNavigate();
  const chapters = CODEX.chapters;
  const active = chapters.find((c) => c.id === chapterId) ?? chapters[0];

  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const matches = React.useMemo(() => {
    if (!q) return null; // null = no filter
    return new Set(chapters.filter((c) => chapterText(c).includes(q)).map((c) => c.id));
  }, [q, chapters]);

  return (
    <div className="dod-responsive-grid" style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: "var(--space-8)", alignItems: "start" }}>
      <nav style={{ position: "sticky", top: "var(--space-7)", display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
        <BrandMark size={76} opacity={0.28} style={{ marginBottom: "var(--space-3)" }} />
        <div className="dod-label" style={{ marginBottom: "var(--space-3)" }}>{CODEX.meta.code}</div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search the codex…"
          aria-label="Search the codex"
          style={{
            marginBottom: "var(--space-3)", width: "100%", boxSizing: "border-box",
            background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)",
            padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)",
          }}
        />
        {matches && matches.size === 0 && (
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", padding: "var(--space-2)" }}>
            No chapters match “{query.trim()}”.
          </div>
        )}
        {(["mechanics", "lore"] as const).map((section) => {
          const inSection = chapters.filter((c) => c.section === section && (!matches || matches.has(c.id)));
          if (inSection.length === 0) return null;
          return (
            <div key={section} style={{ marginBottom: "var(--space-4)" }}>
              <div className="dod-label" style={{ color: "var(--rust-400)", margin: "var(--space-2) 0 var(--space-2) var(--space-2)" }}>
                {section === "mechanics" ? "Mechanics" : "Lore"}
              </div>
              {inSection.map((c) => {
                const on = c.id === active.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => navigate(`/codex/${c.id}`)}
                    style={{
                      display: "flex", alignItems: "baseline", textAlign: "left", width: "100%",
                      padding: "var(--space-2) var(--space-3)",
                      background: on ? "var(--ink-800)" : "transparent",
                      border: "none",
                      borderLeft: `2px solid ${on ? "var(--rust-500)" : "transparent"}`,
                      color: on ? "var(--bone-50)" : "var(--text-muted)",
                      cursor: "pointer",
                      fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase",
                      letterSpacing: "0.04em", fontSize: "var(--fs-body-s)",
                    }}
                  >
                    {c.title}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      <article style={{ maxWidth: "var(--w-prose)", position: "relative" }}>
        <BrandMark size={132} opacity={0.08} style={{ position: "absolute", right: 0, top: 0, pointerEvents: "none" }} />
        <div className="dod-label" style={{ marginBottom: "var(--space-2)" }}>{active.section === "lore" ? "Lore" : "Mechanics"}</div>
        <h1 style={{ fontSize: "var(--fs-display-m)", marginBottom: "var(--space-3)", position: "relative" }}>{active.title}</h1>
        <p style={{ fontFamily: "var(--font-body)", fontStyle: "italic", fontSize: "var(--fs-title)", color: "var(--bone-300)", marginBottom: "var(--space-7)" }}>
          {active.lede}
        </p>
        {active.blocks.map((b, i) => renderBlock(b, i))}
      </article>
    </div>
  );
}
