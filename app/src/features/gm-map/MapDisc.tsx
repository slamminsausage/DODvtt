import React from "react";
import {
  LOCATIONS, LOCATION_TYPES, REGION_LABELS, TERRAIN, ROUTES,
  LOCATIONS_BY_ID, SVG_TO_VB,
} from "@/content/data/regions";
import { HEAT_ZONES, clampHeat } from "@/game/heat";
import type { Location } from "@/content/schema/world";
import theDryMap from "@/assets/the-dry-map.png";

/* Painted survey render (assets/TheDryMap_Blank.png, 1254x1254). Its disc sits
 * at (627.5, 618) r610 in the source image; scaling by 460/610 and offsetting
 * lands that disc exactly on the viewBox disc (center 500,500 r460). */
const MAP_SCALE = 460 / 610;
const MAP_W = 1254 * MAP_SCALE;
const MAP_X = 500 - 627.5 * MAP_SCALE;
const MAP_Y = 500 - 618.0 * MAP_SCALE;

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
  if (shape === "ring") return <circle r={r - 0.5} fill="#6a6358" stroke={color} strokeWidth="2.6" />;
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
  // The painted render already shows these zones, so the hit-area stays invisible
  // until hovered or selected; pointer-events:all keeps it clickable when unpainted.
  const fill = t.name === "The Breather" ? "#c8843a" : "#bf9a55";
  const sh = {
    fill, fillOpacity: active ? 0.5 : 0,
    stroke: active ? "#f4efe4" : "none", strokeWidth: active ? 2.4 : 0,
    strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
    style: { pointerEvents: "all" as const },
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
        <clipPath id="rmd-clip"><circle cx="500" cy="500" r="460" /></clipPath>
      </defs>

      <circle cx="500" cy="500" r="472" fill="none" stroke="#241f1a" strokeWidth="1" opacity="0.7" />
      <g clipPath="url(#rmd-clip)">
        {/* Painted survey render, disc-aligned to the viewBox. */}
        <image href={theDryMap} x={MAP_X} y={MAP_Y} width={MAP_W} height={MAP_W} preserveAspectRatio="xMidYMid slice" />

        {/* Terrain zones (invisible over the art until hovered/selected) + region names, in native SVG coords. */}
        <g transform={SVG_TO_VB}>
          {TERRAIN.map((t) => (
            <TerrainFeature key={t.id} t={t}
              active={selectedIntrigue === t.id || hoveredIntrigue === t.id}
              onSelect={onSelectIntrigue} onHover={setHoveredIntrigue} />
          ))}
          {REGION_LABELS.map((r) => (
            <text key={r.text} x={r.x} y={r.y}
              style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", fill: "#f4e7cb", opacity: 0.5, paintOrder: "stroke", stroke: "#120c06", strokeWidth: 2.6, strokeOpacity: 0.55, strokeLinejoin: "round", vectorEffect: "non-scaling-stroke", pointerEvents: "none" }}>
              <tspan x={r.x} y={r.y}>{r.text}</tspan>
              {r.line2 && <tspan x={r.x} y={r.y + 15}>{r.line2}</tspan>}
            </text>
          ))}
        </g>
      </g>

      {/* Dark casing (matching each route's dash pattern) lifts the lines off the painted render. */}
      {ROUTES.map((r) => (
        <polyline key={`${r.id}-case`} points={routePts(r.via)} fill="none" stroke="#170f07"
          strokeWidth={r.kind === "solid" ? 5.5 : 4.5}
          strokeDasharray={r.kind === "dashed" ? "7 5" : undefined}
          opacity="0.5" strokeLinejoin="round" strokeLinecap="round" style={{ pointerEvents: "none" }} />
      ))}
      {/* Dashed lines (Abandoned / Open Wilds) first, solid caravan corridors on top. */}
      {ROUTES.filter((r) => r.kind === "dashed").map((r) => (
        <polyline key={r.id} points={routePts(r.via)} fill="none" stroke={r.color} strokeWidth="2.6" strokeDasharray="7 5" opacity="0.95" style={{ pointerEvents: "none" }} />
      ))}
      {ROUTES.filter((r) => r.kind === "solid").map((r) => (
        <polyline key={r.id} points={routePts(r.via)} fill="none" stroke={r.color} strokeWidth="3.1" opacity="1" strokeLinejoin="round" strokeLinecap="round" style={{ pointerEvents: "none" }} />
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
