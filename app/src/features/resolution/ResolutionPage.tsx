import React from "react";
import { Panel, Button, ConfirmButton, Tag, Divider, Stamp, DicePool } from "@/ui";
import { CHARACTERISTICS, diceFor, woundDicePenalty, type CharAbbr } from "@/game/characteristics";
import { rollPool, scoreSuccesses, outcomeBand, type Outcome } from "@/game/dice";
import { skillDice } from "@/game/progression";
import { rollContribution, tracksAmmo, spendAmmo, weaponFireModes, canFire } from "@/game/gear";
import { rollEffectBonus } from "@/game/effects";
import { SKILLS } from "@/content/data";
import { useCharacters, useSaveCharacter } from "@/lib/characters/hooks";
import { useRegionStore, locationHeat } from "@/lib/stores/regionStore";
import { LOCATIONS_BY_ID } from "@/content/data/regions";
import { useRollLog } from "@/lib/stores/rollLog";
import { useActiveCampaign } from "@/lib/campaigns/hooks";
import { useCampaignSync } from "@/lib/realtime/useCampaignSync";

/** System Complexity Tiers (core rules): the opposition's base dice pool. */
const SYSTEM_TIERS = [
  { name: "Simple", dice: 1 },
  { name: "Managed", dice: 2 },
  { name: "Regulated", dice: 3 },
  { name: "Critical", dice: 4 },
] as const;

/**
 * The Golden Loop, the shared resolution engine.
 * Declare Intent → Build Pools → Roll opposed → Resolve Outcome → Move Systems.
 * Player pool is Characteristic dice + skill dice (disadvantage when untrained);
 * the opposition rolls a System pool. Net Successes drive the outcome band.
 */
export function ResolutionPage() {
  const { data: characters = [] } = useCharacters();
  const saveCharacter = useSaveCharacter();
  const region = useRegionStore();
  const log = useRollLog();
  const { campaignId } = useActiveCampaign();
  const { online, status } = useCampaignSync(campaignId);

  // Attribute a roll to its operator when shared; own / local rolls stay unlabelled.
  const actorLabel = (id?: string) => {
    if (!id) return null;
    const member = online.find((o) => o.userId === id);
    return member?.email?.split("@")[0] ?? "operator";
  };

  const [intent, setIntent] = React.useState("");
  const [charId, setCharId] = React.useState("");
  const [abbr, setAbbr] = React.useState<CharAbbr>("AGI");
  const [skillName, setSkillName] = React.useState("");
  const [gearId, setGearId] = React.useState("");
  const [fireModeName, setFireModeName] = React.useState("Fire");
  const [mods, setMods] = React.useState(0);
  const [tierIdx, setTierIdx] = React.useState(1);
  const [oppMods, setOppMods] = React.useState(0);
  const [result, setResult] = React.useState<{
    values: number[]; otherValues?: number[]; sux: number; oppValues: number[]; oppSux: number; outcome: Outcome; disadv: boolean;
  } | null>(null);

  const pc = characters.find((c) => c.id === charId);
  const charValue = pc ? pc.characteristics[abbr] : 12;
  const charDice = diceFor(charValue);

  const skillPts = pc && skillName ? (pc.skillPoints[skillName] ?? 0) : 0;
  // Untrained: a skill is named but it has fewer than 6 points.
  const untrained = Boolean(skillName) && skillDice(skillPts) === 0;
  const bonusDice = skillName ? skillDice(skillPts) : 0;
  // Wounds bite the pool by the governing Characteristic (physical hit first).
  const woundPenalty = pc ? woundDicePenalty(pc.wounds, abbr) : 0;

  // Equipped gear: weapons and tools that can add dice when actually used.
  const skillNames = React.useMemo(() => SKILLS.map((s) => s.name), []);
  const usableGear = React.useMemo(
    () => (pc?.gear ?? []).filter((g) => (g.category ?? "gear") !== "armor"),
    [pc],
  );
  const selectedGear = usableGear.find((g) => g.id === gearId);
  const gearContribution = selectedGear ? rollContribution(selectedGear, skillName || undefined, skillNames) : null;
  const gearDice = gearContribution?.dice ?? 0;

  // Attack mode (Fire / Burst / Strike) for the selected weapon.
  const fireModes = selectedGear ? weaponFireModes(selectedGear) : [];
  const fireMode = fireModes.find((m) => m.name === fireModeName) ?? fireModes[0];
  const modeDice = fireMode?.bonusDice ?? 0;
  const cannotFire = Boolean(selectedGear && fireMode && !canFire(selectedGear, fireMode));
  const willSpendAmmo = Boolean(selectedGear && fireMode && fireMode.ammoCost > 0 && !cannotFire);

  // Primed item effects for the chosen Characteristic.
  const effect = pc ? rollEffectBonus(pc.activeEffects, abbr) : { bonus: 0, consumeIds: [] };

  const pool = Math.max(1, charDice + bonusDice + gearDice + modeDice + effect.bonus + mods - woundPenalty);
  const oppPool = Math.max(0, SYSTEM_TIERS[tierIdx].dice + oppMods);

  function roll() {
    const values = rollPool(pool);
    let chosen = values;
    let otherValues: number[] | undefined;
    if (untrained) {
      const second = rollPool(pool);
      const a = scoreSuccesses(values), b = scoreSuccesses(second);
      chosen = b < a ? second : values; // disadvantage: keep the worse
      otherValues = chosen === values ? second : values;
    }
    const sux = scoreSuccesses(chosen);
    const oppValues = rollPool(oppPool);
    const oppSux = scoreSuccesses(oppValues);
    const net = sux - oppSux;
    const outcome = outcomeBand(net);
    setResult({ values: chosen, otherValues, sux, oppValues, oppSux, outcome, disadv: untrained });

    // Persist spent rounds and consumed single-use effects to the sheet.
    if (pc && (willSpendAmmo || effect.consumeIds.length)) {
      let gear = pc.gear;
      if (selectedGear && willSpendAmmo && fireMode) {
        gear = pc.gear.map((x) => (x.id === selectedGear.id ? spendAmmo(x, fireMode.ammoCost) : x));
      }
      const activeEffects = effect.consumeIds.length
        ? (pc.activeEffects ?? []).filter((e) => !effect.consumeIds.includes(e.id))
        : pc.activeEffects;
      saveCharacter.mutate({ ...pc, gear, activeEffects });
    }

    const modeNote = selectedGear && fireMode ? ` · ${selectedGear.name} ${fireMode.name}` : "";
    const effNote = effect.bonus > 0 ? ` +${effect.bonus}d6 primed` : "";
    log.add({
      intent: (intent.trim() || `${skillName || abbr} action`) + modeNote + effNote,
      pool, values: chosen, successes: sux, difficulty: oppSux, net, band: outcome.band, bandLabel: outcome.label,
    });
  }

  const selectedLoc = region.selected ? LOCATIONS_BY_ID[region.selected] : null;

  return (
    <div
      style={{ maxWidth: "var(--w-content)" }}
      onKeyDown={(e) => {
        // Enter rolls from anywhere but the intent textarea (where it means newline).
        if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
          e.preventDefault();
          roll();
        }
      }}
    >
      <Stamp color="rust" size="sm">Resolution</Stamp>
      <h1 style={{ fontSize: "var(--fs-display-m)", margin: "var(--space-3) 0 var(--space-6)" }}>The Golden Loop</h1>

      <div className="dod-responsive-grid" style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "var(--space-6)", alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
          {/* 1, Declare Intent */}
          <Panel tone="dark" title="Declare Intent" label="Step 1">
            <textarea
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              placeholder="State what you want true when the dust settles, concrete, testable, outcome-framed."
              rows={2}
              style={{ width: "100%", background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "var(--space-3) var(--space-4)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body)", resize: "vertical" }}
            />
          </Panel>

          {/* 2, Build Pools */}
          <Panel tone="dark" title="Build Pools" label="Step 2">
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <Row label="Gunslinger">
                <select value={charId} onChange={(e) => { setCharId(e.target.value); setGearId(""); }} style={selectStyle}>
                  <option value="">none (baseline 12)</option>
                  {characters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Row>
              <Row label="Characteristic">
                <select value={abbr} onChange={(e) => setAbbr(e.target.value as CharAbbr)} style={selectStyle}>
                  {CHARACTERISTICS.map((c) => <option key={c.abbr} value={c.abbr}>{c.abbr} · {c.name} ({pc ? pc.characteristics[c.abbr] : 12} = {diceFor(pc ? pc.characteristics[c.abbr] : 12)}d6)</option>)}
                </select>
              </Row>
              <Row label="Skill">
                <select value={skillName} onChange={(e) => { const v = e.target.value; setSkillName(v); const s = SKILLS.find((x) => x.name === v); if (s) setAbbr(s.characteristic); }} style={selectStyle}>
                  <option value="">raw Characteristic check</option>
                  {SKILLS.map((s) => {
                    const p = pc ? (pc.skillPoints[s.name] ?? 0) : 0;
                    return <option key={s.id} value={s.name}>{s.name} · {s.characteristic} ({skillDice(p) > 0 ? `+${skillDice(p)}d6` : "untrained"})</option>;
                  })}
                </select>
              </Row>
              {untrained && <Tag variant="warn" size="sm" dot>Untrained · rolls at disadvantage (roll twice, keep worse)</Tag>}
              {woundPenalty > 0 && <Tag variant="warn" size="sm" dot>Wounded · −{woundPenalty}d6 to the pool</Tag>}
              {pc && usableGear.length > 0 && (
                <Row label="Weapon / Tool">
                  <select value={gearId} onChange={(e) => setGearId(e.target.value)} style={selectStyle}>
                    <option value="">none</option>
                    {usableGear.map((g) => {
                      const c = rollContribution(g, skillName || undefined, skillNames);
                      const ammo = tracksAmmo(g) ? ` [${g.ammo}/${g.ammoMax}]` : "";
                      const tag = c.unusable ? "unusable" : c.applies ? `+${c.dice}d6` : c.conditional ? `+${parseInt(g.bonus ?? "0") || 0}d6 if ${c.conditions.join("/")}` : "+0";
                      return <option key={g.id} value={g.id}>{g.name}{ammo} · {tag}</option>;
                    })}
                  </select>
                </Row>
              )}
              {selectedGear && (
                <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", alignItems: "center" }}>
                  {gearContribution?.unusable && <Tag variant="danger" size="sm" dot>{selectedGear.name} is {selectedGear.condition} · adds nothing</Tag>}
                  {!gearContribution?.unusable && gearDice > 0 && <Tag variant="ok" size="sm" dot>{selectedGear.name} · +{gearDice}d6{selectedGear.condition === "Worn" ? " (Worn −1d6)" : ""}</Tag>}
                  {!gearContribution?.unusable && gearContribution && gearContribution.conditional && !gearContribution.applies && (
                    <Tag variant="warn" size="sm" dot>Applies only with {gearContribution.conditions.join(" / ")}</Tag>
                  )}
                  {fireModes.length > 1 && (
                    <span style={{ display: "inline-flex", gap: "var(--space-1)", alignItems: "center" }}>
                      {fireModes.map((m) => (
                        <button
                          key={m.name}
                          onClick={() => setFireModeName(m.name)}
                          disabled={!canFire(selectedGear, m)}
                          style={{
                            fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", padding: "2px 8px", cursor: canFire(selectedGear, m) ? "pointer" : "not-allowed",
                            background: fireMode?.name === m.name ? "var(--signal-amber-dim)" : "transparent",
                            color: fireMode?.name === m.name ? "var(--ink-void)" : "var(--bone-300)",
                            border: "1px solid var(--ink-600)", opacity: canFire(selectedGear, m) ? 1 : 0.4,
                          }}
                          title={m.ammoCost > 0 ? `${m.name}: spend ${m.ammoCost}${m.bonusDice ? `, +${m.bonusDice}d6` : ""}` : m.name}
                        >
                          {m.name}{m.bonusDice ? ` +${m.bonusDice}` : ""}
                        </button>
                      ))}
                    </span>
                  )}
                  {tracksAmmo(selectedGear) && (
                    cannotFire
                      ? <Tag variant="danger" size="sm" dot>Not enough rounds · reload on the sheet</Tag>
                      : <Tag variant="engine" size="sm" dot>{fireMode?.name} spends {fireMode?.ammoCost} ({selectedGear.ammo}/{selectedGear.ammoMax})</Tag>
                  )}
                </div>
              )}
              {effect.bonus > 0 && (
                <Tag variant="ok" size="sm" dot>Primed · +{effect.bonus}d6 on this {abbr} roll</Tag>
              )}
              <Row label="Modifier dice">
                <Stepperish value={mods} onChange={setMods} min={-5} max={6} label="modifier dice" />
              </Row>
              <Divider label="Opposition · System Pool" tone="accent" />
              <Row label="Complexity">
                <select value={tierIdx} onChange={(e) => setTierIdx(Number(e.target.value))} style={selectStyle}>
                  {SYSTEM_TIERS.map((t, i) => <option key={t.name} value={i}>{t.name} ({t.dice}d6)</option>)}
                </select>
              </Row>
              <Row label="Opposition mod dice (Heat, Pressure)">
                <Stepperish value={oppMods} onChange={setOppMods} min={0} max={8} label="opposition mod dice" />
              </Row>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color: "var(--text-muted)" }}>POOL vs OPPOSITION</span>
                <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-display-s)", color: "var(--signal-amber)" }}>{pool}d6 vs {oppPool}d6</span>
              </div>
              <Button size="lg" onClick={roll}>Roll {pool}d6 vs {oppPool}d6</Button>
            </div>
          </Panel>

          {/* 3/4, Roll, Resolve */}
          {result && (
            <Panel tone="sunken" title="Roll & Resolve" label="Steps 3–4" ticks>
              <div className="dod-label" style={{ marginBottom: "var(--space-2)" }}>Acting pool{result.disadv ? " · disadvantage" : ""}</div>
              <DicePool values={result.values} size={34} />
              {result.otherValues && (
                <div style={{ marginTop: "var(--space-2)", opacity: 0.4 }}>
                  <div className="dod-label" style={{ marginBottom: "var(--space-1)" }}>Discarded (better) roll</div>
                  <DicePool values={result.otherValues} size={22} />
                </div>
              )}
              <div className="dod-label" style={{ margin: "var(--space-4) 0 var(--space-2)" }}>Opposition pool</div>
              {result.oppValues.length ? <DicePool values={result.oppValues} size={26} /> : <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>No opposition dice.</span>}

              <div style={{ display: "flex", gap: "var(--space-6)", marginTop: "var(--space-5)", flexWrap: "wrap", alignItems: "baseline" }}>
                <Metric label="Successes" value={`${result.sux}`} />
                <Metric label="Opposition" value={`${result.oppSux}`} />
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

              <Divider label="Move Systems, Step 5" tone="accent" />
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                {selectedLoc ? (
                  <>
                    <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center", flexWrap: "wrap" }}>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)", letterSpacing: "var(--ls-label)", textTransform: "uppercase" }}>
                        {selectedLoc.name} · Heat {locationHeat(region.heat, selectedLoc.id)}
                      </span>
                      <Button size="sm" variant="secondary" onClick={() => region.bumpHeat(selectedLoc.id, 1)}>+1</Button>
                      <Button size="sm" variant="secondary" onClick={() => region.bumpHeat(selectedLoc.id, 2)}>+2</Button>
                      <Button size="sm" variant="danger" onClick={() => region.bumpHeat(selectedLoc.id, 3)}>+3</Button>
                    </div>
                    <span style={{ fontFamily: "var(--font-body)", fontStyle: "italic", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>
                      Heat is your call, not the roll's, raise it for visible, violent, or replicable acts, or from a Resistance Band.
                    </span>
                  </>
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
            <div style={{ marginBottom: "var(--space-3)" }}>
              {campaignId ? (
                status === "live" ? (
                  <Tag variant="engine" dot size="sm">Shared · {online.length || 1} online</Tag>
                ) : (
                  <Tag variant="warn" dot size="sm">{status === "reconnecting" ? "Reconnecting…" : "Connecting…"}</Tag>
                )
              ) : (
                <Tag variant="warn" size="sm">Solo · local</Tag>
              )}
            </div>
            {log.entries.length === 0 ? (
              <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>No rolls yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", maxHeight: 520, overflowY: "auto" }}>
                {log.entries.map((e) => {
                  const who = actorLabel(e.actorId);
                  return (
                    <div key={e.id} style={{ borderBottom: "1px solid var(--ink-800)", paddingBottom: "var(--space-3)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-3)" }}>
                        <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-100)" }}>{e.intent}</span>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: e.net >= 0 ? "var(--status-ok)" : "var(--heat-400)", whiteSpace: "nowrap" }}>{e.net >= 0 ? `+${e.net}` : e.net}</span>
                      </div>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", marginTop: 2 }}>
                        {who && <span style={{ color: "var(--signal-amber)" }}>{who} · </span>}
                        {e.pool}d6 → {e.successes} SUX vs {e.difficulty} · {e.bandLabel}
                      </div>
                    </div>
                  );
                })}
                <ConfirmButton size="sm" variant="ghost" confirmLabel="Confirm clear" onConfirm={log.clear}>Clear Log</ConfirmButton>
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
    case "critical": return "Intent exceeded, and logged. Loud success is still success the Engine remembers.";
    case "success": return "Intent achieved cleanly. Quiet enough to pass.";
    case "cost": return "Achieved, but the system took notice. Something was spent or owed.";
    case "failure": return "The situation worsens, escalation, loss, or both.";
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

function Stepperish({ value, onChange, min, max, label }: { value: number; onChange: (v: number) => void; min: number; max: number; label?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
      <Button size="sm" variant="secondary" aria-label={label ? `Decrease ${label}` : "Decrease"} onClick={() => onChange(Math.max(min, value - 1))}>−</Button>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-title)", color: "var(--bone-50)", minWidth: 32, textAlign: "center" }}>{value > 0 ? `+${value}` : value}</span>
      <Button size="sm" variant="secondary" aria-label={label ? `Increase ${label}` : "Increase"} onClick={() => onChange(Math.min(max, value + 1))}>+</Button>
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
