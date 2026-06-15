import React from "react";

export type PanelTone = "dark" | "sunken" | "paper" | "void";

export interface PanelProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  label?: React.ReactNode;
  tone?: PanelTone;
  ticks?: boolean;
  chamfer?: boolean;
  accent?: boolean;
  grain?: boolean;
  bodyStyle?: React.CSSProperties;
}

/**
 * Panel — the core surface container. A field-document plate.
 * Ported from components/core/Panel.jsx.
 */
export function Panel({
  children,
  title = null,
  label = null,
  tone = "dark",
  ticks = false,
  chamfer = false,
  accent = false,
  grain = true,
  style = {},
  bodyStyle = {},
  ...rest
}: PanelProps) {
  const tones: Record<PanelTone, { bg: string; fg: string; bd: string }> = {
    dark: { bg: "var(--surface-2)", fg: "var(--bone-100)", bd: "var(--ink-700)" },
    sunken: { bg: "var(--ink-900)", fg: "var(--bone-100)", bd: "var(--ink-700)" },
    paper: { bg: "var(--bone-200)", fg: "var(--ink-900)", bd: "var(--bone-400)" },
    void: { bg: "var(--ink-void)", fg: "var(--bone-100)", bd: "var(--ink-600)" },
  };
  const t = tones[tone] || tones.dark;
  const isPaper = tone === "paper";

  return (
    <section
      style={{
        position: "relative",
        background: t.bg,
        color: t.fg,
        border: `1px solid ${accent ? "var(--rust-600)" : t.bd}`,
        borderTop: accent ? "2px solid var(--rust-500)" : `1px solid ${t.bd}`,
        borderRadius: chamfer ? 0 : "var(--radius-sm)",
        clipPath: chamfer ? "var(--clip-chamfer)" : "none",
        boxShadow: "var(--shadow-panel)",
        overflow: "hidden",
        ...style,
      }}
      {...rest}
    >
      {grain && (
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            backgroundImage: "var(--tex-grain)",
            backgroundSize: "160px",
            opacity: isPaper ? 0.08 : 0.05,
            mixBlendMode: "overlay",
            zIndex: 0,
          }}
        />
      )}
      {ticks && <Ticks paper={isPaper} />}

      {(title || label) && (
        <header
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: "12px",
            padding: "10px 14px",
            borderBottom: `1px solid ${isPaper ? "var(--bone-400)" : "var(--ink-700)"}`,
            background: isPaper ? "rgba(0,0,0,0.04)" : "rgba(0,0,0,0.25)",
          }}
        >
          {title && (
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                fontSize: "16px",
                margin: 0,
                color: isPaper ? "var(--ink-900)" : "var(--bone-50)",
              }}
            >
              {title}
            </h3>
          )}
          {label && (
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "10px",
                textTransform: "uppercase",
                letterSpacing: "0.18em",
                color: isPaper ? "var(--rust-600)" : "var(--rust-400)",
              }}
            >
              {label}
            </span>
          )}
        </header>
      )}

      <div style={{ position: "relative", zIndex: 1, padding: "14px", ...bodyStyle }}>
        {children}
      </div>
    </section>
  );
}

function Ticks({ paper }: { paper: boolean }) {
  const c = paper ? "var(--rust-600)" : "var(--rust-500)";
  const common: React.CSSProperties = {
    position: "absolute",
    width: "12px",
    height: "12px",
    zIndex: 2,
    pointerEvents: "none",
  };
  return (
    <>
      <span style={{ ...common, top: 5, left: 5, borderTop: `1px solid ${c}`, borderLeft: `1px solid ${c}` }} />
      <span style={{ ...common, top: 5, right: 5, borderTop: `1px solid ${c}`, borderRight: `1px solid ${c}` }} />
      <span style={{ ...common, bottom: 5, left: 5, borderBottom: `1px solid ${c}`, borderLeft: `1px solid ${c}` }} />
      <span style={{ ...common, bottom: 5, right: 5, borderBottom: `1px solid ${c}`, borderRight: `1px solid ${c}` }} />
    </>
  );
}
