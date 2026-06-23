import React from "react";
import { useNavigate } from "react-router-dom";
import { HELIOS_BODIES } from "@/content/data/helios";

const VB_W = 1160;
const VB_H = 380;
const ORBIT_Y = 200;

/** Deterministic starfield so the background doesn't reshuffle on every render. */
const STARS = Array.from({ length: 70 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 43758.5453;
  const c = Math.sin(i * 3.197) * 43758.5453;
  return { x: (a - Math.floor(a)) * VB_W, y: (b - Math.floor(b)) * VB_H, o: 0.15 + (c - Math.floor(c)) * 0.5 };
});

/** Asteroid scatter for the Fracture Ring belt. */
const BELT = Array.from({ length: 26 }, (_, i) => {
  const a = Math.sin(i * 91.71) * 1000;
  const b = Math.sin(i * 47.31) * 1000;
  return { dx: (a - Math.floor(a)) * 30 - 15, dy: (b - Math.floor(b)) * 150 - 75, r: 1.2 + ((a - Math.floor(a)) * 2) };
});

const MOON_ANGLES = [205, 335, 25, 160, 95, 270, 50, 310];
/** Decorative moon positions, flattened toward the orbital plane. */
function moonDots(cx: number, r: number, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const ang = (MOON_ANGLES[i % MOON_ANGLES.length] * Math.PI) / 180;
    const dist = r + 11 + (i % 2) * 6;
    return { x: cx + Math.cos(ang) * dist, y: ORBIT_Y + Math.sin(ang) * dist * 0.55, mr: 2.6 - (i % 2) * 0.7 };
  });
}

function classChip(label: string, value: number | null) {
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: 2 }}>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", textTransform: "uppercase", color: "var(--text-muted)" }}>{label}</span>
      <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-title)", color: value === null ? "var(--text-faint)" : "var(--signal-amber)" }}>{value === null ? "N/A" : value}</span>
    </span>
  );
}

/** Interactive orbital diagram of the Helios Reach; click a body for its file. */
export function HeliosReach() {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = React.useState<string>("the-dry");
  const [hovered, setHovered] = React.useState<string | null>(null);
  const selected = HELIOS_BODIES.find((b) => b.id === selectedId) ?? HELIOS_BODIES[0];

  return (
    <div style={{ marginBottom: "var(--space-6)" }}>
      <div className="dod-scroll-x" style={{ border: "1px solid var(--ink-700)", borderTop: "2px solid var(--signal-amber-dim)", background: "var(--ink-void)" }}>
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} width="100%" style={{ display: "block" }} role="group" aria-label="The Helios Reach, ordered star-outward">
          <defs>
            <radialGradient id="helios-star" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff3d0" />
              <stop offset="35%" stopColor="#f6b43c" />
              <stop offset="75%" stopColor="#b5471f" />
              <stop offset="100%" stopColor="rgba(181,71,31,0)" />
            </radialGradient>
            <clipPath id="helios-clip"><rect x="0" y="0" width={VB_W} height={VB_H} /></clipPath>
          </defs>

          <g clipPath="url(#helios-clip)">
            <rect x="0" y="0" width={VB_W} height={VB_H} fill="#0a0908" />
            {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={0.8} fill="#f4efe4" opacity={s.o} />)}

            {/* Helios, the star, limb at the left edge */}
            <circle cx={-150} cy={ORBIT_Y} r={330} fill="url(#helios-star)" />
            <text x={150} y={ORBIT_Y - 150} style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: 30, letterSpacing: "0.04em", fill: "#f6d99a" }}>HELIOS</text>

            {/* Orbit line */}
            <line x1={120} y1={ORBIT_Y} x2={VB_W} y2={ORBIT_Y} stroke="#5a4a36" strokeWidth={1} />

            {HELIOS_BODIES.map((b) => {
              const active = b.id === selectedId;
              const hot = b.id === hovered || active;
              const labelY = ORBIT_Y - (b.belt ? 96 : b.r) - 12 - (b.labelDy ?? 0);
              return (
                <g
                  key={b.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${b.name}, ${b.epithet}`}
                  aria-pressed={active}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedId(b.id)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedId(b.id); } }}
                  onMouseEnter={() => setHovered(b.id)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {/* label: horizontal + centered for the belt (its name is long), angled like a survey chart otherwise */}
                  <text
                    x={b.belt ? b.cx : b.cx - 2}
                    y={labelY}
                    textAnchor={b.belt ? "middle" : "start"}
                    transform={b.belt ? undefined : `rotate(-28 ${b.cx - 2} ${labelY})`}
                    style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 17, letterSpacing: "0.03em", fill: hot ? "#f4efe4" : "#b9ab92", paintOrder: "stroke", stroke: "#0a0908", strokeWidth: 3, strokeLinejoin: "round" }}
                  >
                    {b.name}
                  </text>

                  {b.belt ? (
                    <>
                      {BELT.map((a, i) => <circle key={i} cx={b.cx + a.dx} cy={ORBIT_Y + a.dy} r={a.r} fill={hot ? "#d8c4a2" : "#8a7b66"} opacity={0.9} />)}
                      <ellipse cx={b.cx} cy={ORBIT_Y} rx={22} ry={86} fill="none" stroke={active ? "#f4efe4" : "#6a5a44"} strokeWidth={active ? 1.6 : 1} strokeDasharray="3 5" />
                      <rect x={b.cx - 26} y={ORBIT_Y - 92} width={52} height={184} fill="transparent" />
                    </>
                  ) : (
                    <>
                      {active && <circle cx={b.cx} cy={ORBIT_Y} r={b.r + 8} fill="none" stroke="#f4efe4" strokeWidth={1.4} strokeDasharray="3 3" opacity={0.9} />}
                      {b.ring && <ellipse cx={b.cx} cy={ORBIT_Y} rx={b.r + 10} ry={b.r * 0.42} fill="none" stroke="#9fc0d8" strokeWidth={2} opacity={0.8} transform={`rotate(-18 ${b.cx} ${ORBIT_Y})`} />}
                      <circle className={b.id === "eidolon" ? "dod-flicker" : undefined} cx={b.cx} cy={ORBIT_Y} r={b.r} fill={b.fill} stroke="#0a0908" strokeWidth={1.5} />
                      {/* soft terminator shading */}
                      <circle cx={b.cx + b.r * 0.32} cy={ORBIT_Y} r={b.r} fill="#0a0908" opacity={0.22} />
                      {b.moons ? moonDots(b.cx, b.r, b.moons).map((m, i) => <circle key={i} cx={m.x} cy={m.y} r={m.mr} fill="#d8cdb8" stroke="#0a0908" strokeWidth={0.6} />) : null}
                    </>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Detail file */}
      <div style={{ border: "1px solid var(--ink-700)", borderTop: "none", background: "var(--ink-900)", padding: "var(--space-5)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "var(--space-4)", flexWrap: "wrap" }}>
          <div>
            <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.02em", fontSize: "var(--fs-display-s)", color: "var(--bone-50)" }}>{selected.name}</h3>
            <p style={{ margin: "4px 0 0", fontFamily: "var(--font-body)", fontStyle: "italic", color: "var(--bone-300)" }}>“{selected.epithet}”</p>
            <p style={{ margin: "4px 0 0", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)" }}>{selected.type}</p>
          </div>
          <div style={{ display: "flex", gap: "var(--space-5)" }}>
            {classChip("Continuity", selected.continuity)}
            {classChip("Population", selected.population)}
          </div>
        </div>

        {selected.populationCount && (
          <p style={{ margin: "var(--space-3) 0 0", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>Recorded population: {selected.populationCount}</p>
        )}

        <div style={{ marginTop: "var(--space-4)" }}>
          {selected.body.map((para, i) => (
            <p key={i} style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body)", lineHeight: "var(--lh-body)", color: "var(--text-body)", marginBottom: "var(--space-3)" }}>{para}</p>
          ))}
        </div>

        {selected.settlements && (
          <p style={{ margin: "var(--space-2) 0", fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-300)" }}>
            <strong style={{ color: "var(--rust-400)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", textTransform: "uppercase" }}>Settlements </strong>
            {selected.settlements}
          </p>
        )}
        {selected.function && (
          <p style={{ margin: "var(--space-2) 0 0", fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-300)" }}>
            <strong style={{ color: "var(--rust-400)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", textTransform: "uppercase" }}>Function </strong>
            {selected.function}
          </p>
        )}

        {selected.id === "the-dry" && (
          <button
            onClick={() => navigate("/map")}
            style={{ marginTop: "var(--space-4)", background: "var(--rust-500)", color: "var(--bone-50)", border: "1px solid var(--rust-400)", padding: "8px 16px", cursor: "pointer", fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", fontSize: "var(--fs-body-s)" }}
          >
            Open the Dry →
          </button>
        )}
      </div>
    </div>
  );
}
