/* SheetScreen — the interactive Gunslinger character sheet. */
const { Panel: SPanel, Tag: STag, Button: SButton, Divider: SDivider,
        StatBlock, DicePool, PressureTrack, HeatGauge, Stamp } = window.DeadOrbitDecayDesignSystem_56f3ff;

const SKILL_CHAR = {
  Academics:"INT", Medicine:"INT", Tactics:"INT", Investigation:"INT", Tracking:"INT", Deduction:"INT",
  Insight:"WIL", Faith:"WIL", Resist:"WIL", Inspire:"WIL", Discipline:"WIL", Esoteric:"WIL",
  Melee:"STR", Athletics:"STR", Survival:"STR", Endurance:"STR", Intimidation:"STR", "Wrangle/Ride":"STR",
  Firearms:"AGI", Evasion:"AGI", Stealth:"AGI", Drive:"AGI", Reflex:"AGI", Acrobatics:"AGI",
  Charm:"CHA", Deception:"CHA", Persuasion:"CHA", Leadership:"CHA", Streetwise:"CHA", Performance:"CHA",
  Repair:"TEC", Engineering:"TEC", Computers:"TEC", Scavenge:"TEC", Infiltration:"TEC", Modding:"TEC",
};
const COND_CYCLE = ["Functional", "Worn", "Damaged", "Broken"];
const COND_VARIANT = { Functional:"ok", Worn:"warn", Damaged:"danger", Broken:"dead", Falsified:"rust" };

function rollDice(n) {
  return Array.from({ length: Math.max(1, n) }, () => 1 + Math.floor(Math.random() * 6));
}

function SectionLabel({ children }) {
  return <div className="dod-label" style={{ marginBottom: "10px" }}>{children}</div>;
}

function SkillRow({ skill, charAbbr, dice, onRoll, proficient }) {
  const [hover, setHover] = React.useState(false);
  return (
    <button
      onClick={() => onRoll(skill, dice)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        width: "100%", textAlign: "left", cursor: "pointer",
        background: hover ? "var(--ink-800)" : "transparent",
        border: "none", borderBottom: "1px solid var(--ink-800)",
        padding: "7px 8px", gap: "8px",
      }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{ width: "5px", height: "5px", background: proficient ? "var(--rust-500)" : "var(--ink-500)" }} />
        <span style={{ font: `${proficient ? 600 : 400} 13px/1 var(--font-body)`, color: proficient ? "var(--bone-100)" : "var(--bone-400)" }}>{skill}</span>
      </span>
      <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ font: "400 9px/1 var(--font-mono)", color: "var(--text-faint)", letterSpacing: "0.1em" }}>{charAbbr}</span>
        <span style={{ font: "500 12px/1 var(--font-mono)", color: hover ? "var(--signal-amber)" : "var(--bone-300)", minWidth: "34px", textAlign: "right" }}>{dice}d6</span>
      </span>
    </button>
  );
}

function DiceRoller({ roll, onReroll }) {
  return (
    <div style={{ background: "var(--ink-void)", border: "1px solid var(--ink-700)", borderTop: "2px solid var(--signal-amber-dim)", padding: "14px" }} className="dod-scanlines">
      <div style={{ position: "relative", zIndex: 2 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <span className="dod-label" style={{ color: "var(--signal-amber)" }}>Resolution</span>
          <span style={{ font: "400 9px/1 var(--font-mono)", color: "var(--text-faint)", letterSpacing: "0.12em" }}>CONSENSUS//ROLL</span>
        </div>
        {roll ? (
          <div>
            <div style={{ font: "700 14px/1.1 var(--font-display)", textTransform: "uppercase", color: "var(--bone-50)", letterSpacing: "0.04em", marginBottom: "10px" }}>{roll.label}</div>
            <DicePool values={roll.values} size={34} />
            <div style={{ marginTop: "12px", font: "400 11px/1.5 var(--font-mono)", color: "var(--text-muted)" }}>{outcomeText(roll.total)}</div>
            <SButton variant="engine" size="sm" style={{ marginTop: "12px", width: "100%" }} onClick={onReroll}>Re-roll (+2 Heat)</SButton>
          </div>
        ) : (
          <div style={{ font: "400 12px/1.6 var(--font-body)", color: "var(--text-faint)", padding: "16px 0", textAlign: "center" }}>
            Click any characteristic or skill to build a pool and resolve an action.
          </div>
        )}
      </div>
    </div>
  );
}

function outcomeText(total) {
  if (total >= 6) return "▲ CRITICAL SUCCESS — intent exceeded. Lasting advantage.";
  if (total >= 3) return "▲ SUCCESS — intent achieved cleanly.";
  if (total >= 1) return "△ SUCCESS — intent achieved.";
  if (total === 0) return "◇ PARTIAL — achieved at a cost. Heat advances.";
  return "▽ Build opposition pool to compute net successes.";
}

function SheetScreen({ pc, onBack }) {
  const [roll, setRoll] = React.useState(null);
  const [heat, setHeat] = React.useState(8);
  const [grit, setGrit] = React.useState(pc.grit);
  const [gear, setGear] = React.useState(pc.gear);

  React.useEffect(() => { setRoll(null); setHeat(8); setGrit(pc.grit); setGear(pc.gear); }, [pc.id]);

  const handleRoll = (label, dice) => {
    const values = rollDice(dice);
    const total = values.reduce((s, v) => s + (v >= 6 ? 2 : v >= 4 ? 1 : 0), 0);
    setRoll({ label, dice, values, total });
  };

  const cycleGear = (i) => setGear(g => g.map((item, idx) => {
    if (idx !== i || item.cond === "Falsified") return item;
    const next = COND_CYCLE[(COND_CYCLE.indexOf(item.cond) + 1) % COND_CYCLE.length];
    return { ...item, cond: next };
  }));

  const allSkills = [...pc.proficient.map(s => ({ s, p: true })), ...pc.additional.map(s => ({ s, p: false }))];

  return (
    <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "22px 24px 60px" }}>
      {/* Header bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", marginBottom: "18px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <SButton variant="ghost" size="sm" onClick={onBack} iconLeft={<span>←</span>}>Roster</SButton>
          <div style={{ width: "1px", height: "34px", background: "var(--ink-600)" }} />
          <div>
            <h1 style={{ font: "900 34px/0.9 var(--font-display)", textTransform: "uppercase", color: "var(--bone-50)", whiteSpace: "nowrap" }}>{pc.name}</h1>
            <div style={{ display: "flex", gap: "8px", marginTop: "7px" }}>
              <STag role={pc.role} size="sm">{pc.role}</STag>
              <STag variant="neutral" size="sm">{pc.lineage}</STag>
            </div>
          </div>
        </div>
        <img src="../../assets/mark-bone.png" alt="" style={{ width: "46px", opacity: 0.5 }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: "20px", alignItems: "start" }}>
        {/* MAIN COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <SectionLabel>Characteristics</SectionLabel>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {window.DOD_DATA.characteristics.map(c => {
                const dice = Math.floor(pc.stats[c.abbr] / 6);
                return (
                  <div key={c.abbr} onClick={() => handleRoll(`${c.name} Check`, dice)} style={{ cursor: "pointer" }}>
                    <StatBlock abbr={c.abbr} value={pc.stats[c.abbr]} active={pc.stats[c.abbr] >= 16} />
                  </div>
                );
              })}
            </div>
          </div>

          <SPanel title="Skills" label="Click to roll" tone="dark">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 18px" }}>
              {allSkills.map(({ s, p }) => {
                const charAbbr = SKILL_CHAR[s] || "—";
                const charDice = Math.floor(pc.stats[charAbbr] / 6);
                const dice = charDice + 1; /* proficient & trained additional start at 6 = 1d6 */
                return <SkillRow key={s} skill={s} charAbbr={charAbbr} dice={dice} proficient={p} onRoll={(lbl, d) => handleRoll(`${s} (${charAbbr})`, d)} />;
              })}
            </div>
          </SPanel>

          <SPanel title="Gear Manifest" label="Click to degrade" tone="dark">
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {gear.map((item, i) => (
                <div key={i} onClick={() => cycleGear(i)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 4px", borderBottom: "1px solid var(--ink-800)", cursor: item.cond === "Falsified" ? "default" : "pointer" }}>
                  <span style={{ font: "400 13px/1.2 var(--font-body)", color: "var(--bone-100)" }}>{item.name}</span>
                  <STag variant={COND_VARIANT[item.cond]} size="sm" dot>{item.cond}</STag>
                </div>
              ))}
            </div>
          </SPanel>

          <SPanel title="Perks" tone="dark">
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {["primary", "secondary"].map(k => (
                <div key={k}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "5px" }}>
                    <STag variant={k === "primary" ? "rust" : "neutral"} size="sm">{k}</STag>
                    <span style={{ font: "700 15px/1 var(--font-display)", textTransform: "uppercase", color: "var(--bone-50)", letterSpacing: "0.03em" }}>{pc.perks[k].name}</span>
                  </div>
                  <p style={{ margin: 0, font: "400 12.5px/1.5 var(--font-body)", color: "var(--bone-400)" }}>{pc.perks[k].text}</p>
                </div>
              ))}
            </div>
          </SPanel>
        </div>

        {/* RIGHT RAIL */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", position: "sticky", top: "16px" }}>
          <DiceRoller roll={roll} onReroll={() => { setHeat(h => Math.min(24, h + 2)); if (roll) handleRoll(roll.label, roll.dice); }} />

          <SPanel tone="sunken" bodyStyle={{ padding: "16px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span className="dod-label">Grit</span>
                  <span style={{ display: "flex", gap: "4px" }}>
                    <MicroBtn onClick={() => setGrit(g => Math.max(0, g - 1))}>−</MicroBtn>
                    <MicroBtn onClick={() => setGrit(g => Math.min(pc.grit, g + 1))}>+</MicroBtn>
                  </span>
                </div>
                <PressureTrack filled={grit} total={pc.grit} variant="grit" />
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <span className="dod-label">Region</span>
                  <span style={{ display: "flex", gap: "4px" }}>
                    <MicroBtn onClick={() => setHeat(h => Math.max(0, h - 1))}>−</MicroBtn>
                    <MicroBtn onClick={() => setHeat(h => Math.min(24, h + 1))}>+</MicroBtn>
                  </span>
                </div>
                <HeatGauge region="Kestrel Oasis" value={heat} />
              </div>

              <SDivider label="Pressure" />
              <PressureTrack label="Water Stability" filled={5} total={8} variant="pressure" />
              <PressureTrack label={`Bubbles · ${pc.role}`} filled={3} total={10} variant="bubble" />
            </div>
          </SPanel>

          <div style={{ display: "flex", justifyContent: "center", paddingTop: "4px" }}>
            <Stamp color="rust" size="sm" angle={-3}>The Dry · Active</Stamp>
          </div>
        </div>
      </div>
    </div>
  );
}

function MicroBtn({ children, onClick }) {
  return (
    <button onClick={onClick} style={{
      width: "22px", height: "22px", display: "grid", placeItems: "center",
      background: "var(--ink-800)", border: "1px solid var(--ink-600)", color: "var(--bone-200)",
      font: "600 14px/1 var(--font-mono)", cursor: "pointer", borderRadius: "var(--radius-sm)",
    }}>{children}</button>
  );
}

Object.assign(window, { SheetScreen });
