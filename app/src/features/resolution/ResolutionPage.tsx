import React from "react";
import { Panel, Button, Tag, Divider, Stamp, DicePool } from "@/ui";
import { CHARACTERISTICS, diceFor, type CharAbbr } from "@/game/characteristics";
import { rollPool, scoreSuccesses, outcomeBand, type Outcome } from "@/game/dice";
import { useCharacters } from "@/lib/characters/hooks";
import { useRegionStore, locationHeat } from "@/lib/stores/regionStore";
import { LOCATIONS_BY_ID } from "@/content/data/regions";
import { useRollLog } from "@/lib/stores/rollLog";

/**
 * The Golden Loop — the shared resolution engine.
 * Declare Intent → Build Pools → Roll & Count → Resolve Outcome → Move Systems
 * → World Responds. Rolls write the log and can push Heat onto the GM map.
 */
export function ResolutionPage() {
  const { data: characters = [] } = useCharacters();
  const region = useRegionStore();
  const log = useRollLog();

  const [intent, setIntent] = React.useState("");
  const [charId, setCharId] = React.useState("");
  const [abbr, setAbbr] = React.useState<CharAbbr>("AGI");
  const [trained, setTrained] = React.useState(true);
  const [mods, setMods] = React.useState(0);
  const [difficulty, setDifficulty] = React.useState(2);
  const [result, setResult] = React.useState<{ values: number[]; sux: number; outcome: Outcome } | null>(null);

  const pc = characters.find((c) => c.id === charId);
  const charValue = pc ? pc.characteristics[abbr] : 12;
  const charDice = diceFor(charValue);
  const pool = Math.max(1, charDice + (trained ? 1 : 0) + mods);

  function roll() {
    const values = rollPool(pool);
    const sux = scoreSuccesses(values);
    const net = sux - difficulty;
    const outcome = outcomeBand(net);
    setResult({ values, sux, outcome });
    log.add({ intent: intent.trim() || `${abbr} action`, pool, values, successes: sux, difficulty, net, band: outcome.band, bandLabel: outcome.label });
  }

  const selectedLoc = region.selected ? LOCATIONS_BY_ID[region.selected] : null;

  return (
    <div style={{ maxWidth: "var(--w-content)" }}>
      <Stamp color="rust" size="sm">Resolution</Stamp>
      <h1 style={{ fontSize: "var(--fs-display-m)", margin: "var(--space-3) 0 var(--space-6)" }}>The Golden Loop</h1>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "var(--space-6)", alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
          {/* 1 — Declare Intent */}
          <Panel tone="dark" title="Declare Intent" label="Step 1">
            <textarea
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              placeholder="State what you want true when the dust settles — concrete, testable, outcome-framed."
              rows={2}
              style={{ width: "100%", background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "var(--space-3) var(--space-4)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body)", resize: "vertical" }}
            />
          </Panel>

          {/* 2 — Build Pools */}
          <Panel tone="dark" title="Build Pools" label="Step 2">
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <Row label="Gunslinger">
                <select value={charId} onChange={(e) => setCharId(e.target.value)} style={selectStyle}>
                  <option value="">— none (baseline 12) —</option>
                  {characters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Row>
              <Row label="Characteristic">
                <select value={abbr} onChange={(e) => setAbbr(e.target.value as CharAbbr)} style={selectStyle}>
                  {CHARACTERISTICS.map((c) => <option key={c.abbr} value={c.abbr}>{c.abbr} · {c.name} ({pc ? pc.characteristics[c.abbr] : 12} = {diceFor(pc ? pc.characteristics[c.abbr] : 12)}d6)</option>)}
                </select>
              </Row>
              <label style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-body)" }}>
                <input type="checkbox" checked={trained} onChange={(e) => setTrained(e.target.checked)} />
                Trained skill (+1d6)
              </label>
              <Row label="Modifier dice">
                <Stepperish value={mods} onChange={setMods} min={-5} max={6} />
              </Row>
              <Divider />
              <Row label="Opposition (difficulty)">
                <Stepperish value={difficulty} onChange={setDifficulty} min={0} max={12} />
              </Row>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color: "var(--text-muted)" }}>POOL</span>
                <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-display-s)", color: "var(--signal-amber)" }}>{pool}d6</span>
              </div>
              <Button size="lg" onClick={roll}>Roll {pool}d6</Button>
            </div>
          </Panel>

          {/* 3/4 — Roll, Resolve */}
          {result && (
            <Panel tone="sunken" title="Roll & Resolve" label="Steps 3–4" ticks>
              <DicePool values={result.values} size={34} />
              <div style={{ display: "flex", gap: "var(--space-6)", marginTop: "var(--space-5)", flexWrap: "wrap", alignItems: "baseline" }}>
                <Metric label="Successes" value={`${result.sux}`} />
                <Metric label="Difficulty" value={`${difficulty}`} />
                <Metric label="Net" value={result.outcome.net >= 0 ? `+${result.outcome.net}` : `${result.outcome.net}`} />
              </div>
              <div style={{ marginTop: "var(--space-5)" }}>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-display-s)", color: result.outcome.net >= 0 ? "var(--status-ok)" : "var(--heat-400)" }}>
                  {result.outcome.label}
                </div>
                <p style={{ fontFamily: "var(--font-body)", fontStyle: "italic", color: "var(--bone-300)", marginTop: "var(--space-2)" }}>
                  {worldResponse(result.outcome)}
                </p>
              </div>

              <Divider label="Move Systems — Step 5" tone="accent" />
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                {result.outcome.raisesHeat && <Tag variant="danger" dot size="sm">This result draws the Engine's attention</Tag>}
                {selectedLoc ? (
                  <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center", flexWrap: "wrap" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)", letterSpacing: "var(--ls-label)", textTransform: "uppercase" }}>
                      {selectedLoc.name} · Heat {locationHeat(region.heat, selectedLoc.id)}
                    </span>
                    <Button size="sm" variant="danger" onClick={() => region.bumpHeat(selectedLoc.id, 1)}>+1 Heat</Button>
                    <Button size="sm" variant="danger" onClick={() => region.bumpHeat(selectedLoc.id, 2)}>+2 Heat</Button>
                  </div>
                ) : (
                  <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>
                    Select a location on the GM map to push Heat there.
                  </span>
                )}
              </div>
            </Panel>
          )}
        </div>

        {/* Roll log */}
        <div style={{ position: "sticky", top: "var(--space-7)" }}>
          <Panel tone="dark" title="Roll Log" label={`${log.entries.length}`}>
            {log.entries.length === 0 ? (
              <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>No rolls yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", maxHeight: 520, overflowY: "auto" }}>
                {log.entries.map((e) => (
                  <div key={e.id} style={{ borderBottom: "1px solid var(--ink-800)", paddingBottom: "var(--space-3)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-3)" }}>
                      <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-100)" }}>{e.intent}</span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: e.net >= 0 ? "var(--status-ok)" : "var(--heat-400)", whiteSpace: "nowrap" }}>{e.net >= 0 ? `+${e.net}` : e.net}</span>
                    </div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", marginTop: 2 }}>
                      {e.pool}d6 → {e.successes} SUX vs {e.difficulty} · {e.bandLabel}
                    </div>
                  </div>
                ))}
                <Button size="sm" variant="ghost" onClick={log.clear}>Clear Log</Button>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

function worldResponse(o: Outcome): string {
  switch (o.band) {
    case "critical": return "Intent exceeded — and logged. Loud success is still success the Engine remembers.";
    case "success": return "Intent achieved cleanly. Quiet enough to pass.";
    case "cost": return "Achieved, but the system took notice. Something was spent or owed.";
    case "failure": return "The situation worsens — escalation, loss, or both.";
    case "catastrophic": return "Failure compounds. The problem is now larger than when you started.";
  }
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      <span className="dod-label">{label}</span>
      {children}
    </label>
  );
}

function Stepperish({ value, onChange, min, max }: { value: number; onChange: (v: number) => void; min: number; max: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
      <Button size="sm" variant="secondary" onClick={() => onChange(Math.max(min, value - 1))}>−</Button>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-title)", color: "var(--bone-50)", minWidth: 32, textAlign: "center" }}>{value > 0 ? `+${value}` : value}</span>
      <Button size="sm" variant="secondary" onClick={() => onChange(Math.min(max, value + 1))}>+</Button>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: 2 }}>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", textTransform: "uppercase", color: "var(--text-muted)" }}>{label}</span>
      <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-title)", color: "var(--bone-50)" }}>{value}</span>
    </span>
  );
}

const selectStyle: React.CSSProperties = {
  background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)",
  padding: "var(--space-3) var(--space-4)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)",
};
