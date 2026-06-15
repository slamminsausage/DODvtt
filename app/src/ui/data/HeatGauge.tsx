import React from "react";
import { HEAT_ZONES, HEAT_CAP, heatState, clampHeat } from "@/game/heat";

export interface HeatGaugeProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  region?: string | null;
}

/**
 * HeatGauge — a region's Heat reading across the five Consensus states.
 * Zones/state resolution delegated to game/heat. Ported from
 * components/data/HeatGauge.jsx.
 */
export function HeatGauge({ value = 0, region = null, style = {}, ...rest }: HeatGaugeProps) {
  const v = clampHeat(value);
  const zone = heatState(v);
  const pct = (v / HEAT_CAP) * 100;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", ...style }} {...rest}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            color: "var(--text-muted)",
          }}
        >
          {region ? `Heat · ${region}` : "Heat"}
        </span>
        <span style={{ display: "inline-flex", alignItems: "baseline", gap: "8px" }}>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: "20px",
              lineHeight: 1,
              color: "var(--bone-50)",
            }}
          >
            {value}
          </span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "13px",
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              color: zone.colorVar,
            }}
          >
            {zone.name}
          </span>
        </span>
      </div>

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", gap: "2px", height: "14px" }}>
          {HEAT_ZONES.map((z, i) => {
            const lo = i === 0 ? 0 : HEAT_ZONES[i - 1].max + 1;
            const span = z.max - lo + 1;
            const lit = v >= lo;
            return (
              <span
                key={z.name}
                style={{
                  flex: span,
                  background: lit ? z.colorVar : "var(--ink-800)",
                  opacity: lit ? (v <= z.max ? 1 : 0.55) : 1,
                  border: `1px solid ${lit ? z.colorVar : "var(--ink-700)"}`,
                }}
              />
            );
          })}
        </div>
        <span
          style={{
            position: "absolute",
            top: "-4px",
            bottom: "-4px",
            left: `calc(${pct}% - 1px)`,
            width: "2px",
            background: "var(--bone-50)",
            boxShadow: "0 0 0 1px rgba(0,0,0,0.6)",
          }}
        />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {["0", "5", "10", "15", "20+"].map((t) => (
          <span key={t} style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-faint)" }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
