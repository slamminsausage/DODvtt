import { useParams, useNavigate } from "react-router-dom";
import { CODEX } from "@/content/data";
import { renderBlock } from "@/content/blocks/registry";
import { BrandMark } from "@/ui";

/**
 * The Field Codex, the in-app rulebook. Sidebar chapter nav + a prose reading
 * column rendered entirely from typed Codex data via the block registry.
 */
export function CodexPage() {
  const { chapterId } = useParams();
  const navigate = useNavigate();
  const chapters = CODEX.chapters;
  const active = chapters.find((c) => c.id === chapterId) ?? chapters[0];

  return (
    <div className="dod-responsive-grid" style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: "var(--space-8)", alignItems: "start" }}>
      <nav style={{ position: "sticky", top: "var(--space-7)", display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
        <BrandMark size={76} opacity={0.28} style={{ marginBottom: "var(--space-3)" }} />
        <div className="dod-label" style={{ marginBottom: "var(--space-3)" }}>{CODEX.meta.code}</div>
        {(["mechanics", "lore"] as const).map((section) => {
          const inSection = chapters.filter((c) => c.section === section);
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
                      display: "flex", gap: "var(--space-3)", alignItems: "baseline", textAlign: "left", width: "100%",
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
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: on ? "var(--rust-300)" : "var(--text-faint)" }}>{c.num}</span>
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
        <div className="dod-label" style={{ marginBottom: "var(--space-2)" }}>{active.section === "lore" ? "Lore" : "Mechanics"} · Chapter {active.num}</div>
        <h1 style={{ fontSize: "var(--fs-display-m)", marginBottom: "var(--space-3)", position: "relative" }}>{active.title}</h1>
        <p style={{ fontFamily: "var(--font-body)", fontStyle: "italic", fontSize: "var(--fs-title)", color: "var(--bone-300)", marginBottom: "var(--space-7)" }}>
          {active.lede}
        </p>
        {active.blocks.map((b, i) => renderBlock(b, i))}
      </article>
    </div>
  );
}
