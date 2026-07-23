import React from "react";
import { Panel, Button, Tag, Divider } from "@/ui";
import { ROUTE_TYPES, ROUTE_BY_TYPE, spansToLegs, rollRouteRisk, rollChallenge, type RouteType, type Challenge } from "@/game/travel";

interface LegEntry { n: number; roll: number; challenge: Challenge | null }

/**
 * Travelling the Dry (Chapter 10). Set a route and its spans to get legs, then
 * run each leg: Route Risk decides whether the road produces a challenge, and
 * the D66 generator names it. Each leg spends a vehicle Range and a mount
 * supply. A GM aid, kept local.
 */
export function TravelTracker() {
  const [routeType, setRouteType] = React.useState<RouteType>("Caravan");
  const [spans, setSpans] = React.useState(3);
  const [legsDone, setLegsDone] = React.useState(0);
  const [range, setRange] = React.useState(8);
  const [supply, setSupply] = React.useState(6);
  const [provisions, setProvisions] = React.useState(5);
  const [log, setLog] = React.useState<LegEntry[]>([]);

  const legsTotal = spansToLegs(spans, routeType);
  const route = ROUTE_BY_TYPE[routeType];

  const runLeg = () => {
    const risk = rollRouteRisk(routeType);
    const challenge = risk.challenge ? rollChallenge() : null;
    const n = legsDone + 1;
    setLegsDone(n);
    setRange((r) => Math.max(0, r - 1));
    setSupply((s) => Math.max(0, s - 1));
    setLog((l) => [{ n, roll: risk.roll, challenge }, ...l]);
  };
  const resetJourney = () => { setLegsDone(0); setLog([]); };

  return (
    <div className="dod-responsive-grid" style={{ maxWidth: "var(--w-content)", display: "grid", gridTemplateColumns: "1fr 320px", gap: "var(--space-6)", alignItems: "start" }}>
      <Panel tone="dark" title="Journey" label={`Leg ${legsDone} / ${legsTotal}`}>
        <div style={{ display: "flex", gap: "var(--space-4)", flexWrap: "wrap", alignItems: "flex-end", marginBottom: "var(--space-4)" }}>
          <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            <span className="dod-label">Route type</span>
            <select value={routeType} onChange={(e) => setRouteType(e.target.value as RouteType)} style={selectStyle}>
              {ROUTE_TYPES.map((r) => <option key={r.type} value={r.type}>{r.type}</option>)}
            </select>
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            <span className="dod-label">Standard spans</span>
            <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <Button size="sm" variant="secondary" aria-label="Fewer spans" onClick={() => setSpans((s) => Math.max(1, s - 1))}>−</Button>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-title)", color: "var(--bone-50)", minWidth: 28, textAlign: "center" }}>{spans}</span>
              <Button size="sm" variant="secondary" aria-label="More spans" onClick={() => setSpans((s) => Math.min(40, s + 1))}>+</Button>
            </span>
          </label>
          <div style={{ marginLeft: "auto", textAlign: "right" }}>
            <div className="dod-label">Legs</div>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-display-s)", color: "var(--signal-amber)" }}>{legsTotal}</div>
          </div>
        </div>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", margin: "0 0 var(--space-4)" }}>
          {route.note} Challenge on a 1d6 of {route.riskMax >= 6 ? "any roll (always)" : `1-${route.riskMax}`}.
        </p>

        <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", marginBottom: "var(--space-5)" }}>
          <Button onClick={runLeg} disabled={legsDone >= legsTotal}>Run Leg {legsDone + 1}</Button>
          <Button variant="ghost" onClick={resetJourney}>New Journey</Button>
          {legsDone >= legsTotal && legsTotal > 0 && <Tag variant="ok" size="sm" dot>Arrived</Tag>}
        </div>

        {log.length === 0 ? (
          <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>Run a leg to roll Route Risk and the D66 challenge generator.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {log.map((e) => (
              <div key={e.n} style={{ border: "1px solid var(--ink-700)", borderLeft: `3px solid ${e.challenge ? "var(--heat-500)" : "var(--ink-500)"}`, padding: "var(--space-3) var(--space-4)" }}>
                <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, color: "var(--signal-amber)" }}>Leg {e.n}</span>
                  <Tag variant="neutral" size="sm">Risk d6 = {e.roll}</Tag>
                  {e.challenge ? <Tag variant="warn" size="sm" dot>{e.challenge.family}</Tag> : <Tag variant="ok" size="sm">Clear leg</Tag>}
                </div>
                {e.challenge && (
                  <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-300)", margin: "var(--space-2) 0 0" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)" }}>D66 {e.challenge.roll} · </span>
                    {e.challenge.prompt}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)", position: "sticky", top: "var(--space-5)" }}>
        <Panel tone="sunken" title="Resources" label="Per leg / day">
          <Counter label="Vehicle Range" value={range} onChange={setRange} note="−1 per completed leg" />
          <Counter label="Mount supply" value={supply} onChange={setSupply} note="−1 per mount per leg" />
          <Counter label="Provisions" value={provisions} onChange={setProvisions} note="−1 per traveler per day" />
          <Divider />
          <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", margin: 0 }}>
            Running a leg spends one Range and one mount supply automatically. Spend provisions at each travel day's end; a traveler who ends a day without provisions becomes Fatigued.
          </p>
        </Panel>
      </div>
    </div>
  );
}

function Counter({ label, value, onChange, note }: { label: string; value: number; onChange: (v: number) => void; note: string }) {
  return (
    <div style={{ marginBottom: "var(--space-3)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span className="dod-label">{label}</span>
        <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <Button size="sm" variant="secondary" aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(0, value - 1))}>−</Button>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-title)", color: value === 0 ? "var(--heat-400)" : "var(--bone-50)", minWidth: 28, textAlign: "center" }}>{value}</span>
          <Button size="sm" variant="secondary" aria-label={`Increase ${label}`} onClick={() => onChange(value + 1)}>+</Button>
        </span>
      </div>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>{note}</span>
    </div>
  );
}

const selectStyle: React.CSSProperties = {
  background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)",
  padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)",
};
