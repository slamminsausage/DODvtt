/* Field Codex — rulebook reader. Sidebar nav + field-document reading column. */
const { Panel: CPanel, Tag: CTag, Divider: CDivider, DicePool: CDice, HeatGauge: CHeat } = window.DeadOrbitDecayDesignSystem_56f3ff;

function NavItem({ ch, active, onClick }) {
  const [hover, setHover] = React.useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "flex", alignItems: "baseline", gap: "12px", width: "100%", textAlign: "left",
        padding: "10px 14px", cursor: "pointer", border: "none",
        borderLeft: `2px solid ${active ? "var(--rust-500)" : "transparent"}`,
        background: active ? "var(--ink-800)" : hover ? "rgba(255,255,255,0.02)" : "transparent",
      }}
    >
      <span style={{ font: "500 11px/1 var(--font-mono)", color: active ? "var(--rust-400)" : "var(--text-faint)", letterSpacing: "0.1em" }}>{ch.num}</span>
      <span style={{ font: `${active ? 700 : 500} 14px/1.2 var(--font-display)`, textTransform: "uppercase", letterSpacing: "0.03em", color: active ? "var(--bone-50)" : "var(--bone-400)" }}>{ch.title}</span>
    </button>
  );
}

function DiceLegend() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px", margin: "8px 0 4px" }}>
      {[{ r: "1 – 3", s: "Miss", v: [2] }, { r: "4 – 5", s: "1 Success", v: [4] }, { r: "6", s: "2 Successes", v: [6] }].map(x => (
        <div key={x.r} style={{ background: "var(--ink-900)", border: "1px solid var(--ink-700)", padding: "12px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
          <CDice values={x.v} size={30} showTotal={false} />
          <span style={{ font: "700 13px/1 var(--font-display)", textTransform: "uppercase", color: "var(--bone-50)", letterSpacing: "0.04em" }}>{x.s}</span>
          <span style={{ font: "400 10px/1 var(--font-mono)", color: "var(--text-muted)", letterSpacing: "0.1em" }}>ROLL {x.r}</span>
        </div>
      ))}
    </div>
  );
}

function HeatLadder() {
  const rows = [
    { v: "0 – 4", n: "Dormant", c: "var(--heat-dormant)", t: "Unremarkable. The region self-regulates." },
    { v: "5 – 9", n: "Warm", c: "var(--heat-warm)", t: "Patterns flagged. Minor corrections begin." },
    { v: "10 – 14", n: "Hot", c: "var(--heat-hot)", t: "Active monitoring. Resources tighten." },
    { v: "15 – 19", n: "Critical", c: "var(--heat-critical)", t: "Pre-intervention. Assets repositioned." },
    { v: "20 +", n: "Intervention", c: "var(--heat-intervention)", t: "The Engine corrects directly." },
  ];
  return (
    <div style={{ margin: "8px 0", border: "1px solid var(--ink-700)" }}>
      {rows.map((r, i) => (
        <div key={r.n} style={{ display: "grid", gridTemplateColumns: "64px 110px 1fr", alignItems: "center", gap: "12px", padding: "9px 14px", borderTop: i ? "1px solid var(--ink-800)" : "none", background: i % 2 ? "rgba(0,0,0,0.18)" : "transparent" }}>
          <span style={{ font: "500 12px/1 var(--font-mono)", color: "var(--bone-300)" }}>{r.v}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "8px", height: "8px", background: r.c }} />
            <span style={{ font: "700 13px/1 var(--font-display)", textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--bone-50)" }}>{r.n}</span>
          </span>
          <span style={{ font: "400 12px/1.4 var(--font-body)", color: "var(--text-muted)" }}>{r.t}</span>
        </div>
      ))}
    </div>
  );
}

function FieldTable({ cols, rows, widths }) {
  const gtc = widths || cols.map(() => "1fr").join(" ");
  return (
    <div style={{ margin: "8px 0 20px", border: "1px solid var(--ink-700)" }}>
      <div style={{ display: "grid", gridTemplateColumns: gtc, gap: "0 14px", padding: "8px 14px", borderBottom: "1px solid var(--ink-700)", background: "var(--ink-900)" }}>
        {cols.map(c => <span key={c} style={{ font: "600 10px/1.4 var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--text-faint)" }}>{c}</span>)}
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: gtc, gap: "0 14px", padding: "9px 14px", borderTop: i ? "1px solid var(--ink-800)" : "none", background: i % 2 ? "rgba(0,0,0,0.18)" : "transparent" }}>
          {r.map((cell, j) => <span key={j} style={{ font: j === 0 ? "500 12px/1.5 var(--font-mono)" : "400 13px/1.5 var(--font-body)", color: j === 0 ? "var(--bone-300)" : "var(--bone-200)" }}>{cell}</span>)}
        </div>
      ))}
    </div>
  );
}

function Steps({ items }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", margin: "8px 0 20px" }}>
      {items.map((s, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: "36px 150px 1fr", alignItems: "baseline", gap: "12px", background: "var(--ink-900)", border: "1px solid var(--ink-700)", borderLeft: "2px solid var(--rust-600)", padding: "11px 14px" }}>
          <span style={{ font: "500 11px/1 var(--font-mono)", color: "var(--rust-400)", letterSpacing: "0.1em" }}>{String(i + 1).padStart(2, "0")}</span>
          <span style={{ font: "700 14px/1.2 var(--font-display)", textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--bone-50)" }}>{s.t}</span>
          <span style={{ font: "italic 400 13px/1.5 var(--font-body)", color: "var(--text-muted)" }}>{s.d}</span>
        </div>
      ))}
    </div>
  );
}

function Callout({ tone, label, text }) {
  const map = {
    engine: { c: "var(--signal-amber)", bg: "rgba(216,162,62,0.06)" },
    rust: { c: "var(--rust-400)", bg: "rgba(181,71,31,0.07)" },
    heat: { c: "var(--heat-400)", bg: "rgba(158,42,23,0.08)" },
  };
  const m = map[tone] || map.rust;
  return (
    <aside style={{ margin: "20px 0", padding: "14px 16px 14px 18px", background: m.bg, borderLeft: `2px solid ${m.c}`, position: "relative" }}>
      <div style={{ font: "600 10px/1 var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.2em", color: m.c, marginBottom: "8px" }}>{label}</div>
      <p style={{ margin: 0, font: "400 14px/1.6 var(--font-body)", color: "var(--bone-200)" }}>{text}</p>
    </aside>
  );
}

function Block({ b }) {
  if (b.type === "p") return <p style={{ margin: "0 0 16px", font: "400 15px/1.7 var(--font-body)", color: "var(--bone-200)", maxWidth: "64ch" }}>{b.text}</p>;
  if (b.type === "callout") return <Callout {...b} />;
  if (b.type === "diceLegend") return <DiceLegend />;
  if (b.type === "heatLadder") return <HeatLadder />;
  if (b.type === "table") return <FieldTable cols={b.cols} rows={b.rows} widths={b.widths} />;
  if (b.type === "steps") return <Steps items={b.items} />;
  if (b.type === "quote") return <blockquote style={{ margin: "20px 0", padding: "2px 0 2px 18px", borderLeft: "2px solid var(--rust-600)", font: "italic 400 16px/1.6 var(--font-body)", color: "var(--bone-300)", maxWidth: "60ch" }}>{b.text}</blockquote>;
  if (b.type === "mono") return <pre style={{ margin: "8px 0 20px", padding: "12px 16px", background: "var(--ink-void)", border: "1px solid var(--signal-amber-dim)", font: "400 12px/1.7 var(--font-mono)", color: "var(--signal-amber)", letterSpacing: "0.04em", whiteSpace: "pre-wrap" }}>{b.text}</pre>;
  return null;
}

function CodexScreen() {
  const { meta, chapters } = window.DOD_CODEX;
  const [active, setActive] = React.useState(0);
  const ch = chapters[active];
  const scrollRef = React.useRef(null);

  React.useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0; }, [active]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", height: "100vh", overflow: "hidden" }}>
      {/* SIDEBAR */}
      <nav style={{ background: "var(--ink-900)", borderRight: "1px solid var(--ink-700)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ padding: "22px 18px 16px", borderBottom: "1px solid var(--ink-700)" }}>
          <img src="../../assets/logo-bone.png" alt="Dead Orbit Decay" style={{ width: "168px", marginBottom: "14px" }} />
          <div style={{ font: "500 10px/1.4 var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--text-faint)" }}>{meta.code}</div>
          <div style={{ font: "400 11px/1.4 var(--font-body)", color: "var(--text-muted)", marginTop: "4px" }}>{meta.subtitle}</div>
        </div>
        <div style={{ overflowY: "auto", flex: 1, paddingTop: "8px" }}>
          <div className="dod-label" style={{ padding: "8px 14px 6px" }}>Contents</div>
          {chapters.map((c, i) => <NavItem key={c.id} ch={c} active={i === active} onClick={() => setActive(i)} />)}
        </div>
        <div style={{ padding: "14px 18px", borderTop: "1px solid var(--ink-700)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ font: "400 10px/1 var(--font-mono)", color: "var(--text-faint)", letterSpacing: "0.1em" }}>V2 MANUSCRIPT · PERIPHERY ISSUE</span>
          <img src="../../assets/mark-rust.png" alt="" style={{ width: "22px", opacity: 0.8 }} />
        </div>
      </nav>

      {/* READING COLUMN */}
      <main ref={scrollRef} style={{ overflowY: "auto", position: "relative" }} className="dod-grain">
        <div style={{ maxWidth: "760px", margin: "0 auto", padding: "44px 40px 80px", position: "relative", zIndex: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "10px" }}>
            <span style={{ font: "900 64px/0.8 var(--font-display)", color: "var(--ink-600)", WebkitTextStroke: "1px var(--ink-500)" }}>{ch.num}</span>
            <CTag variant="rust" size="sm">Chapter {ch.num}</CTag>
          </div>
          <h1 style={{ font: "900 52px/1.0 var(--font-display)", textTransform: "uppercase", color: "var(--bone-50)", letterSpacing: "0.01em" }}>{ch.title}</h1>
          <p style={{ margin: "18px 0 0", font: "italic 500 18px/1.4 var(--font-body)", color: "var(--rust-300)" }}>{ch.lede}</p>
          <CDivider tone="accent" />
          <div style={{ marginTop: "8px" }}>
            {ch.blocks.map((b, i) => <Block key={i} b={b} />)}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "48px", paddingTop: "20px", borderTop: "1px solid var(--ink-700)" }}>
            <button disabled={active === 0} onClick={() => setActive(a => Math.max(0, a - 1))} style={navBtn(active === 0)}>← Previous</button>
            <button disabled={active === chapters.length - 1} onClick={() => setActive(a => Math.min(chapters.length - 1, a + 1))} style={navBtn(active === chapters.length - 1)}>Next →</button>
          </div>
        </div>
      </main>
    </div>
  );
}

function navBtn(disabled) {
  return {
    font: "700 12px/1 var(--font-display)", textTransform: "uppercase", letterSpacing: "0.1em",
    color: disabled ? "var(--ink-500)" : "var(--bone-200)", background: "transparent",
    border: `1px solid ${disabled ? "var(--ink-700)" : "var(--ink-500)"}`, padding: "10px 16px",
    cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, borderRadius: "var(--radius-sm)",
  };
}

Object.assign(window, { CodexScreen });
