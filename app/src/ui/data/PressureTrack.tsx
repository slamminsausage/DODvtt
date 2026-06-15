import React from "react";

export type PressureVariant = "pressure" | "heat" | "engine" | "grit" | "bubble";
export type PressureShape = "square" | "circle";
export type PressureSizeName = "sm" | "md" | "lg";

export interface PressureTrackProps extends React.HTMLAttributes<HTMLDivElement> {
  filled?: number;
  total?: number;
  label?: React.ReactNode;
  caption?: React.ReactNode;
  variant?: PressureVariant;
  shape?: PressureShape;
  size?: PressureSizeName;
}

/**
 * PressureTrack — segmented progress for Pressure Tracks, Heat, Grit, or the
 * Bubble advancement system. Ported from components/data/PressureTrack.jsx.
 */
export function PressureTrack({
  filled = 0,
  total = 8,
  label = null,
  caption = null,
  variant = "pressure",
  shape = "square",
  size = "md",
  style = {},
  ...rest
}: PressureTrackProps) {
  const palettes: Record<PressureVariant, { on: string; edge: string }> = {
    pressure: { on: "var(--rust-500)", edge: "var(--rust-400)" },
    heat: { on: "var(--heat-500)", edge: "var(--heat-400)" },
    engine: { on: "var(--signal-amber)", edge: "var(--signal-amber)" },
    grit: { on: "var(--status-ok)", edge: "#9bb574" },
    bubble: { on: "var(--bone-100)", edge: "var(--bone-300)" },
  };
  const p = palettes[variant] || palettes.pressure;
  const dim = { sm: 12, md: 18, lg: 24 }[size];
  const isCircle = shape === "circle" || variant === "bubble";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", ...style }} {...rest}>
      {(label || total != null) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px" }}>
          {label && (
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "10px",
                textTransform: "uppercase",
                letterSpacing: "0.16em",
                color: "var(--text-muted)",
              }}
            >
              {label}
            </span>
          )}
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              letterSpacing: "0.08em",
              color: filled >= total ? p.edge : "var(--text-faint)",
            }}
          >
            {filled}/{total}
          </span>
        </div>
      )}
      <div style={{ display: "flex", gap: "3px", flexWrap: "wrap" }}>
        {Array.from({ length: total }, (_, i) => {
          const on = i < filled;
          return (
            <span
              key={i}
              style={{
                width: dim,
                height: dim,
                borderRadius: isCircle ? "999px" : "var(--radius-xs)",
                background: on ? p.on : "transparent",
                border: `1.5px solid ${on ? p.edge : "var(--ink-600)"}`,
                boxShadow: on ? "inset 0 0 0 1px rgba(0,0,0,0.25)" : "none",
                transition: "background var(--dur-fast) var(--ease-mech)",
              }}
            />
          );
        })}
      </div>
      {caption && (
        <span style={{ fontFamily: "var(--font-body)", fontSize: "11px", color: "var(--text-faint)" }}>
          {caption}
        </span>
      )}
    </div>
  );
}
