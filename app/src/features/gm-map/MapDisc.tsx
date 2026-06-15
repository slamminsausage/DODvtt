import React from "react";
import {
  LOCATIONS, LOCATION_TYPES, REGION_BANDS, TERRAIN, ROUTES, toXY, LOCATIONS_BY_ID,
} from "@/content/data/regions";
import { HEAT_ZONES, clampHeat } from "@/game/heat";
import { regionHeatFor } from "@/lib/stores/regionStore";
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

function Terrain({ t }: { t: (typeof TERRAIN)[number] }) {
  const c = toXY(t.px, t.py);
  const w = t.w * 1000, h = t.h * 1000;
  const fill = "#caa258";
  const common = { fill, opacity: 0.4 };
  let shape: React.ReactNode;
  if (t.kind === "ellipse") shape = <ellipse cx={c.x} cy={c.y} rx={w} ry={h} {...common} />;
  else if (t.kind === "circle") shape = <circle cx={c.x} cy={c.y} r={w} {...common} />;
  else if (t.kind === "blob") shape = <ellipse cx={c.x} cy={c.y} rx={w} ry={h} transform={`rotate(-18 ${c.x} ${c.y})`} {...common} />;
  else shape = <rect x={c.x - w} y={c.y - h} width={w * 2} height={h * 2} transform={`rotate(${t.rot || 0} ${c.x} ${c.y})`} fill={t.name === "The Breather" ? "#c8702e" : fill} opacity={0.42} />;
  return (
    <g>
      {shape}
      <text x={c.x} y={c.y + 4} textAnchor="middle" style={{ fontFamily: "var(--font-mono)", fontStyle: "italic", fontSize: 12, letterSpacing: "0.04em", fill: "#3a2c1c", opacity: 0.85 }}>{t.name}</text>
    </g>
  );
}

function RegionBand({ region, heat }: { region: (typeof REGION_BANDS)[number]; heat: Record<string, number> }) {
  const rh = regionHeatFor(region.id, heat);
  const idx = zoneIdx(rh);
  const heatWash = 0.04 + idx * 0.05;
  if (region.wedge) {
    const d = "M 40 360 Q 250 330 345 420 L 345 690 Q 230 720 70 660 Q 30 520 40 360 Z";
    return (
      <g>
        <path d={d} fill={region.tint} opacity={0.42} />
        {idx > 0 && <path d={d} fill={zoneColor(rh)} opacity={heatWash} />}
      </g>
    );
  }
  const y1 = region.band![0] * 1000, y2 = region.band![1] * 1000;
  return (
    <g>
      <rect x="0" y={y1} width="1000" height={y2 - y1} fill={region.tint} opacity={0.4} />
      {idx > 0 && <rect x="0" y={y1} width="1000" height={y2 - y1} fill={zoneColor(rh)} opacity={heatWash} />}
    </g>
  );
}

export interface MapDiscProps {
  heat: Record<string, number>;
  selected: string | null;
  onSelect?: (id: string | null) => void;
  size?: number;
  /** Overlay rendered inside the SVG above the nodes (e.g. movable tokens). */
  children?: React.ReactNode;
}

/** The surveyed disc of The Dry. Ported from ui_kits/region-map/MapDisc.jsx. */
export function MapDisc({ heat, selected, onSelect = () => {}, size = 560, children }: MapDiscProps) {
  const [hovered, setHovered] = React.useState<string | null>(null);
  const routePts = (via: string[]) => via.map((id) => `${LOCATIONS_BY_ID[id].x},${LOCATIONS_BY_ID[id].y}`).join(" ");

  return (
    <svg viewBox="0 0 1000 1000" width={size} height={size} style={{ display: "block", maxWidth: "100%", height: "auto", overflow: "visible" }} onClick={() => onSelect(null)}>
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
        {REGION_BANDS.filter((r) => !r.wedge).map((r) => <RegionBand key={r.id} region={r} heat={heat} />)}
        {REGION_BANDS.filter((r) => r.wedge).map((r) => <RegionBand key={r.id} region={r} heat={heat} />)}
        {TERRAIN.map((t) => <Terrain key={t.name} t={t} />)}
        <rect x="0" y="0" width="1000" height="1000" filter="url(#rmd-dust)" opacity={0.06} style={{ mixBlendMode: "overlay" }} />
        <rect x="0" y="0" width="1000" height="1000" filter="url(#rmd-grain)" opacity={0.05} style={{ mixBlendMode: "overlay" }} />
        <circle cx="500" cy="500" r="460" fill="url(#rmd-vignette)" />
        <ellipse cx="380" cy="300" rx="150" ry="90" fill="#f0e4c6" opacity="0.10" />
      </g>

      <polyline points={routePts(ROUTES[1].via)} fill="none" stroke={ROUTES[1].color} strokeWidth="2" strokeDasharray="6 6" opacity="0.85" />
      <polyline points={routePts(ROUTES[0].via)} fill="none" stroke={ROUTES[0].color} strokeWidth="2.6" opacity="0.95" strokeLinejoin="round" strokeLinecap="round" />

      <circle cx="500" cy="500" r="460" fill="none" stroke="#2a1d11" strokeWidth="3" />
      <circle cx="500" cy="500" r="460" fill="none" stroke="#caa86e" strokeWidth="1" opacity="0.4" />

      {LOCATIONS.map((loc) => (
        <Node key={loc.id} loc={loc} heat={heat[loc.id] ?? loc.heat} selected={selected} hovered={hovered} showLabel onSelect={onSelect} onHover={setHovered} />
      ))}

      {children}
    </svg>
  );
}
