import React from "react";
import type { CodexBlock, CalloutTone } from "../schema/codex";
import { HEAT_ZONES } from "@/game/heat";
import { HeliosReach } from "@/features/codex/HeliosReach";

/**
 * Block renderer registry. Each Codex block type maps to a renderer here;
 * adding a new content type means adding one schema variant + one entry below,
 * with no changes to the reader feature.
 */

const CALLOUT_COLORS: Record<CalloutTone, string> = {
  engine: "var(--signal-amber)",
  cia: "var(--force-cia)",
  rust: "var(--rust-400)",
  heat: "var(--heat-400)",
};

function Paragraph({ text }: { text: string }) {
  return (
    <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-l)", lineHeight: "var(--lh-body)", color: "var(--text-body)", marginBottom: "var(--space-5)" }}>
      {text}
    </p>
  );
}

function Callout({ tone, label, text }: { tone: CalloutTone; label?: string; text: string }) {
  const c = CALLOUT_COLORS[tone];
  return (
    <div style={{ borderLeft: `2px solid ${c}`, background: "rgba(255,255,255,0.02)", padding: "var(--space-4) var(--space-5)", marginBottom: "var(--space-5)" }}>
      {label && (
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", textTransform: "uppercase", color: c, marginBottom: "var(--space-2)" }}>
          {label}
        </div>
      )}
      <div style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body)", lineHeight: "var(--lh-body)", color: "var(--text-body)" }}>{text}</div>
    </div>
  );
}

function Quote({ text }: { text: string }) {
  return (
    <blockquote style={{ borderLeft: "2px solid var(--ink-600)", margin: `0 0 var(--space-5) 0`, padding: "var(--space-2) var(--space-5)", fontFamily: "var(--font-body)", fontStyle: "italic", fontSize: "var(--fs-body-l)", lineHeight: "var(--lh-body)", color: "var(--bone-300)" }}>
      {text}
    </blockquote>
  );
}

function Table({ widths, cols, rows }: { widths?: string; cols: string[]; rows: string[][] }) {
  const grid = widths ?? cols.map(() => "1fr").join(" ");
  return (
    <div style={{ border: "1px solid var(--ink-700)", marginBottom: "var(--space-5)", overflow: "hidden", borderRadius: "var(--radius-sm)" }}>
      <div style={{ display: "grid", gridTemplateColumns: grid, background: "var(--ink-900)", borderBottom: "1px solid var(--ink-700)" }}>
        {cols.map((c, i) => (
          <div key={i} style={{ padding: "var(--space-3) var(--space-4)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", textTransform: "uppercase", color: "var(--rust-400)" }}>
            {c}
          </div>
        ))}
      </div>
      {rows.map((row, ri) => (
        <div key={ri} style={{ display: "grid", gridTemplateColumns: grid, background: ri % 2 ? "rgba(255,255,255,0.015)" : "transparent", borderTop: ri ? "1px solid var(--ink-800)" : "none" }}>
          {row.map((cell, ci) => (
            <div key={ci} style={{ padding: "var(--space-3) var(--space-4)", fontFamily: ci === 0 ? "var(--font-mono)" : "var(--font-body)", fontSize: "var(--fs-body-s)", lineHeight: "var(--lh-snug)", color: ci === 0 ? "var(--bone-100)" : "var(--text-body)" }}>
              {cell}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Steps({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ol style={{ listStyle: "none", padding: 0, margin: `0 0 var(--space-5) 0` }}>
      {items.map((s, i) => (
        <li key={i} style={{ display: "flex", gap: "var(--space-4)", borderLeft: "2px solid var(--rust-600)", paddingLeft: "var(--space-4)", marginBottom: "var(--space-4)" }}>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-display-s)", color: "var(--signal-amber)", lineHeight: 1 }}>{i + 1}</span>
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "var(--ls-display)", fontSize: "var(--fs-title)", color: "var(--bone-50)" }}>{s.t}</div>
            <div style={{ fontFamily: "var(--font-body)", fontStyle: "italic", color: "var(--bone-300)", fontSize: "var(--fs-body)" }}>{s.d}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Mono({ text }: { text: string }) {
  return (
    <pre className="dod-scanlines" style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", letterSpacing: "var(--ls-mono)", color: "var(--signal-amber)", background: "var(--ink-void)", border: "1px solid var(--signal-amber-dim)", padding: "var(--space-5)", marginBottom: "var(--space-5)", whiteSpace: "pre-wrap", boxShadow: "var(--glow-engine)" }}>
      {text}
    </pre>
  );
}

function DiceLegend() {
  const legend = [
    { face: "1 – 3", sux: "0", note: "Nothing", color: "var(--bone-400)" },
    { face: "4 – 5", sux: "1", note: "One success", color: "var(--rust-400)" },
    { face: "6", sux: "2", note: "Two successes", color: "var(--signal-amber)" },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--space-3)", marginBottom: "var(--space-5)" }}>
      {legend.map((l) => (
        <div key={l.face} style={{ border: `1px solid ${l.color}`, padding: "var(--space-4)", borderRadius: "var(--radius-sm)", textAlign: "center", background: "var(--ink-900)" }}>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-display-s)", color: l.color }}>{l.face}</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", textTransform: "uppercase", color: "var(--text-muted)" }}>{l.sux} SUX · {l.note}</div>
        </div>
      ))}
    </div>
  );
}

function HeatLadder() {
  const ranges = ["0–4", "5–9", "10–14", "15–19", "20+"];
  return (
    <div style={{ marginBottom: "var(--space-5)" }}>
      {HEAT_ZONES.map((z, i) => (
        <div key={z.name} style={{ display: "flex", alignItems: "center", gap: "var(--space-4)", padding: "var(--space-3) 0", borderTop: i ? "1px solid var(--ink-800)" : "none" }}>
          <span style={{ width: 12, height: 12, background: z.colorVar, flex: "0 0 auto" }} />
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "var(--ls-display)", color: "var(--bone-50)", minWidth: 130 }}>{z.name}</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color: "var(--text-muted)" }}>Heat {ranges[i]}</span>
        </div>
      ))}
    </div>
  );
}

/** Render a single Codex block. */
export function renderBlock(block: CodexBlock, key: React.Key): React.ReactNode {
  switch (block.type) {
    case "p":
      return <Paragraph key={key} text={block.text} />;
    case "callout":
      return <Callout key={key} tone={block.tone} label={block.label} text={block.text} />;
    case "quote":
      return <Quote key={key} text={block.text} />;
    case "table":
      return <Table key={key} widths={block.widths} cols={block.cols} rows={block.rows} />;
    case "steps":
      return <Steps key={key} items={block.items} />;
    case "mono":
      return <Mono key={key} text={block.text} />;
    case "diceLegend":
      return <DiceLegend key={key} />;
    case "heatLadder":
      return <HeatLadder key={key} />;
    case "heliosReach":
      return <HeliosReach key={key} />;
    default:
      return null;
  }
}
