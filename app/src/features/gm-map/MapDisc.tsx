import React from "react";
import {
  LOCATIONS, LOCATION_TYPES, REGION_SHAPES, REGION_LABELS, TERRAIN, ROUTES,
  LOCATIONS_BY_ID, SVG_TO_VB,
} from "@/content/data/regions";
import { HEAT_ZONES, clampHeat } from "@/game/heat";
import type { Location } from "@/content/schema/world";

/** Heat zone index (0–4) for halo sizing/opacity. */
function zoneIdx(v: number): number {
  const c = clampHeat(v);
  const i = HEAT_ZONES.findIndex((z) => c <= z.max);
  return i < 0 ? HEAT_ZONES.length - 1 : i;
}
const zoneColor = (v: number) => HEAT_ZONES[zoneIdx(v)].colorVar;

function nodeSymbol(loc: Location, color: string) {
  const r = 7;
  const shape = LOCATION_TYPES[loc.type].shape;
  if (shape === "diamond") {
    return <rect x={-r} y={-r} width={r * 2} height={r * 2} transform="rotate(45)" fill={color} stroke="rgba(0,0,0,0.55)" strokeWidth="1.5" />;
  }
  if (shape === "ring") return <circle r={r - 0.5} fill="#1a1714" stroke={color} strokeWidth="2.6" />;
  if (loc.type === "anomalous") return <circle r={r - 0.5} fill="#100e0b" stroke="#e9e1d0" strokeWidth="1.6" />;
  return <circle r={r} fill={color} stroke="rgba(0,0,0,0.5)" strokeWidth="1.4" />;
}

function Node({ loc, heat, selected, hovered, showLabel, onSelect, onHover }: {
  loc: Location; heat: number; selected: string | null; hovered: string | null; showLabel: boolean;
  onSelect: (id: string | null) => void; onHover: (id: string | null) => void;
}) {
  const type = LOCATION_TYPES[loc.type];
  const idx = zoneIdx(heat);
  const sel = selected === loc.id;
  const hov = hovered === loc.id;
  const active = sel || hov;
  const haloR = idx === 0 ? 0 : 11 + idx * 4.5;
  const color = zoneColor(heat);

  return (
    <g transform={`translate(${loc.x},${loc.y})`} style={{ cursor: "pointer" }}
       onClick={(e) => { e.stopPropagation(); onSelect(loc.id); }}
       onMouseEnter={() => onHover(loc.id)} onMouseLeave={() => onHover(null)}>
      {haloR > 0 && (
        <>
          <circle r={haloR} fill={color} opacity={0.05 + idx * 0.05} />
          <circle r={haloR} fill="none" stroke={color} strokeWidth="1.2" opacity={0.25 + idx * 0.12} />
        </>
      )}
      {sel && <circle r={haloR > 0 ? haloR + 6 : 15} fill="none" stroke="#f4efe4" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.9" />}
      <g transform={active ? "scale(1.18)" : "scale(1)"} style={{ transition: "transform 120ms cubic-bezier(0.2,0,0,1)" }}>
        {nodeSymbol(loc, type.color)}
      </g>
      {(showLabel || active) && (
        <g transform="translate(0,22)">
          <text textAnchor="middle" style={{ fontFamily: "var(--font-mono)", fontSize: active ? 15 : 13, fontWeight: active ? 700 : 500, letterSpacing: "0.02em", paintOrder: "stroke", stroke: "#0a0908", strokeWidth: active ? 4 : 3, strokeLinejoin: "round", fill: active ? "#f4efe4" : "#e0d6c2" }}>
            {loc.name}
          </text>
          {active && (
            <text textAnchor="middle" y="17" style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.08em", paintOrder: "stroke", stroke: "#0a0908", strokeWidth: 3.5, strokeLinejoin: "round", fill: color }}>
              {`HEAT ${heat} · ${HEAT_ZONES[idx].name.toUpperCase()}`}
            </text>
          )}
        </g>
      )}
    </g>
  );
}

/** Area of intrigue (native SVG coords; rendered inside the SVG_TO_VB group).
 * Selectable like a location, but information-only, no Heat or Pressure. */
function TerrainFeature({ t, active, onSelect, onHover }: {
  t: (typeof TERRAIN)[number]; active: boolean;
  onSelect: (id: string | null) => void; onHover: (id: string | null) => void;
}) {
  const fill = t.name === "The Breather" ? "#c8843a" : "#bf9a55";
  const sh = {
    fill, fillOpacity: active ? 0.62 : 0.42,
    stroke: active ? "#f4efe4" : "#7a5424", strokeWidth: active ? 2.4 : 1.4,
    strokeDasharray: active ? undefined : "5 4", strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
  };
  let shape: React.ReactNode;
  if (t.shape.kind === "path") shape = <path d={t.shape.d} {...sh} />;
  else if (t.shape.kind === "ellipse") shape = <ellipse cx={t.shape.cx} cy={t.shape.cy} rx={t.shape.rx} ry={t.shape.ry} {...sh} />;
  else if (t.shape.kind === "circle") shape = <circle cx={t.shape.cx} cy={t.shape.cy} r={t.shape.r} {...sh} />;
  else shape = <rect x={t.shape.x} y={t.shape.y} width={t.shape.w} height={t.shape.h} transform={t.shape.transform} {...sh} />;
  return (
    <g style={{ cursor: "pointer" }}
       onClick={(e) => { e.stopPropagation(); onSelect(t.id); }}
       onMouseEnter={() => onHover(t.id)} onMouseLeave={() => onHover(null)}>
      {shape}
      <text x={t.label.x} y={t.label.y} transform={t.label.rot ? `rotate(${t.label.rot} ${t.label.x} ${t.label.y})` : undefined}
        style={{ fontFamily: "var(--font-mono)", fontStyle: "italic", fontSize: 9, fontWeight: 700, letterSpacing: "0.05em", paintOrder: "stroke", stroke: "#0a0908", strokeWidth: 2.6, strokeLinejoin: "round", fill: active ? "#f4efe4" : "#ecdfc4", opacity: active ? 1 : 0.92 }}>
        {t.name}
      </text>
    </g>
  );
}

export interface MapDiscProps {
  heat: Record<string, number>;
  selected: string | null;
  onSelect?: (id: string | null) => void;
  /** Currently selected area of intrigue (terrain feature) id. */
  selectedIntrigue?: string | null;
  onSelectIntrigue?: (id: string | null) => void;
  size?: number;
  /** Overlay rendered inside the SVG above the nodes (e.g. movable tokens). */
  children?: React.ReactNode;
}

/** The surveyed disc of The Dry, geometry from uploads/the-dry-world-map.svg,
 * recolored to the desert palette. */
export function MapDisc({ heat, selected, onSelect = () => {}, selectedIntrigue = null, onSelectIntrigue = () => {}, size = 560, children }: MapDiscProps) {
  const [hovered, setHovered] = React.useState<string | null>(null);
  const [hoveredIntrigue, setHoveredIntrigue] = React.useState<string | null>(null);
  const routePts = (via: string[]) => via.map((id) => `${LOCATIONS_BY_ID[id].x},${LOCATIONS_BY_ID[id].y}`).join(" ");

  return (
    <svg viewBox="0 0 1000 1000" width={size} height={size} style={{ display: "block", maxWidth: "100%", height: "auto", overflow: "visible" }} onClick={() => { onSelect(null); onSelectIntrigue(null); }}>
      <defs>
        <radialGradient id="rmd-desert" cx="42%" cy="36%" r="72%">
          <stop offset="0%" stopColor="#dcc9a3" /><stop offset="42%" stopColor="#c6a878" />
          <stop offset="78%" stopColor="#9a7044" /><stop offset="100%" stopColor="#5e3f27" />
        </radialGradient>
        <radialGradient id="rmd-vignette" cx="50%" cy="50%" r="50%">
          <stop offset="74%" stopColor="rgba(0,0,0,0)" /><stop offset="100%" stopColor="rgba(20,12,6,0.55)" />
        </radialGradient>
        <clipPath id="rmd-clip"><circle cx="500" cy="500" r="460" /></clipPath>
        <filter id="rmd-dust"><feTurbulence type="turbulence" baseFrequency="0.012 0.04" numOctaves="2" /><feColorMatrix type="saturate" values="0" /></filter>
        <filter id="rmd-grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
      </defs>

      <circle cx="500" cy="500" r="472" fill="none" stroke="#241f1a" strokeWidth="1" opacity="0.7" />
      <g clipPath="url(#rmd-clip)">
        <circle cx="500" cy="500" r="460" fill="url(#rmd-desert)" />

        {/* Region separations + terrain, in native SVG coords. */}
        <g transform={SVG_TO_VB}>
          {REGION_SHAPES.map((r) => (
            <path key={r.id} d={r.d} fill={r.tint} opacity={0.5} stroke="#5a4326" strokeWidth={1} strokeOpacity={0.32} strokeLinejoin="round" />
          ))}
          {TERRAIN.map((t) => (
            <TerrainFeature key={t.id} t={t}
              active={selectedIntrigue === t.id || hoveredIntrigue === t.id}
              onSelect={onSelectIntrigue} onHover={setHoveredIntrigue} />
          ))}
          {REGION_LABELS.map((r) => (
            <text key={r.text} x={r.x} y={r.y}
              style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", fill: "#43301d", opacity: 0.66, paintOrder: "stroke", stroke: "#e7d4af", strokeWidth: 2.6, strokeOpacity: 0.55, strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" }}>
              <tspan x={r.x} y={r.y}>{r.text}</tspan>
              {r.line2 && <tspan x={r.x} y={r.y + 15}>{r.line2}</tspan>}
            </text>
          ))}
        </g>

        <rect x="0" y="0" width="1000" height="1000" filter="url(#rmd-dust)" opacity={0.06} style={{ mixBlendMode: "overlay", pointerEvents: "none" }} />
        <rect x="0" y="0" width="1000" height="1000" filter="url(#rmd-grain)" opacity={0.05} style={{ mixBlendMode: "overlay", pointerEvents: "none" }} />
        <circle cx="500" cy="500" r="460" fill="url(#rmd-vignette)" style={{ pointerEvents: "none" }} />
        <ellipse cx="380" cy="300" rx="150" ry="90" fill="#f0e4c6" opacity="0.10" style={{ pointerEvents: "none" }} />
      </g>

      {/* Dashed lines (Abandoned / Open Wilds) first, solid caravan corridors on top. */}
      {ROUTES.filter((r) => r.kind === "dashed").map((r) => (
        <polyline key={r.id} points={routePts(r.via)} fill="none" stroke={r.color} strokeWidth="2" strokeDasharray="6 6" opacity="0.8" style={{ pointerEvents: "none" }} />
      ))}
      {ROUTES.filter((r) => r.kind === "solid").map((r) => (
        <polyline key={r.id} points={routePts(r.via)} fill="none" stroke={r.color} strokeWidth="2.6" opacity="0.95" strokeLinejoin="round" strokeLinecap="round" style={{ pointerEvents: "none" }} />
      ))}

      <circle cx="500" cy="500" r="460" fill="none" stroke="#2a1d11" strokeWidth="3" style={{ pointerEvents: "none" }} />
      <circle cx="500" cy="500" r="460" fill="none" stroke="#caa86e" strokeWidth="1" opacity="0.4" style={{ pointerEvents: "none" }} />

      {LOCATIONS.map((loc) => (
        <Node key={loc.id} loc={loc} heat={heat[loc.id] ?? loc.heat} selected={selected} hovered={hovered} showLabel onSelect={onSelect} onHover={setHovered} />
      ))}

      {children}
    </svg>
  );
}
