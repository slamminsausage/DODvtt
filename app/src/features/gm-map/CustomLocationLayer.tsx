import React from "react";
import { useCustomLocations } from "@/lib/stores/customLocationsStore";
import { useRegionStore } from "@/lib/stores/regionStore";
import { LOCATION_TYPES } from "@/content/data/regions";
import { HEAT_ZONES, clampHeat } from "@/game/heat";

/** Clamp a point to just inside the disc (center 500,500 r 455). */
function clampToDisc(x: number, y: number): { x: number; y: number } {
  const dx = x - 500, dy = y - 500;
  const d = Math.hypot(dx, dy);
  if (d <= 455) return { x, y };
  const k = 455 / d;
  return { x: 500 + dx * k, y: 500 + dy * k };
}

function zoneIdx(v: number): number {
  const c = clampHeat(v);
  const i = HEAT_ZONES.findIndex((z) => c <= z.max);
  return i < 0 ? HEAT_ZONES.length - 1 : i;
}

/**
 * Homebrew location nodes, rendered inside the MapDisc SVG (passed as children
 * like the token layer). Drag to place; click selects to open the editable file
 * in the dossier. A dashed white ring marks them as GM-authored.
 */
export function CustomLocationLayer() {
  const locations = useCustomLocations((s) => s.locations);
  const move = useCustomLocations((s) => s.move);
  const selected = useRegionStore((s) => s.selected);
  const select = useRegionStore((s) => s.select);
  const [dragId, setDragId] = React.useState<string | null>(null);

  function toViewBox(e: React.PointerEvent): { x: number; y: number } | null {
    const svg = (e.currentTarget as SVGGElement).ownerSVGElement;
    if (!svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const loc = pt.matrixTransform(ctm.inverse());
    return clampToDisc(loc.x, loc.y);
  }

  return (
    <>
      {locations.map((l) => {
        const color = LOCATION_TYPES[l.type]?.color ?? "#b5471f";
        const idx = zoneIdx(l.heat);
        const haloR = idx === 0 ? 0 : 11 + idx * 4.5;
        const sel = selected === l.id;
        return (
          <g
            key={l.id}
            transform={`translate(${l.x},${l.y})`}
            style={{ cursor: dragId === l.id ? "grabbing" : "grab" }}
            onPointerDown={(e) => {
              e.stopPropagation();
              (e.currentTarget as SVGGElement).setPointerCapture(e.pointerId);
              setDragId(l.id);
              select(l.id);
            }}
            onPointerMove={(e) => {
              if (dragId !== l.id) return;
              const p = toViewBox(e);
              if (p) move(l.id, p.x, p.y);
            }}
            onPointerUp={(e) => {
              (e.currentTarget as SVGGElement).releasePointerCapture(e.pointerId);
              setDragId(null);
            }}
            onClick={(e) => { e.stopPropagation(); select(l.id); }}
          >
            {haloR > 0 && <circle r={haloR} fill={HEAT_ZONES[idx].colorVar} opacity={0.06 + idx * 0.05} />}
            {sel && <circle r={haloR > 0 ? haloR + 6 : 15} fill="none" stroke="#f4efe4" strokeWidth={1.4} strokeDasharray="3 3" opacity={0.9} />}
            <circle r={7} fill={color} stroke="#0a0908" strokeWidth={1.4} />
            <circle r={10.5} fill="none" stroke="#f4efe4" strokeWidth={1} strokeDasharray="2 2" opacity={0.85} />
            <text
              textAnchor="middle"
              y={24}
              style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 600, letterSpacing: "0.02em", paintOrder: "stroke", stroke: "#0a0908", strokeWidth: 3, strokeLinejoin: "round", fill: "#e0d6c2" }}
            >
              {l.name}
            </text>
          </g>
        );
      })}
    </>
  );
}
