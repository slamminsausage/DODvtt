import React from "react";
import { scoreDie, scoreSuccesses } from "@/game/dice";

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function Die({ value, size, faded }: { value: number; size: number; faded?: boolean }) {
  const success = scoreDie(value);
  const border =
    success === 2 ? "var(--signal-amber)" : success === 1 ? "var(--rust-400)" : "var(--ink-500)";
  const pipColor =
    success === 2 ? "var(--signal-amber)" : success === 1 ? "var(--rust-300)" : "var(--bone-400)";
  const cells = Array.from({ length: 9 }, (_, i) => PIPS[value]?.includes(i));
  return (
    <span
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "repeat(3, 1fr)",
        padding: size * 0.14,
        gap: size * 0.04,
        background: "var(--ink-900)",
        border: `1.5px solid ${border}`,
        borderRadius: "var(--radius-sm)",
        boxShadow: success === 2 ? "var(--glow-engine)" : "var(--shadow-stamp)",
        opacity: faded ? 0.4 : 1,
        flex: "0 0 auto",
      }}
    >
      {cells.map((on, i) => (
        <span
          key={i}
          style={{
            alignSelf: "center",
            justifySelf: "center",
            width: size * 0.16,
            height: size * 0.16,
            borderRadius: "999px",
            background: on ? pipColor : "transparent",
          }}
        />
      ))}
    </span>
  );
}

export interface DicePoolProps extends React.HTMLAttributes<HTMLDivElement> {
  values?: number[] | null;
  count?: number | null;
  size?: number;
  showTotal?: boolean;
  label?: React.ReactNode;
}

/**
 * DicePool — renders a pool of d6 with success scoring (4–5 = 1, 6 = 2).
 * Scoring delegated to game/dice. Ported from components/data/DicePool.jsx.
 */
export function DicePool({
  values = null,
  count = null,
  size = 36,
  showTotal = true,
  label = null,
  style = {},
  ...rest
}: DicePoolProps) {
  const rolls = values || Array.from({ length: count || 0 }, () => 0);
  const total = scoreSuccesses(values || []);
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", gap: "8px", ...style }} {...rest}>
      {label && (
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            color: "var(--text-muted)",
          }}
        >
          {label}
        </span>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: size * 0.18, flexWrap: "wrap" }}>
        {rolls.map((v, i) => (
          <Die key={i} value={v || 1} faded={!v} size={size} />
        ))}
        {showTotal && values && (
          <span
            style={{
              marginLeft: "6px",
              display: "inline-flex",
              alignItems: "baseline",
              gap: "6px",
              fontFamily: "var(--font-display)",
              fontWeight: 800,
            }}
          >
            <span style={{ fontSize: size * 0.9, lineHeight: 1, color: "var(--signal-amber)" }}>{total}</span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "10px",
                textTransform: "uppercase",
                letterSpacing: "0.16em",
                color: "var(--text-muted)",
              }}
            >
              SUX
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
