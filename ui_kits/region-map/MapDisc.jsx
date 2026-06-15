/* ============================================================
   MapDisc — the surveyed disc of THE DRY, rendered in the DOD aesthetic.
   A desert world seen from orbit: warm sand graded to a shadowed limb,
   dusty region bands, the Central Spine Run, and type-coded location nodes
   that carry Heat halos. Props drive a shared store from the Console.
   window.RegionMapDisc
   ============================================================ */
const RegionMapDisc = (function () {
  const { useState } = React;

  function nodeSymbol(loc, color, sel, hov) {
    const r = 7;
    if (loc.type === "diamond" || window.RegionMapData.TYPES[loc.type].shape === "diamond") {
      return (
        <rect x={-r} y={-r} width={r * 2} height={r * 2}
          transform="rotate(45)"
          fill={color} stroke="rgba(0,0,0,0.55)" strokeWidth="1.5" />
      );
    }
    const shape = window.RegionMapData.TYPES[loc.type].shape;
    if (shape === "ring") {
      return <circle r={r - 0.5} fill="#1a1714" stroke={color} strokeWidth="2.6" />;
    }
    if (loc.type === "anomalous") {
      return <circle r={r - 0.5} fill="#100e0b" stroke="#e9e1d0" strokeWidth="1.6" />;
    }
    return <circle r={r} fill={color} stroke="rgba(0,0,0,0.5)" strokeWidth="1.4" />;
  }

  function Node({ loc, heat, selected, hovered, showLabel, onSelect, onHover }) {
    const D = window.RegionMapData;
    const type = D.TYPES[loc.type];
    const st = D.heatState(heat);
    const sel = selected === loc.id;
    const hov = hovered === loc.id;
    const active = sel || hov;
    const haloR = st.idx === 0 ? 0 : 11 + st.idx * 4.5;

    return (
      <g transform={`translate(${loc.x},${loc.y})`}
         style={{ cursor: "pointer" }}
         onClick={(e) => { e.stopPropagation(); onSelect(loc.id); }}
         onMouseEnter={() => onHover(loc.id)}
         onMouseLeave={() => onHover(null)}>
        {/* Heat halo — subtle, grows with state */}
        {haloR > 0 && (
          <>
            <circle r={haloR} fill={st.color} opacity={0.05 + st.idx * 0.05} />
            <circle r={haloR} fill="none" stroke={st.color}
              strokeWidth="1.2" opacity={0.25 + st.idx * 0.12} />
          </>
        )}
        {/* Selection ring */}
        {sel && (
          <circle r={haloR > 0 ? haloR + 6 : 15} fill="none"
            stroke="#f4efe4" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.9" />
        )}
        {/* hover lift */}
        <g transform={active ? "scale(1.18)" : "scale(1)"} style={{ transition: "transform 120ms cubic-bezier(0.2,0,0,1)" }}>
          {nodeSymbol(loc, type.color, sel, hov)}
        </g>
        {/* Label */}
        {(showLabel || active) && (
          <g transform="translate(0,22)">
            <text textAnchor="middle"
              style={{ fontFamily: "var(--font-mono)", fontSize: active ? 15 : 13,
                       fontWeight: active ? 700 : 500, letterSpacing: "0.02em",
                       paintOrder: "stroke", stroke: "#0a0908",
                       strokeWidth: active ? 4 : 3, strokeLinejoin: "round",
                       fill: active ? "#f4efe4" : "#e0d6c2" }}>
              {loc.name}
            </text>
            {active && (
              <text textAnchor="middle" y="17"
                style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.08em",
                         paintOrder: "stroke", stroke: "#0a0908", strokeWidth: 3.5, strokeLinejoin: "round",
                         fill: st.color }}>
                {`HEAT ${heat} · ${st.name.toUpperCase()}`}
              </text>
            )}
          </g>
        )}
      </g>
    );
  }

  function Terrain({ t }) {
    const D = window.RegionMapData;
    const c = D.toXY(t.px, t.py);
    const w = t.w * 1000, h = t.h * 1000;
    const fill = "#caa258";
    const common = { fill, opacity: 0.4 };
    let shape;
    if (t.kind === "ellipse") shape = <ellipse cx={c.x} cy={c.y} rx={w} ry={h} {...common} />;
    else if (t.kind === "circle") shape = <circle cx={c.x} cy={c.y} r={w} {...common} />;
    else if (t.kind === "blob")
      shape = <ellipse cx={c.x} cy={c.y} rx={w} ry={h} transform={`rotate(-18 ${c.x} ${c.y})`} {...common} />;
    else shape = (
      <rect x={c.x - w} y={c.y - h} width={w * 2} height={h * 2}
        transform={`rotate(${t.rot || 0} ${c.x} ${c.y})`} {...common}
        fill={t.name === "The Breather" ? "#c8702e" : fill} opacity={0.42} />
    );
    return (
      <g>
        {shape}
        <text x={c.x} y={c.y + 4} textAnchor="middle"
          style={{ fontFamily: "var(--font-mono)", fontStyle: "italic", fontSize: 12,
                   letterSpacing: "0.04em", fill: "#3a2c1c", opacity: 0.85 }}>
          {t.name}
        </text>
      </g>
    );
  }

  function RegionBand({ region, heatMap, tintIntensity }) {
    const D = window.RegionMapData;
    const rh = D.regionHeat(region.id, heatMap);
    const st = D.heatState(rh);
    const heatWash = (0.04 + st.idx * 0.05) * tintIntensity;
    if (region.wedge) {
      // Western Escarpments — left-side region
      return (
        <g>
          <path d="M 40 360 Q 250 330 345 420 L 345 690 Q 230 720 70 660 Q 30 520 40 360 Z"
            fill={region.tint} opacity={0.42 * tintIntensity} />
          {st.idx > 0 && (
            <path d="M 40 360 Q 250 330 345 420 L 345 690 Q 230 720 70 660 Q 30 520 40 360 Z"
              fill={st.color} opacity={heatWash} />
          )}
        </g>
      );
    }
    const y1 = region.band[0] * 1000, y2 = region.band[1] * 1000;
    return (
      <g>
        <rect x="0" y={y1} width="1000" height={y2 - y1} fill={region.tint} opacity={0.4 * tintIntensity} />
        {st.idx > 0 && (
          <rect x="0" y={y1} width="1000" height={y2 - y1} fill={st.color} opacity={heatWash} />
        )}
      </g>
    );
  }

  function RegionMapDisc({
    heatMap, selected, onSelect = () => {}, showLabels = true,
    showSpine = true, showDeadline = true, tintIntensity = 1, grainIntensity = 1,
    theme = "surface", size = 560,
  }) {
    const D = window.RegionMapData;
    const [hovered, setHovered] = useState(null);
    const hm = heatMap || {};
    const rimColor = theme === "void" ? "#322b23" : theme === "paper" ? "#8a7c66" : "#241f1a";

    const routePts = (via) => via.map(id => `${D.byId[id].x},${D.byId[id].y}`).join(" ");

    return (
      <svg viewBox="0 0 1000 1000" width={size} height={size}
        style={{ display: "block", maxWidth: "100%", height: "auto", overflow: "visible" }}
        onClick={() => onSelect(null)}>
        <defs>
          <radialGradient id="rmd-desert" cx="42%" cy="36%" r="72%">
            <stop offset="0%" stopColor="#dcc9a3" />
            <stop offset="42%" stopColor="#c6a878" />
            <stop offset="78%" stopColor="#9a7044" />
            <stop offset="100%" stopColor="#5e3f27" />
          </radialGradient>
          <radialGradient id="rmd-vignette" cx="50%" cy="50%" r="50%">
            <stop offset="74%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(20,12,6,0.55)" />
          </radialGradient>
          <clipPath id="rmd-clip"><circle cx="500" cy="500" r="460" /></clipPath>
          <filter id="rmd-dust"><feTurbulence type="turbulence" baseFrequency="0.012 0.04" numOctaves="2" />
            <feColorMatrix type="saturate" values="0" /></filter>
          <filter id="rmd-grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" /></filter>
        </defs>

        {/* outer registration ring */}
        <circle cx="500" cy="500" r="472" fill="none" stroke={rimColor} strokeWidth="1" opacity="0.7" />

        <g clipPath="url(#rmd-clip)">
          <circle cx="500" cy="500" r="460" fill="url(#rmd-desert)" />
          {/* region bands */}
          {D.REGIONS.filter(r => !r.wedge).map(r =>
            <RegionBand key={r.id} region={r} heatMap={hm} tintIntensity={tintIntensity} />)}
          {D.REGIONS.filter(r => r.wedge).map(r =>
            <RegionBand key={r.id} region={r} heatMap={hm} tintIntensity={tintIntensity} />)}
          {/* terrain */}
          {D.TERRAIN.map(t => <Terrain key={t.name} t={t} />)}
          {/* dust + grain texture */}
          <rect x="0" y="0" width="1000" height="1000" filter="url(#rmd-dust)"
            opacity={0.06 * grainIntensity} style={{ mixBlendMode: "overlay" }} />
          <rect x="0" y="0" width="1000" height="1000" filter="url(#rmd-grain)"
            opacity={0.05 * grainIntensity} style={{ mixBlendMode: "overlay" }} />
          {/* curvature vignette */}
          <circle cx="500" cy="500" r="460" fill="url(#rmd-vignette)" />
          {/* specular hint */}
          <ellipse cx="380" cy="300" rx="150" ry="90" fill="#f0e4c6" opacity="0.10" />
        </g>

        {/* routes (above disc, under nodes) */}
        {showDeadline && (
          <polyline points={routePts(D.ROUTES[1].via)} fill="none"
            stroke={D.ROUTES[1].color} strokeWidth="2" strokeDasharray="6 6" opacity="0.85" />
        )}
        {showSpine && (
          <polyline points={routePts(D.ROUTES[0].via)} fill="none"
            stroke={D.ROUTES[0].color} strokeWidth="2.6" opacity="0.95"
            strokeLinejoin="round" strokeLinecap="round" />
        )}

        {/* disc rim */}
        <circle cx="500" cy="500" r="460" fill="none" stroke="#2a1d11" strokeWidth="3" />
        <circle cx="500" cy="500" r="460" fill="none" stroke="#caa86e" strokeWidth="1" opacity="0.4" />

        {/* nodes */}
        {D.LOCATIONS.map(loc => (
          <Node key={loc.id} loc={loc} heat={hm[loc.id] ?? loc.heat}
            selected={selected} hovered={hovered} showLabel={showLabels}
            onSelect={onSelect} onHover={setHovered} />
        ))}
      </svg>
    );
  }

  return RegionMapDisc;
})();
window.RegionMapDisc = RegionMapDisc;
