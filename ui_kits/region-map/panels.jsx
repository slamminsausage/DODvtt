/* ============================================================
   panels.jsx — shared console building blocks, composed from the
   DOD design-system primitives. All three layout directions draw
   from these against one shared store.
   window.RegionPanels = { useStore, HeatControls, PressureBlock,
     DetailPanel, RegionLedger, Telemetry, RegionHeatStrip, Legend, MiniHeatBar }
   ============================================================ */
window.RegionPanels = (function () {
  const DS = window.DeadOrbitDecayDesignSystem_56f3ff;
  const { Button, Tag, Panel, Stamp, Divider, HeatGauge, PressureTrack } = DS;
  const D = window.RegionMapData;
  const Store = window.RegionStore;

  function useStore() {
    return React.useSyncExternalStore(Store.subscribe, Store.get);
  }

  const mono = (extra) => ({ fontFamily: "var(--font-mono)", ...extra });
  const display = (extra) => ({ fontFamily: "var(--font-display)", ...extra });

  function code(loc) { return "FD-DRY-" + loc.id.toUpperCase().replace(/-/g, ""); }
  function connectedRoutes(id) { return D.ROUTES.filter(r => r.via.includes(id)); }
  function hottestLoc(regionId, heat) {
    const locs = D.LOCATIONS.filter(l => l.region === regionId);
    return locs.reduce((a, b) => ((heat[b.id] ?? b.heat) > (heat[a.id] ?? a.heat) ? b : a), locs[0]);
  }
  const tagVariantForState = (idx) => ["dead", "warn", "rust", "danger", "engine"][idx];

  /* ---- tiny segmented heat bar (for ledgers/strips) ---- */
  function MiniHeatBar({ value, height = 8 }) {
    const v = Math.max(0, Math.min(value, D.HEAT_CAP));
    return (
      <div style={{ display: "flex", gap: "2px", height }}>
        {D.HEAT_ZONES.map((z, i) => {
          const lo = i === 0 ? 0 : D.HEAT_ZONES[i - 1].max + 1;
          const span = z.max - lo + 1;
          const lit = v >= lo;
          return <span key={z.name} style={{
            flex: span, background: lit ? z.color : "var(--ink-800)",
            opacity: lit ? (v <= z.max ? 1 : 0.5) : 1,
            border: `1px solid ${lit ? z.color : "var(--ink-700)"}`,
          }} />;
        })}
      </div>
    );
  }

  /* ---- HEAT controls ---- */
  function HeatControls({ locId }) {
    const s = useStore();
    const v = s.heat[locId] ?? 0;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <HeatGauge value={v} region={D.byId[locId].name} />
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <span style={mono({ fontSize: "10px", letterSpacing: "0.16em", color: "var(--text-muted)",
            textTransform: "uppercase", marginRight: "2px" })}>Adjust</span>
          <Button size="sm" variant="secondary" onClick={() => Store.bumpHeat(locId, -5)}>−5</Button>
          <Button size="sm" variant="secondary" onClick={() => Store.bumpHeat(locId, -1)}>−1</Button>
          <Button size="sm" variant="danger" onClick={() => Store.bumpHeat(locId, +1)}>+1</Button>
          <Button size="sm" variant="danger" onClick={() => Store.bumpHeat(locId, +5)}>+5</Button>
        </div>
      </div>
    );
  }

  /* ---- a single PRESSURE track + controls ---- */
  function PressureBlock({ track }) {
    const s = useStore();
    const f = s.pressure[track.id] ?? track.filled;
    const full = f >= track.total;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <PressureTrack label={track.name} filled={f} total={track.total}
          variant={full ? "heat" : "pressure"} size="sm" />
        <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
          <Button size="sm" variant="secondary" onClick={() => Store.bumpPressure(track.id, -1, track.total)}>−</Button>
          <Button size="sm" variant="primary" onClick={() => Store.bumpPressure(track.id, +1, track.total)}>Advance</Button>
          {full && <Tag variant="danger" dot size="sm">Track Filled</Tag>}
        </div>
        <p style={{ margin: 0, fontFamily: "var(--font-body)", fontSize: "11.5px", lineHeight: 1.5,
          color: full ? "#d8755f" : "var(--text-faint)" }}>
          {track.caption}
        </p>
      </div>
    );
  }

  /* ---- DETAIL dossier for the selected location ---- */
  function DetailPanel({ locId, tone = "dark", compact = false }) {
    useStore();
    if (!locId) {
      return (
        <div style={{ padding: "28px 18px", textAlign: "center" }}>
          <p style={mono({ fontSize: "11px", letterSpacing: "0.18em", textTransform: "uppercase",
            color: "var(--text-muted)" })}>No node selected</p>
          <p style={{ fontFamily: "var(--font-body)", fontSize: "12px", color: "var(--text-faint)", marginTop: "8px" }}>
            Select a location on the disc to read its file, track Heat, and advance Pressure.
          </p>
        </div>
      );
    }
    const loc = D.byId[locId];
    const type = D.TYPES[loc.type];
    const region = D.regionById[loc.region];
    const routes = connectedRoutes(locId);
    const paper = tone === "paper";
    const sub = paper ? "var(--ink-700)" : "var(--text-muted)";
    const body = paper ? "var(--ink-800)" : "var(--text-body)";

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: compact ? "12px" : "16px" }}>
        {/* header */}
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
            <span style={mono({ fontSize: "10px", letterSpacing: "0.2em", color: paper ? "var(--rust-600)" : "var(--rust-400)" })}>
              {code(loc)}
            </span>
            <Tag variant="neutral" dot size="sm" style={{ "--dot": type.color }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <span style={{ width: 7, height: 7, borderRadius: loc.type === "disputed" ? 0 : 999,
                  transform: loc.type === "disputed" ? "rotate(45deg)" : "none",
                  background: type.color, display: "inline-block" }} />
                {type.label}
              </span>
            </Tag>
          </div>
          <h2 style={display({ margin: 0, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.01em",
            lineHeight: 0.95, fontSize: compact ? "28px" : "34px", color: paper ? "var(--ink-900)" : "var(--bone-50)" })}>
            {loc.name}
          </h2>
          <span style={mono({ fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase", color: sub })}>
            {region.name}
          </span>
        </div>

        <p style={{ margin: 0, fontFamily: "var(--font-body)", fontSize: compact ? "12px" : "13.5px",
          lineHeight: 1.6, color: body, textWrap: "pretty" }}>
          {loc.blurb}
        </p>

        {/* telemetry block — on paper, embed as a dark readout plate so the
            dark DS data components keep their contrast */}
        <div style={paper ? {
          background: "var(--ink-900)", border: "1px solid var(--ink-700)",
          borderTop: "2px solid var(--rust-500)", padding: "16px 14px",
          display: "flex", flexDirection: "column", gap: "16px",
        } : { display: "flex", flexDirection: "column", gap: "16px" }}>
          {paper && (
            <span style={mono({ fontSize: "9px", letterSpacing: "0.22em", textTransform: "uppercase",
              color: "var(--signal-amber)" })}>Consensus // Live Telemetry</span>
          )}
          {!paper && <Divider />}

          {/* Heat */}
          <HeatControls locId={locId} />

          <Divider label="Pressure" />

          {/* Pressure tracks */}
          {loc.tracks.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {loc.tracks.map(t => <PressureBlock key={t.id} track={t} />)}
            </div>
          ) : (
            <p style={mono({ fontSize: "11px", letterSpacing: "0.04em", color: "var(--text-faint)", margin: 0 })}>
              No active Pressure Tracks at this location.
            </p>
          )}

          {/* routes */}
          {!compact && (
            <>
              <Divider label="Routes" />
              {routes.length ? (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {routes.map(r => <Tag key={r.id} variant={r.id === "spine" ? "rust" : "engine"} size="sm">{r.label}</Tag>)}
                </div>
              ) : (
                <span style={mono({ fontSize: "11px", color: "var(--text-faint)" })}>Off-route — no monitored corridor.</span>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  /* ---- REGION ledger (derived regional Heat) ---- */
  function RegionLedger() {
    const s = useStore();
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        {D.REGIONS.map(r => {
          const rh = D.regionHeat(r.id, s.heat);
          const st = D.heatState(rh);
          const count = D.LOCATIONS.filter(l => l.region === r.id).length;
          return (
            <button key={r.id}
              onClick={() => Store.select(hottestLoc(r.id, s.heat).id)}
              style={{ all: "unset", cursor: "pointer", display: "grid",
                gridTemplateColumns: "1fr auto", gap: "4px 10px", alignItems: "center",
                padding: "9px 8px", borderBottom: "1px solid var(--ink-700)" }}>
              <span style={display({ fontSize: "14px", fontWeight: 700, textTransform: "uppercase",
                letterSpacing: "0.03em", color: "var(--bone-100)", lineHeight: 1 })}>{r.name}</span>
              <span style={mono({ fontSize: "11px", letterSpacing: "0.1em", color: st.color, textAlign: "right" })}>
                {rh} · {st.name.toUpperCase()}
              </span>
              <div style={{ gridColumn: "1 / -1", display: "flex", gap: "8px", alignItems: "center" }}>
                <div style={{ flex: 1 }}><MiniHeatBar value={rh} height={6} /></div>
                <span style={mono({ fontSize: "9px", letterSpacing: "0.12em", color: "var(--text-faint)" })}>{count} NODES</span>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  /* ---- horizontal region telemetry strip (Engine Watch dock) ---- */
  function RegionHeatStrip() {
    const s = useStore();
    return (
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${D.REGIONS.length}, 1fr)`, gap: "10px" }}>
        {D.REGIONS.map(r => {
          const rh = D.regionHeat(r.id, s.heat);
          const st = D.heatState(rh);
          return (
            <div key={r.id} style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={mono({ fontSize: "9px", letterSpacing: "0.1em", color: "var(--text-muted)",
                  textTransform: "uppercase", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" })}>{r.name}</span>
                <span style={display({ fontSize: "16px", fontWeight: 900, color: "var(--bone-50)", lineHeight: 1 })}>{rh}</span>
              </div>
              <MiniHeatBar value={rh} height={7} />
              <span style={mono({ fontSize: "9px", letterSpacing: "0.12em", color: st.color })}>{st.name.toUpperCase()}</span>
            </div>
          );
        })}
      </div>
    );
  }

  /* ---- CONSENSUS telemetry readout ---- */
  function Telemetry({ lines = 3 }) {
    const s = useStore();
    const sel = s.selected ? D.byId[s.selected] : null;
    const region = sel ? D.regionById[sel.region] : null;
    const rh = sel ? D.regionHeat(sel.region, s.heat) : 0;
    const rst = D.heatState(rh);
    const hotspots = D.LOCATIONS.filter(l => (s.heat[l.id] ?? l.heat) >= 10).length;
    const peak = D.LOCATIONS.reduce((a, b) => ((s.heat[b.id] ?? b.heat) > (s.heat[a.id] ?? a.heat) ? b : a));
    const peakV = s.heat[peak.id] ?? peak.heat;
    const row = (txt, color) => (
      <div style={mono({ fontSize: "11px", letterSpacing: "0.08em", color: color || "var(--signal-amber)", lineHeight: 1.7 })}>{txt}</div>
    );
    return (
      <div>
        {row(`CONSENSUS// THE DRY — ${D.REGIONS.length} REGIONS MONITORED`)}
        {lines > 1 && sel && row(`REGION: ${region.name.toUpperCase()} — HEAT ${rh} [${rst.name.toUpperCase()}]`, rst.color)}
        {lines > 2 && row(`HOTSPOTS: ${hotspots} ≥ HOT · PEAK: ${peak.name.toUpperCase()} ${peakV}`, "var(--text-muted)")}
      </div>
    );
  }

  /* ---- LEGEND + scale ---- */
  function Legend({ columns = 2, scale = true }) {
    const swatch = (t) => (
      <span style={{ width: 12, height: 12, flex: "0 0 auto", display: "inline-block",
        background: t.shape === "ring" ? "transparent" : t.color,
        border: t.shape === "ring" ? `2px solid ${t.color}` : t.color === "#14110e" ? "1.5px solid #e9e1d0" : "none",
        borderRadius: t.shape === "diamond" ? 0 : 999,
        transform: t.shape === "diamond" ? "rotate(45deg)" : "none" }} />
    );
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: "8px 16px" }}>
          {Object.values(D.TYPES).map(t => (
            <div key={t.label} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {swatch(t)}
              <span style={mono({ fontSize: "10px", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)" })}>{t.label}</span>
            </div>
          ))}
        </div>
        {scale && (
          <div style={{ display: "flex", flexDirection: "column", gap: "4px", maxWidth: "220px" }}>
            <div style={{ display: "flex", alignItems: "flex-end", height: "10px", borderBottom: "1px solid var(--bone-400)" }}>
              {[0, 1, 2, 3, 4, 5].map(i => (
                <div key={i} style={{ flex: 1, borderLeft: "1px solid var(--bone-400)", height: i % 5 === 0 ? "10px" : "6px" }} />
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              {["10km", "50km", "100km"].map(t => <span key={t} style={mono({ fontSize: "9px", color: "var(--text-faint)" })}>{t}</span>)}
            </div>
          </div>
        )}
      </div>
    );
  }

  return { useStore, HeatControls, PressureBlock, DetailPanel, RegionLedger, Telemetry, RegionHeatStrip, Legend, MiniHeatBar, hottestLoc };
})();
