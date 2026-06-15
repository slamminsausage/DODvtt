import React from "react";

export type DividerAlign = "left" | "center" | "right";
export type DividerTone = "default" | "accent";

export interface DividerProps {
  label?: React.ReactNode;
  align?: DividerAlign;
  tone?: DividerTone;
  style?: React.CSSProperties;
}

/** Divider — a labeled or plain hairline rule. Ported from components/core/Divider.jsx. */
export function Divider({
  label = null,
  align = "left",
  tone = "default",
  style = {},
  ...rest
}: DividerProps) {
  const lineColor = tone === "accent" ? "var(--rust-600)" : "var(--ink-600)";
  const line: React.CSSProperties = { flex: 1, height: 0, borderTop: `1px solid ${lineColor}` };

  if (!label) {
    return (
      <hr
        style={{ border: 0, borderTop: `1px solid ${lineColor}`, margin: "16px 0", ...style }}
        {...rest}
      />
    );
  }

  const lab = (
    <span
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: "10px",
        textTransform: "uppercase",
        letterSpacing: "0.2em",
        color: "var(--text-muted)",
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
      }}
    >
      <span style={{ width: "6px", height: "6px", background: "var(--rust-500)", display: "inline-block" }} />
      {label}
    </span>
  );

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "16px 0", ...style }} {...rest}>
      {align !== "left" && <span style={line} />}
      {lab}
      {align !== "right" && <span style={line} />}
    </div>
  );
}
