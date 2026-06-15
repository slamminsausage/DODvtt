import React from "react";
import { CHAR_NAMES, diceFor, type CharAbbr } from "@/game/characteristics";

export type StatBlockSize = "sm" | "md" | "lg";

export interface StatBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  abbr?: CharAbbr;
  value?: number;
  name?: string | null;
  active?: boolean;
  size?: StatBlockSize;
}

/**
 * StatBlock — a single Characteristic plate: abbreviation, value, and the
 * derived dice pool. Dice math delegated to game/characteristics.
 * Ported from components/data/StatBlock.jsx.
 */
export function StatBlock({
  abbr = "STR",
  value = 12,
  name = null,
  active = false,
  size = "md",
  style = {},
  ...rest
}: StatBlockProps) {
  const dice = diceFor(value);
  const dims = {
    sm: { w: 70, vfs: 26, pad: "8px" },
    md: { w: 88, vfs: 34, pad: "10px" },
    lg: { w: 110, vfs: 46, pad: "12px" },
  }[size];

  return (
    <div
      style={{
        width: dims.w,
        padding: dims.pad,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "2px",
        background: active ? "var(--ink-800)" : "var(--ink-900)",
        border: `1px solid ${active ? "var(--rust-500)" : "var(--ink-700)"}`,
        borderTop: `2px solid ${active ? "var(--rust-500)" : "var(--ink-600)"}`,
        borderRadius: "var(--radius-sm)",
        boxShadow: "var(--shadow-stamp)",
        ...style,
      }}
      title={name || CHAR_NAMES[abbr] || abbr}
      {...rest}
    >
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          textTransform: "uppercase",
          letterSpacing: "0.2em",
          color: active ? "var(--rust-300)" : "var(--text-muted)",
        }}
      >
        {abbr}
      </span>
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 900,
          fontSize: dims.vfs,
          lineHeight: 1,
          color: "var(--bone-50)",
        }}
      >
        {value}
      </span>
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          letterSpacing: "0.08em",
          color: "var(--signal-amber)",
          borderTop: "1px solid var(--ink-700)",
          marginTop: "4px",
          paddingTop: "4px",
          width: "100%",
          textAlign: "center",
        }}
      >
        {dice}d6
      </span>
    </div>
  );
}
