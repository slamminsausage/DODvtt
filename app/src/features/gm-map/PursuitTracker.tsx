import React from "react";
import { Panel, Button, Tag, DicePool } from "@/ui";
import { rollPool, scoreSuccesses } from "@/game/dice";
import { resolvePursuit, PURSUIT_BANDS, PURSUIT_INTENTS, type PursuitIntent, type PursuitResult, BROKEN } from "@/game/pursuit";

/**
 * Pursuit tracker (Chapter 9). Distance rides a band ladder; the acting driver
 * declares an intent and both sides roll their Drive pools. Margin 1-2 shifts
 * one band, 3+ shifts two or lands a stunt; beyond Extreme an escape breaks
 * contact. A GM aid, kept local, roll and the band moves.
 */
export function PursuitTracker() {
  const [band, setBand] = React.useState(2); // start at Medium
  const [actDice, setActDice] = React.useState(3);
  const [oppDice, setOppDice] = React.useState(3);
  const [intent, setIntent] = React.useState<PursuitIntent>("Close the Gap");
  const [result, setResult] = React.useState<(PursuitResult & { actVals: number[]; oppVals: number[] }) | null>(null);

  const resolve = () => {
    const actVals = rollPool(Math.max(1, actDice));
    const oppVals = rollPool(Math.max(0, oppDice));
    const r = resolvePursuit(band, intent, scoreSuccesses(actVals), scoreSuccesses(oppVals));
    setBand(r.band);
    setResult({ ...r, actVals, oppVals });
  };
  const reset = () => { setBand(2); setResult(null); };

  return (
    <div className="dod-responsive-grid" style={{ maxWidth: "var(--w-content)", display: "grid", gridTemplateColumns: "1fr 320px", gap: "var(--space-6)", alignItems: "start" }}>
      <Panel tone="dark" title="Pursuit" label={PURSUIT_BANDS[band]}>
        {/* Band ladder */}
        <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-5)", flexWrap: "wrap" }}>
          {PURSUIT_BANDS.map((name, i) => {
            const here = i === band;
            const broke = i === BROKEN;
            return (
              <button key={name} onClick={() => { setBand(i); setResult(null); }}
                style={{
                  flex: 1, minWidth: 88, cursor: "pointer", padding: "var(--space-3) var(--space-2)",
                  border: `1px solid ${here ? "var(--signal-amber)" : "var(--ink-700)"}`,
                  background: here ? "var(--signal-amber-dim)" : "var(--ink-void)",
                  color: here ? "var(--ink-void)" : broke ? "var(--heat-400)" : "var(--bone-300)",
                  fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "0.04em", textAlign: "center",
                }}>
                <div style={{ fontSize: "var(--fs-body-s)", fontWeight: 700 }}>{i === 0 ? "0" : i === BROKEN ? "—" : i}</div>
                {name}
              </button>
            );
          })}
        </div>

        {/* Intent */}
        <div className="dod-label" style={{ marginBottom: "var(--space-2)" }}>Acting driver's intent</div>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginBottom: "var(--space-5)" }}>
          {PURSUIT_INTENTS.map((it) => (
            <Button key={it} size="sm" variant={intent === it ? "primary" : "secondary"} onClick={() => setIntent(it)}>{it}</Button>
          ))}
        </div>

        {result && (
          <div style={{ borderTop: "1px solid var(--ink-800)", paddingTop: "var(--space-4)" }}>
            <div style={{ display: "flex", gap: "var(--space-6)", flexWrap: "wrap" }}>
              <div>
                <div className="dod-label" style={{ marginBottom: "var(--space-2)" }}>Acting Drive</div>
                <DicePool values={result.actVals} size={26} />
              </div>
              <div>
                <div className="dod-label" style={{ marginBottom: "var(--space-2)" }}>Opposing Drive</div>
                {result.oppVals.length ? <DicePool values={result.oppVals} size={22} /> : <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>none</span>}
              </div>
            </div>
            <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center", marginTop: "var(--space-4)", flexWrap: "wrap" }}>
              <Tag variant={result.net >= 0 ? "ok" : "danger"} size="sm">Net {result.net >= 0 ? `+${result.net}` : result.net}</Tag>
              {result.stunt && <Tag variant="engine" size="sm" dot>Stunt</Tag>}
              {result.broke && <Tag variant="dead" size="sm" dot>Broken Contact</Tag>}
              {result.atClose && <Tag variant="rust" size="sm" dot>Close range</Tag>}
              <span style={{ fontFamily: "var(--font-body)", fontStyle: "italic", color: "var(--bone-300)", fontSize: "var(--fs-body-s)" }}>{result.note}</span>
            </div>
          </div>
        )}
      </Panel>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)", position: "sticky", top: "var(--space-5)" }}>
        <Panel tone="sunken" title="Drive Pools" label="Dice">
          <Stepper label="Acting driver" value={actDice} onChange={setActDice} />
          <Stepper label="Opposing driver" value={oppDice} onChange={setOppDice} />
          <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-4)", flexWrap: "wrap" }}>
            <Button onClick={resolve}>Resolve · {intent}</Button>
            <Button variant="ghost" onClick={reset}>Reset</Button>
          </div>
          <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", marginTop: "var(--space-4)" }}>
            Build each Drive pool from AGI/Handling + Drive skill + circumstance. Margin 1-2 shifts one band; 3+ shifts two or lands a stunt. At Close: ram, sideswipe, or board. Beyond Extreme, an escape breaks contact.
          </p>
        </Panel>
      </div>
    </div>
  );
}

function Stepper({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-3)", marginBottom: "var(--space-3)" }}>
      <span className="dod-label">{label}</span>
      <span style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
        <Button size="sm" variant="secondary" aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(0, value - 1))}>−</Button>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-title)", color: "var(--bone-50)", minWidth: 40, textAlign: "center" }}>{value}d6</span>
        <Button size="sm" variant="secondary" aria-label={`Increase ${label}`} onClick={() => onChange(Math.min(12, value + 1))}>+</Button>
      </span>
    </label>
  );
}
