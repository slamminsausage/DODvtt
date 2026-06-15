import React from "react";

/**
 * Stamp — a rotated, bordered ink stamp. CLASSIFIED / FIELD DOCUMENT vibe.
 * Distressed via mix of border + slight rotation + grain mask.
 */
export function Stamp({
  children,
  color = "rust",
  angle = -4,
  size = "md",
  double = true,
  distress = false,
  style = {},
  ...rest
}) {
  const colors = {
    rust:   "var(--rust-500)",
    heat:   "var(--heat-500)",
    engine: "var(--signal-amber)",
    bone:   "var(--bone-300)",
    ink:    "var(--ink-600)",
  };
  const c = colors[color] || colors.rust;
  const sizes = {
    sm: { fontSize: "10px", padding: "4px 9px", letterSpacing: "0.22em" },
    md: { fontSize: "13px", padding: "6px 13px", letterSpacing: "0.26em" },
    lg: { fontSize: "18px", padding: "9px 18px", letterSpacing: "0.3em" },
  };
  return (
    <span
      style={{
        display: "inline-block",
        fontFamily: "var(--font-mono)",
        fontWeight: 600,
        textTransform: "uppercase",
        color: c,
        border: `2px solid ${c}`,
        boxShadow: double ? `0 0 0 2px ${"var(--bg-base)"}, 0 0 0 3px ${c}` : "none",
        transform: `rotate(${angle}deg)`,
        opacity: 0.92,
        ...(distress ? {
          WebkitMaskImage: "var(--tex-dust)",
          WebkitMaskSize: "300px",
          maskImage: "var(--tex-dust)",
          maskSize: "300px",
        } : {}),
        ...sizes[size],
        ...style,
      }}
      {...rest}
    >
      {children}
    </span>
  );
}
