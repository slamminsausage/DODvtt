import React from "react";
import { useNavigate } from "react-router-dom";
import { Panel, Button, Stamp, Divider, DicePool, BrandMark } from "@/ui";
import { rollPool, scoreSuccesses, outcomeBand } from "@/game";

/**
 * Home / Quickstart, the teaching front door. Frames the premise, walks the
 * Golden Loop, and lets a new player throw a live pool before reading a word
 * of rules. Links into the Codex for depth.
 */
export function HomePage() {
  const navigate = useNavigate();
  const [pool, setPool] = React.useState<number[] | null>(null);

  const roll = () => setPool(rollPool(5));
  const sux = pool ? scoreSuccesses(pool) : 0;
  // Treat a sample difficulty of 2 for the teaching demo.
  const outcome = pool ? outcomeBand(sux - 2) : null;

  return (
    <div style={{ maxWidth: "var(--w-content)" }}>
      <header style={{ marginBottom: "var(--space-9)", display: "grid", gridTemplateColumns: "1fr auto", gap: "var(--space-6)", alignItems: "start" }}>
        <div>
          <Stamp color="rust" size="sm">Field Document, V2</Stamp>
          <h1 style={{ fontSize: "var(--fs-display-l)", margin: "var(--space-4) 0 var(--space-2)" }}>
            Dead Orbit Decay
          </h1>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-title)", color: "var(--bone-300)", maxWidth: "var(--w-prose)" }}>
          The universe is not collapsing. It is calibrated, and it has already
          decided how much of you it can afford to keep alive. You play
          Gunslingers: people who move faster than process. Last long enough to
          matter on the terms you chose.
        </p>
          <div style={{ display: "flex", gap: "var(--space-4)", marginTop: "var(--space-6)", flexWrap: "wrap" }}>
            <Button size="lg" onClick={() => navigate("/codex/premise")}>Learn More About DoD</Button>
            <Button size="lg" variant="secondary" onClick={() => navigate("/characters")}>Build a Gunslinger</Button>
            <Button size="lg" variant="secondary" onClick={() => navigate("/map")}>GM the Dry</Button>
          </div>
        </div>
        <BrandMark size={170} opacity={0.42} style={{ marginTop: "var(--space-2)", filter: "drop-shadow(0 0 24px rgba(200, 93, 48, 0.2))" }} />
      </header>

      <Divider label="The Golden Loop" tone="accent" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "var(--space-5)", marginBottom: "var(--space-9)" }}>
        {LOOP_STEPS.map((s, i) => (
          <Panel key={s.title} tone="dark" label={`Step ${i + 1}`} title={s.title}>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-body)", lineHeight: "var(--lh-body)" }}>
              {s.body}
            </p>
          </Panel>
        ))}
      </div>

      <Divider label="Throw a Pool" tone="accent" />

      <Panel tone="sunken" title="Roll &amp; Count Successes" label="Live demo" ticks>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body)", color: "var(--text-body)", marginBottom: "var(--space-5)" }}>
          A pool of <strong>5d6</strong> against a sample difficulty of 2. Faces
          of 4–5 score one success; a 6 scores two. The net of successes minus
          difficulty sets the outcome band.
        </p>
        <div style={{ display: "flex", gap: "var(--space-7)", alignItems: "center", flexWrap: "wrap" }}>
          <Button onClick={roll}>{pool ? "Roll Again" : "Roll 5d6"}</Button>
          <DicePool values={pool ?? undefined} count={pool ? undefined : 5} />
          {outcome && (
            <div>
              <div className="dod-label">Outcome</div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-display-s)", color: outcome.net >= 0 ? "var(--status-ok)" : "var(--heat-400)" }}>
                {outcome.label}
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)" }}>
                NET {outcome.net >= 0 ? `+${outcome.net}` : outcome.net}
              </div>
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}

const LOOP_STEPS = [
  { title: "Declare Intent", body: "State what you want true when the dust settles, concrete, testable, outcome-framed. No risk, no roll." },
  { title: "Build Pools", body: "Characteristic + Skill + modifiers. Every 6 points is 1d6. The GM builds the world's resistance." },
  { title: "Roll & Count", body: "Faces 4–5 score one success, a 6 scores two. Tally against the opposition." },
  { title: "Resolve Outcome", body: "Net successes set the band: catastrophic, failure, success at a cost, success, or critical." },
  { title: "Move Systems", body: "Heat records visibility. Pressure records instability. Resources are spent or owed." },
  { title: "World Responds", body: "Quiet success passes. Loud success is logged. The system remembers." },
];
