/* ============================================================
   Console.jsx — three layout directions for the GM control console,
   each composing the MapDisc + shared panels against one live store.
   Selecting / adjusting in any direction reflects in all three.
   window.RegionConsoleBoard
   ============================================================ */
const RegionConsoleBoard = (function () {
  const { useRef, useEffect, useState } = React;
  const DS = window.DeadOrbitDecayDesignSystem_56f3ff;
  const { Button, Tag, Panel, Stamp, Divider } = DS;
  const D = window.RegionMapData;
  const Store = window.RegionStore;
  const P = window.RegionPanels;
  const MapDisc = window.RegionMapDisc;

  const mono = (e) => ({ fontFamily: "var(--font-mono)", ...e });
  const display = (e) => ({ fontFamily: "var(--font-display)", ...e });

  /* ============ DIRECTION A — OPERATIONS DECK ============ */
  function OperationsDeck() {
    const s = P.useStore();
    return (
      <div style={{ width: 1280, height: 820, background: "var(--bg-base)",
        border: "1px solid var(--ink-700)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "14px 20px", borderBottom: "2px solid var(--rust-600)", background: "var(--surface-1)" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "14px" }}>
            <span style={display({ fontSize: "22px", fontWeight: 900, letterSpacing: "0.04em",
              textTransform: "uppercase", color: "var(--bone-50)" })}>The Dry — Operations</span>
            <span style={mono({ fontSize: "10px", letterSpacing: "0.2em", color: "var(--rust-400)" })}>FD-DRY-OPS</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <P.Telemetry lines={3} />
            <Button size="sm" variant="secondary" onClick={() => Store.reset()}>Reset</Button>
          </div>
        </div>
        {/* body */}
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "296px 1fr 372px", minHeight: 0 }}>
          <div style={{ borderRight: "1px solid var(--ink-700)", overflow: "auto", background: "var(--surface-1)" }}>
            <div style={{ padding: "12px 14px", borderBottom: "1px solid var(--ink-700)" }}>
              <span style={mono({ fontSize: "10px", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--text-muted)" })}>Regional Heat — Derived</span>
            </div>
            <div style={{ padding: "6px 8px" }}><P.RegionLedger /></div>
          </div>
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
            padding: "20px", background: "radial-gradient(circle at 50% 42%, var(--ink-900), var(--ink-void))", minWidth: 0 }}>
            <div style={{ position: "absolute", top: 12, left: 16 }}>
              <span style={mono({ fontSize: "9px", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--text-faint)" })}>SURVEY DISC · THE DRY</span>
            </div>
            <MapDisc heatMap={s.heat} selected={s.selected} onSelect={(id) => Store.select(id)}
              showLabels showSpine showDeadline theme="surface" size={520} />
            <div style={{ position: "absolute", bottom: 14, right: 18 }}>
              <P.Legend columns={1} scale={false} />
            </div>
          </div>
          <div style={{ borderLeft: "1px solid var(--ink-700)", overflow: "auto", background: "var(--surface-2)" }}>
            <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--ink-700)",
              display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={mono({ fontSize: "10px", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--rust-400)" })}>Location File</span>
              <Stamp color="rust" size="sm" angle={-2}>Field Document</Stamp>
            </div>
            <div style={{ padding: "18px 16px" }}><P.DetailPanel locId={s.selected} tone="dark" /></div>
          </div>
        </div>
      </div>
    );
  }

  /* ============ DIRECTION B — FIELD ATLAS ============ */
  function FieldAtlas() {
    const s = P.useStore();
    return (
      <div style={{ width: 1280, height: 860, background: "var(--ink-void)",
        border: "1px solid var(--ink-700)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "14px 22px", borderBottom: "1px solid var(--ink-700)" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "14px" }}>
            <span style={display({ fontSize: "22px", fontWeight: 900, letterSpacing: "0.04em",
              textTransform: "uppercase", color: "var(--bone-50)" })}>Field Atlas — The Dry</span>
            <span style={mono({ fontSize: "10px", letterSpacing: "0.18em", color: "var(--text-muted)" })}>HAND-ANNOTATED · REGIONAL</span>
          </div>
          <Button size="sm" variant="secondary" onClick={() => Store.reset()}>Reset</Button>
        </div>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1.45fr 1fr", minHeight: 0 }}>
          {/* map plate */}
          <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px", minWidth: 0, minHeight: 0 }}>
            <div className="dod-ticks" style={{ position: "relative", flex: 1, border: "1px solid var(--ink-600)",
              background: "radial-gradient(circle at 48% 40%, #161310, var(--ink-void))",
              display: "flex", alignItems: "center", justifyContent: "center", padding: "12px", minHeight: 0 }}>
              <MapDisc heatMap={s.heat} selected={s.selected} onSelect={(id) => Store.select(id)}
                showLabels showSpine showDeadline theme="surface" size={500} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "16px" }}>
              <P.Legend columns={2} scale />
              <P.Telemetry lines={2} />
            </div>
          </div>
          {/* paper dossier */}
          <div style={{ borderLeft: "1px solid var(--ink-700)", padding: "16px", background: "var(--ink-900)", minHeight: 0 }}>
            <div style={{ height: "100%", overflow: "auto" }}>
              <Panel tone="paper" ticks grain accent style={{ minHeight: "100%" }}
                bodyStyle={{ padding: "20px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                  <span style={mono({ fontSize: "10px", letterSpacing: "0.22em", color: "var(--rust-600)", textTransform: "uppercase" })}>Location File</span>
                  <Stamp color="ink" size="sm" angle={2}>Field File</Stamp>
                </div>
                <P.DetailPanel locId={s.selected} tone="paper" />
              </Panel>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ============ DIRECTION C — ENGINE WATCH ============ */
  function EngineWatch() {
    const s = P.useStore();
    return (
      <div style={{ width: 1280, height: 880, background: "var(--ink-void)", position: "relative",
        border: "1px solid var(--ink-700)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* top telemetry bar */}
        <div className="dod-scanlines" style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 22px", borderBottom: "1px solid var(--signal-amber-dim)", background: "var(--ink-900)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ width: 9, height: 9, borderRadius: 999, background: "var(--signal-amber)", boxShadow: "var(--glow-engine)" }} />
            <span style={mono({ fontSize: "12px", letterSpacing: "0.24em", color: "var(--signal-amber)", textTransform: "uppercase" })}>Consensus Engine · Watch</span>
          </div>
          <P.Telemetry lines={3} />
        </div>
        {/* map */}
        <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
          padding: "16px", background: "radial-gradient(circle at 50% 45%, #100d0a, var(--ink-void))", minHeight: 0 }}>
          <MapDisc heatMap={s.heat} selected={s.selected} onSelect={(id) => Store.select(id)}
            showLabels showSpine showDeadline theme="void" size={600} />
          {/* floating location plate */}
          {s.selected && (
            <div style={{ position: "absolute", top: 18, right: 22, width: 344 }}>
              <Panel tone="dark" accent chamfer ticks style={{ boxShadow: "var(--shadow-panel)" }}
                bodyStyle={{ padding: "16px 16px 18px" }}>
                <P.DetailPanel locId={s.selected} tone="dark" compact />
              </Panel>
            </div>
          )}
          <div style={{ position: "absolute", left: 22, bottom: 16 }}>
            <P.Legend columns={1} scale={false} />
          </div>
        </div>
        {/* bottom region dock */}
        <div className="dod-scanlines" style={{ borderTop: "1px solid var(--signal-amber-dim)", background: "var(--ink-900)",
          padding: "14px 22px 16px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={mono({ fontSize: "10px", letterSpacing: "0.22em", color: "var(--signal-amber)", textTransform: "uppercase" })}>Regional Telemetry — Derived Heat</span>
            <Button size="sm" variant="engine" onClick={() => Store.reset()}>Reset Telemetry</Button>
          </div>
          <P.RegionHeatStrip />
        </div>
      </div>
    );
  }

  /* ============ FIT FRAME ============ */
  function Frame({ tag, label, desc, w, h, children }) {
    const ref = useRef(null);
    const [scale, setScale] = useState(1);
    useEffect(() => {
      const el = ref.current; if (!el) return;
      const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / w)));
      ro.observe(el); return () => ro.disconnect();
    }, [w]);
    return (
      <section style={{ marginBottom: "56px" }}>
        <header style={{ marginBottom: "14px" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "14px", whiteSpace: "nowrap" }}>
            <span style={mono({ fontSize: "11px", letterSpacing: "0.22em", color: "var(--rust-400)" })}>{tag}</span>
            <h2 style={display({ margin: 0, fontSize: "26px", fontWeight: 900, textTransform: "uppercase",
              letterSpacing: "0.03em", color: "var(--bone-50)", lineHeight: 1 })}>{label}</h2>
          </div>
          <p style={{ margin: "6px 0 0", fontFamily: "var(--font-body)", fontSize: "13px", color: "var(--text-muted)" }}>{desc}</p>
        </header>
        <div ref={ref} style={{ width: "100%" }}>
          <div style={{ width: w * scale, height: h * scale, overflow: "hidden",
            boxShadow: "var(--shadow-panel)", margin: "0 auto" }}>
            <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: "top left" }}>
              {children}
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* ============ BOARD ============ */
  function Board() {
    return (
      <div style={{ minHeight: "100%", background: "var(--bg-base)", paddingBottom: "72px" }}>
        {/* intro */}
        <div style={{ borderBottom: "2px solid var(--rust-600)", background: "var(--surface-1)", marginBottom: "40px" }}>
          <div style={{ maxWidth: 1320, margin: "0 auto", padding: "22px 24px", display: "flex",
            alignItems: "center", justifyContent: "space-between", gap: "24px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "760px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
                <img src="../../assets/mark-rust.png" alt="" style={{ width: 44, height: 44, objectFit: "contain", flex: "0 0 auto" }} />
                <h1 style={display({ margin: 0, fontSize: "30px", fontWeight: 900, letterSpacing: "0.04em",
                  textTransform: "uppercase", color: "var(--bone-50)", lineHeight: 1 })}>The Dry — Interactive Map</h1>
              </div>
              <p style={{ margin: 0, fontFamily: "var(--font-body)", fontSize: "13.5px", lineHeight: 1.6, color: "var(--text-muted)", textWrap: "pretty" }}>
                GM control console. Click any node to read its file, raise or lower <strong style={{ color: "var(--bone-100)" }}>Heat</strong>, and advance <strong style={{ color: "var(--bone-100)" }}>Pressure Tracks</strong>. Regional Heat is derived — as more places in a region run Hot, the band escalates. Three layout directions below share one live, persistent table state.
              </p>
            </div>
            <Stamp color="rust" angle={-3}>Field Document</Stamp>
          </div>
        </div>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "0 24px" }}>
          <Frame tag="DIRECTION A" label="Operations Deck" w={1280} h={820}
            desc="Command console — region ledger · live map · docked location file.">
            <OperationsDeck />
          </Frame>
          <Frame tag="DIRECTION B" label="Field Atlas" w={1280} h={860}
            desc="Document-forward — printed map plate beside a bone field-file dossier.">
            <FieldAtlas />
          </Frame>
          <Frame tag="DIRECTION C" label="Engine Watch" w={1280} h={880}
            desc="Telemetric — Engine-eye disc, floating location plate, regional dock.">
            <EngineWatch />
          </Frame>
        </div>
      </div>
    );
  }

  return Board;
})();
window.RegionConsoleBoard = RegionConsoleBoard;
