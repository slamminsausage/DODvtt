import React from "react";
import { useTokensStore, type MapToken } from "@/lib/stores/tokensStore";

/** Clamp a point to just inside the disc (center 500,500 r 455). */
function clampToDisc(x: number, y: number): { x: number; y: number } {
  const dx = x - 500, dy = y - 500;
  const d = Math.hypot(dx, dy);
  if (d <= 455) return { x, y };
  const k = 455 / d;
  return { x: 500 + dx * k, y: 500 + dy * k };
}

/** Movable tokens rendered inside the MapDisc SVG. Drag to reposition. */
export function TokenLayer() {
  const tokens = useTokensStore((s) => s.tokens);
  const move = useTokensStore((s) => s.move);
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
      {Object.values(tokens).map((t: MapToken) => (
        <g
          key={t.id}
          transform={`translate(${t.x},${t.y})`}
          style={{ cursor: dragId === t.id ? "grabbing" : "grab" }}
          onPointerDown={(e) => {
            e.stopPropagation();
            (e.currentTarget as SVGGElement).setPointerCapture(e.pointerId);
            setDragId(t.id);
          }}
          onPointerMove={(e) => {
            if (dragId !== t.id) return;
            const p = toViewBox(e);
            if (p) move(t.id, p.x, p.y);
          }}
          onPointerUp={(e) => {
            (e.currentTarget as SVGGElement).releasePointerCapture(e.pointerId);
            setDragId(null);
          }}
        >
          <circle r={13} fill={t.color ?? "var(--rust-500)"} stroke="#0a0908" strokeWidth={2} opacity={0.95} />
          <circle r={13} fill="none" stroke="#f4efe4" strokeWidth={1} opacity={0.6} />
          <text
            textAnchor="middle"
            y={-19}
            style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700, paintOrder: "stroke", stroke: "#0a0908", strokeWidth: 4, strokeLinejoin: "round", fill: "#f4efe4" }}
          >
            {t.label}
          </text>
        </g>
      ))}
    </>
  );
}
