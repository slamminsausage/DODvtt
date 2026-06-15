/* RosterScreen — choose a pre-generated Gunslinger. */
const { Panel, Tag, Button, Divider } = window.DeadOrbitDecayDesignSystem_56f3ff;

function RosterCard({ pc, onSelect }) {
  const [hover, setHover] = React.useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => onSelect(pc)}
      style={{
        position: "relative", cursor: "pointer",
        background: hover ? "var(--ink-800)" : "var(--ink-900)",
        border: `1px solid ${hover ? "var(--rust-500)" : "var(--ink-700)"}`,
        borderTop: `2px solid ${hover ? "var(--rust-500)" : "var(--ink-600)"}`,
        padding: "16px",
        transition: "all var(--dur-fast) var(--ease-mech)",
        transform: hover ? "translateY(-2px)" : "none",
        boxShadow: hover ? "var(--shadow-panel)" : "var(--shadow-stamp)",
        display: "flex", flexDirection: "column", gap: "12px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
        <div>
          <h3 style={{ font: "800 26px/0.9 var(--font-display)", textTransform: "uppercase", color: "var(--bone-50)", letterSpacing: "0.01em" }}>{pc.name}</h3>
          <p style={{ margin: "6px 0 0", fontStyle: "italic", fontSize: "12.5px", color: "var(--bone-400)", lineHeight: 1.4 }}>"{pc.tagline}"</p>
        </div>
        <Tag role={pc.role}>{pc.role}</Tag>
      </div>

      <div style={{ display: "flex", gap: "0", borderTop: "1px solid var(--ink-700)", borderBottom: "1px solid var(--ink-700)" }}>
        {window.DOD_DATA.characteristics.map(c => (
          <div key={c.abbr} style={{ flex: 1, textAlign: "center", padding: "8px 0", borderRight: "1px solid var(--ink-800)" }}>
            <div style={{ font: "600 9px/1 var(--font-mono)", letterSpacing: "0.16em", color: "var(--text-muted)", textTransform: "uppercase" }}>{c.abbr}</div>
            <div style={{ font: "900 20px/1.1 var(--font-display)", color: pc.stats[c.abbr] >= 16 ? "var(--rust-300)" : "var(--bone-100)" }}>{pc.stats[c.abbr]}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ font: "400 11px/1.3 var(--font-mono)", color: "var(--text-faint)", letterSpacing: "0.04em" }}>{pc.lineage}</span>
        <Button variant={hover ? "primary" : "secondary"} size="sm" chamfer iconRight={<span style={{fontSize:"12px"}}>→</span>}>Deploy</Button>
      </div>
    </div>
  );
}

function RosterScreen({ onSelect }) {
  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 28px 60px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <img src="../../assets/mark-rust.png" alt="" style={{ width: "56px", opacity: 0.95 }} />
          <div>
            <div className="dod-stamp" style={{ color: "var(--rust-400)" }}>Field Document · Roster</div>
            <h1 style={{ font: "900 40px/0.9 var(--font-display)", textTransform: "uppercase", color: "var(--bone-50)", marginTop: "4px" }}>Active Gunslingers</h1>
          </div>
        </div>
        <span style={{ font: "400 11px/1.5 var(--font-mono)", color: "var(--text-muted)", maxWidth: "260px", textAlign: "right" }}>
          Select a pre-built operative. Each demonstrates a distinct role, lineage, and survival pattern.
        </span>
      </div>

      <Divider label="Six Operatives · One Posse" tone="accent" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: "16px", marginTop: "20px" }}>
        {window.DOD_DATA.pregens.map(pc => (
          <RosterCard key={pc.id} pc={pc} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { RosterScreen });
