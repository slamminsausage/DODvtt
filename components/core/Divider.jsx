import React from "react";

/**
 * Divider — a labeled or plain hairline rule. Optional centered mono label
 * and a rust tick at the start (the registration motif).
 */
export function Divider({
  label = null,
  align = "left",
  tone = "default",
  style = {},
  ...rest
}) {
  const lineColor = tone === "accent" ? "var(--rust-600)" : "var(--ink-600)";
  const line = { flex: 1, height: 0, borderTop: `1px solid ${lineColor}` };

  if (!label) {
    return (
      <hr style={{
        border: 0, borderTop: `1px solid ${lineColor}`, margin: "16px 0", ...style,
      }} {...rest} />
    );
  }

  const lab = (
    <span style={{
      fontFamily: "var(--font-mono)", fontSize: "10px",
      textTransform: "uppercase", letterSpacing: "0.2em",
      color: "var(--text-muted)", whiteSpace: "nowrap",
      display: "inline-flex", alignItems: "center", gap: "8px",
    }}>
      <span style={{ width: "6px", height: "6px", background: "var(--rust-500)", display: "inline-block" }} />
      {label}
    </span>
  );

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "12px", margin: "16px 0", ...style,
    }} {...rest}>
      {align !== "left" && <span style={line} />}
      {lab}
      {align !== "right" && <span style={line} />}
    </div>
  );
}
