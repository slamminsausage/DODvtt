import React from "react";

export type TagVariant =
  | "neutral" | "rust" | "engine" | "ok" | "warn" | "danger" | "dead" | "solid";
export type TagRole =
  | "Gunman" | "Mechanic" | "Wanderer" | "Speaker" | "Outlaw" | "Pugilist";
export type TagSize = "sm" | "md" | "lg";

export interface TagProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "role"> {
  variant?: TagVariant;
  role?: TagRole | null;
  size?: TagSize;
  notch?: boolean;
  dot?: boolean;
}

/** Tag — a compact status / role / heat chip. Ported from components/core/Tag.jsx. */
export function Tag({
  children,
  variant = "neutral",
  role = null,
  size = "md",
  notch = true,
  dot = false,
  style = {},
  ...rest
}: TagProps) {
  const palette: Record<TagVariant, { bg: string; fg: string; bd: string }> = {
    neutral: { bg: "rgba(169,154,128,0.12)", fg: "var(--bone-300)", bd: "var(--ink-500)" },
    rust: { bg: "rgba(181,71,31,0.16)", fg: "var(--rust-300)", bd: "var(--rust-600)" },
    engine: { bg: "rgba(216,162,62,0.12)", fg: "var(--signal-amber)", bd: "var(--signal-amber-dim)" },
    ok: { bg: "rgba(111,138,78,0.16)", fg: "#9bb574", bd: "var(--status-ok)" },
    warn: { bg: "rgba(192,138,46,0.16)", fg: "#dcab5e", bd: "var(--status-warn)" },
    danger: { bg: "rgba(158,42,23,0.18)", fg: "#d8755f", bd: "var(--heat-500)" },
    dead: { bg: "rgba(90,80,74,0.18)", fg: "var(--bone-500)", bd: "var(--ink-500)" },
    solid: { bg: "var(--rust-500)", fg: "var(--bone-50)", bd: "var(--rust-400)" },
  };

  const roleColors: Record<TagRole, string> = {
    Gunman: "#b5471f", Mechanic: "#5a8a82", Wanderer: "#8a7c66",
    Speaker: "#c08a2e", Outlaw: "#7d4a8a", Pugilist: "#9e2a17",
  };

  let p = palette[variant] || palette.neutral;
  if (role && roleColors[role]) {
    p = { bg: roleColors[role] + "22", fg: roleColors[role], bd: roleColors[role] };
  }

  const sizes: Record<TagSize, React.CSSProperties> = {
    sm: { padding: "2px 7px", fontSize: "9px", gap: "4px" },
    md: { padding: "3px 9px", fontSize: "10px", gap: "5px" },
    lg: { padding: "5px 12px", fontSize: "12px", gap: "6px" },
  };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        fontFamily: "var(--font-mono)",
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "0.14em",
        lineHeight: 1,
        background: p.bg,
        color: p.fg,
        border: `1px solid ${p.bd}`,
        borderRadius: notch ? 0 : "var(--radius-sm)",
        clipPath: notch ? "var(--clip-notch-tr)" : "none",
        ...sizes[size],
        ...style,
      }}
      {...rest}
    >
      {dot && (
        <span
          style={{
            width: "6px",
            height: "6px",
            borderRadius: "999px",
            background: p.fg,
            flex: "0 0 auto",
          }}
        />
      )}
      {children}
    </span>
  );
}
