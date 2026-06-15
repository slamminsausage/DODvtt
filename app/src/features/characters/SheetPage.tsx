import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Panel, Button, Tag, Divider, Stamp, StatBlock, DicePool, HeatGauge, PressureTrack } from "@/ui";
import { CHARACTERISTICS, diceFor } from "@/game/characteristics";
import { rollPool, scoreSuccesses } from "@/game/dice";
import { hitsCapacity } from "@/game/pointbuy";
import { SKILL_CHAR } from "@/content/data";
import { useCharacter, useSaveCharacter } from "@/lib/characters/hooks";
import type { Character } from "@/lib/characters/schema";
import type { GearCondition } from "@/content/schema/world";

const COND_CYCLE: GearCondition[] = ["Functional", "Worn", "Damaged", "Broken"];
const COND_VARIANT: Record<GearCondition, "ok" | "warn" | "danger" | "dead" | "rust"> = {
  Functional: "ok", Worn: "warn", Damaged: "danger", Broken: "dead", Falsified: "rust",
};

interface Roll { label: string; dice: number; values: number[]; sux: number }

function outcomeText(sux: number): string {
  if (sux >= 6) return "▲ CRITICAL — intent exceeded. Lasting advantage.";
  if (sux >= 3) return "▲ STRONG SUCCESS — intent achieved cleanly.";
  if (sux >= 1) return "△ SUCCESS — intent achieved. Weigh against opposition.";
  return "◇ NO SUCCESSES — achieved only at a cost, if at all. Heat advances.";
}

/** The interactive Gunslinger sheet. Edits to Grit and gear persist to the store. */
export function SheetPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: pc, isLoading } = useCharacter(id);
  const save = useSaveCharacter();

  const [roll, setRoll] = React.useState<Roll | null>(null);
  const [heat, setHeat] = React.useState(8);

  if (isLoading) return <span className="dod-label">Loading sheet…</span>;
  if (!pc) {
    return (
      <div>
        <p style={{ fontFamily: "var(--font-body)", color: "var(--text-body)", marginBottom: "var(--space-4)" }}>That Gunslinger isn't on the roster.</p>
        <Button onClick={() => navigate("/characters")}>Back to Roster</Button>
      </div>
    );
  }

  const doRoll = (label: string, dice: number) => {
    const values = rollPool(Math.max(1, dice));
    setRoll({ label, dice, values, sux: scoreSuccesses(values) });
  };

  const patch = (changes: Partial<Character>) => save.mutate({ ...pc, ...changes });

  const cycleGear = (gearId: string) =>
    patch({
      gear: pc.gear.map((g) => {
        if (g.id !== gearId || g.condition === "Falsified") return g;
        const next = COND_CYCLE[(COND_CYCLE.indexOf(g.condition as GearCondition) + 1) % COND_CYCLE.length];
        return { ...g, condition: next };
      }),
    });

  const gritMax = hitsCapacity(pc.characteristics);
  const allSkills = [
    ...pc.skills.map((s) => ({ s, p: true })),
    ...pc.additionalSkills.map((s) => ({ s, p: false })),
  ];

  return (
    <div style={{ maxWidth: "var(--w-content)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-5)", marginBottom: "var(--space-6)", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-5)" }}>
          <Button variant="ghost" size="sm" onClick={() => navigate("/characters")} iconLeft={<span>←</span>}>Roster</Button>
          <div style={{ width: 1, height: 34, background: "var(--ink-600)" }} />
          <div>
            <h1 style={{ fontSize: "var(--fs-display-m)", lineHeight: 0.9 }}>{pc.name}</h1>
            <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
              {pc.role && <Tag role={pc.role as never} size="sm">{pc.role}</Tag>}
              {pc.lineageId && <Tag variant="neutral" size="sm">{pc.lineageId}</Tag>}
            </div>
          </div>
        </div>
        <Button size="sm" variant="secondary" onClick={() => navigate(`/characters/${pc.id}/edit`)}>Edit</Button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: "var(--space-6)", alignItems: "start" }}>
        {/* MAIN */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
          <div>
            <div className="dod-label" style={{ marginBottom: "var(--space-3)" }}>Characteristics · click to roll</div>
            <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
              {CHARACTERISTICS.map((c) => (
                <div key={c.abbr} onClick={() => doRoll(`${c.name} Check`, diceFor(pc.characteristics[c.abbr]))} style={{ cursor: "pointer" }}>
                  <StatBlock abbr={c.abbr} value={pc.characteristics[c.abbr]} active={pc.characteristics[c.abbr] >= 16} />
                </div>
              ))}
            </div>
          </div>

          <Panel tone="dark" title="Skills" label="Click to roll">
            {allSkills.length === 0 ? (
              <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>No trained skills. Edit to add some.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 var(--space-6)" }}>
                {allSkills.map(({ s, p }) => {
                  const abbr = SKILL_CHAR[s] ?? "STR";
                  const dice = diceFor(pc.characteristics[abbr]) + 1;
                  return <SkillRow key={s} skill={s} abbr={abbr} dice={dice} proficient={p} onRoll={() => doRoll(`${s} (${abbr})`, dice)} />;
                })}
              </div>
            )}
          </Panel>

          <Panel tone="dark" title="Gear Manifest" label="Click to degrade">
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {pc.gear.map((g) => (
                <div key={g.id} onClick={() => cycleGear(g.id)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 4px", borderBottom: "1px solid var(--ink-800)", cursor: g.condition === "Falsified" ? "default" : "pointer" }}>
                  <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-100)" }}>{g.name}</span>
                  <Tag variant={COND_VARIANT[g.condition as GearCondition]} size="sm" dot>{g.condition}</Tag>
                </div>
              ))}
            </div>
          </Panel>

          {pc.perks.length > 0 && (
            <Panel tone="dark" title="Perks">
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                {pc.perks.map((perk) => (
                  <div key={perk.name}>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", marginBottom: "var(--space-1)" }}>
                      <Tag variant={perk.label === "primary" ? "rust" : "neutral"} size="sm">{perk.label}</Tag>
                      <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", fontSize: "var(--fs-title)", color: "var(--bone-50)" }}>{perk.name}</span>
                    </div>
                    <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-400)" }}>{perk.text}</p>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>

        {/* RIGHT RAIL */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)", position: "sticky", top: "var(--space-5)" }}>
          <div className="dod-scanlines" style={{ background: "var(--ink-void)", border: "1px solid var(--ink-700)", borderTop: "2px solid var(--signal-amber-dim)", padding: "var(--space-5)" }}>
            <div style={{ position: "relative", zIndex: 2 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-4)" }}>
                <span className="dod-label" style={{ color: "var(--signal-amber)" }}>Resolution</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", letterSpacing: "0.12em" }}>CONSENSUS//ROLL</span>
              </div>
              {roll ? (
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", fontSize: "var(--fs-title)", color: "var(--bone-50)", marginBottom: "var(--space-3)" }}>{roll.label}</div>
                  <DicePool values={roll.values} size={32} />
                  <div style={{ marginTop: "var(--space-3)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color: "var(--text-muted)", lineHeight: "var(--lh-body)" }}>{outcomeText(roll.sux)}</div>
                  <Button variant="engine" size="sm" style={{ marginTop: "var(--space-3)", width: "100%" }} onClick={() => { setHeat((h) => Math.min(24, h + 2)); doRoll(roll.label, roll.dice); }}>Re-roll (+2 Heat)</Button>
                </div>
              ) : (
                <div style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)", padding: "var(--space-5) 0", textAlign: "center" }}>
                  Click any Characteristic or skill to build a pool and resolve an action.
                </div>
              )}
            </div>
          </div>

          <Panel tone="sunken">
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-3)" }}>
                  <span className="dod-label">Grit</span>
                  <span style={{ display: "flex", gap: "var(--space-2)" }}>
                    <Micro onClick={() => patch({ grit: Math.max(0, pc.grit - 1) })}>−</Micro>
                    <Micro onClick={() => patch({ grit: Math.min(gritMax, pc.grit + 1) })}>+</Micro>
                  </span>
                </div>
                <PressureTrack filled={pc.grit} total={Math.max(gritMax, pc.grit)} variant="grit" />
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-3)" }}>
                  <span className="dod-label">Scene Heat · scratch</span>
                  <span style={{ display: "flex", gap: "var(--space-2)" }}>
                    <Micro onClick={() => setHeat((h) => Math.max(0, h - 1))}>−</Micro>
                    <Micro onClick={() => setHeat((h) => Math.min(24, h + 1))}>+</Micro>
                  </span>
                </div>
                <HeatGauge value={heat} region="Current Region" />
              </div>

              <Divider label="Pressure" />
              <PressureTrack label="Water Stability" filled={5} total={8} variant="pressure" />
              <PressureTrack label={`Bubbles · ${pc.role ?? "Role"}`} filled={3} total={10} variant="bubble" />
            </div>
          </Panel>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <Stamp color="rust" size="sm" angle={-3}>The Dry · Active</Stamp>
          </div>
        </div>
      </div>
    </div>
  );
}

function SkillRow({ skill, abbr, dice, proficient, onRoll }: { skill: string; abbr: string; dice: number; proficient: boolean; onRoll: () => void }) {
  const [hover, setHover] = React.useState(false);
  return (
    <button
      onClick={onRoll}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", textAlign: "left", cursor: "pointer", background: hover ? "var(--ink-800)" : "transparent", border: "none", borderBottom: "1px solid var(--ink-800)", padding: "7px 8px", gap: "8px" }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{ width: 5, height: 5, background: proficient ? "var(--rust-500)" : "var(--ink-500)" }} />
        <span style={{ fontFamily: "var(--font-body)", fontWeight: proficient ? 600 : 400, fontSize: "var(--fs-body-s)", color: proficient ? "var(--bone-100)" : "var(--bone-400)" }}>{skill}</span>
      </span>
      <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", letterSpacing: "0.1em" }}>{abbr}</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-caption)", color: hover ? "var(--signal-amber)" : "var(--bone-300)", minWidth: 34, textAlign: "right" }}>{dice}d6</span>
      </span>
    </button>
  );
}

function Micro({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ width: 22, height: 22, display: "grid", placeItems: "center", background: "var(--ink-800)", border: "1px solid var(--ink-600)", color: "var(--bone-200)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body)", cursor: "pointer", borderRadius: "var(--radius-sm)" }}>{children}</button>
  );
}
