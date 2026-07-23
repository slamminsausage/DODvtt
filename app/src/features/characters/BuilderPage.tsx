import React from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Panel, Button, Tag, Stamp, Divider } from "@/ui";
import { CHARACTERISTICS, diceFor, type CharAbbr } from "@/game/characteristics";
import { rollDie } from "@/game/dice";
import {
  pointsRemaining, pointsSpent, validatePointBuy, canRaise, canLower,
  hitsCapacity, movementSquares, totalDice, POINT_BUY_TOTAL, STAT_CREATION_CAP, STAT_MIN, STAT_ABSOLUTE_MAX,
} from "@/game/pointbuy";
import {
  skillDice, PROFICIENT_START_POINTS, ADDITIONAL_POINT_POOL, MAX_SKILL_POINTS_AT_CREATION, POINTS_PER_DIE,
} from "@/game/progression";
import { LINEAGES, SKILLS, ROLES, rollName, ROLE_PACKAGE_BY_NAME, GEAR_CATALOG, GEAR_SUBTYPES, gearFromCatalog, CREATION_PRIMARY_PERKS, makePerk, type PerkOption, startingGearFor } from "@/content/data";
import { blankCharacter, normalizeCharacter, withDerivedStats, characterSchema, newId, type Character, type Perk } from "@/lib/characters/schema";
import type { GearCategory } from "@/content/schema/world";
import { useCharacter, useSaveCharacter } from "@/lib/characters/hooks";

/**
 * Gunslinger Builder. Point-buy Characteristics, then skills: the Primary Role
 * grants six Proficient skills at 6 points, and a 24-point pool buys more (on
 * Proficient or new skills, max 12 each). Skills stay untrained until 6 points;
 * each full 6-point threshold adds +1d6.
 */
export function BuilderPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const template = (location.state as { template?: Character } | null)?.template;
  const editing = useCharacter(id);
  const save = useSaveCharacter();

  const [draft, setDraft] = React.useState<Character | null>(null);
  const [gearForm, setGearForm] = React.useState<{ name: string; category: GearCategory; rating: string; bonus: string }>({ name: "", category: "gear", rating: "", bonus: "" });
  // Characteristics method: 72-point buy (default) or the codex's chaotic 4d6 roll.
  const [statMethod, setStatMethod] = React.useState<"pointbuy" | "random">("pointbuy");

  // Initialise from: existing record (edit) → template (new from pregen) → blank.
  React.useEffect(() => {
    if (id) {
      if (editing.data) setDraft(editing.data);
    } else if (template) {
      setDraft(normalizeCharacter({ ...template, id: blankCharacter().id, name: "" }));
    } else {
      setDraft(blankCharacter());
    }
  }, [id, editing.data, template]);

  if (!draft) return <span className="dod-label">Loading…</span>;

  const stats = draft.characteristics;
  const remaining = pointsRemaining(stats);
  const validation = validatePointBuy(stats);

  const proficient = ROLE_PACKAGE_BY_NAME[draft.role ?? ""]?.skills ?? [];
  // Proficient skills are free at their 6-point baseline; the additional pool
  // pays for everything above each skill's floor (0, or 6 for proficient).
  const floorFor = (name: string) => (proficient.includes(name) ? PROFICIENT_START_POINTS : 0);
  const additionalSpent = Object.entries(draft.skillPoints)
    .reduce((sum, [name, pts]) => sum + Math.max(0, pts - floorFor(name)), 0);
  const additionalRemaining = ADDITIONAL_POINT_POOL - additionalSpent;

  function setStat(abbr: CharAbbr, delta: number) {
    setDraft((d) => {
      if (!d) return d;
      const next = { ...d.characteristics, [abbr]: d.characteristics[abbr] + delta };
      return withDerivedStats({ ...d, characteristics: next });
    });
  }

  /** One 4d6 stat roll (range 4–24, raw, per the codex's Random Roll method). */
  const roll4d6 = () => [0, 0, 0, 0].reduce((sum) => sum + rollDie(), 0);
  function rerollStat(abbr: CharAbbr) {
    setDraft((d) => d && withDerivedStats({ ...d, characteristics: { ...d.characteristics, [abbr]: roll4d6() } }));
  }
  function rollAllStats() {
    setDraft((d) => {
      if (!d) return d;
      const next = { ...d.characteristics };
      for (const c of CHARACTERISTICS) next[c.abbr] = roll4d6();
      return withDerivedStats({ ...d, characteristics: next });
    });
  }

  function setRole(role: string) {
    setDraft((d) => {
      if (!d) return d;
      const pkg = ROLE_PACKAGE_BY_NAME[role];
      if (!pkg) return { ...d, role };
      // Reset to the new role's Proficient package, starting gear, and perks.
      return {
        ...d,
        role,
        skills: [...pkg.skills],
        additionalSkills: [],
        skillPoints: Object.fromEntries(pkg.skills.map((s) => [s, PROFICIENT_START_POINTS])),
        bubbles: { [role]: d.bubbles[role] ?? 10 },
        gear: startingGearFor(role),
        perks: [],
      };
    });
  }

  /** Select one perk per slot (primary / secondary), replacing any prior pick. */
  function choosePerk(perk: Perk) {
    setDraft((d) => {
      if (!d) return d;
      const others = d.perks.filter((p) => p.label !== perk.label);
      const already = d.perks.some((p) => p.name === perk.name);
      return { ...d, perks: already ? others : [...others, perk] };
    });
  }

  function bumpSkill(name: string, delta: number) {
    setDraft((d) => {
      if (!d) return d;
      const floor = floorFor(name);
      const cur = d.skillPoints[name] ?? floor;
      const nextVal = cur + delta;
      if (nextVal < floor || nextVal > MAX_SKILL_POINTS_AT_CREATION) return d;
      if (delta > 0 && additionalRemaining < delta) return d; // pool exhausted
      const sp = { ...d.skillPoints };
      if (nextVal === 0) delete sp[name];
      else sp[name] = nextVal;
      const additionalSkills = Object.keys(sp).filter((s) => !proficient.includes(s));
      return { ...d, skillPoints: sp, additionalSkills };
    });
  }

  function addGear() {
    const name = gearForm.name.trim();
    if (!name) return;
    setDraft((d) => d && { ...d, gear: [...d.gear, { id: newId(), name, category: gearForm.category, rating: gearForm.rating.trim() || undefined, bonus: gearForm.bonus.trim() || undefined, condition: "Functional" }] });
    setGearForm({ name: "", category: gearForm.category, rating: "", bonus: "" });
  }
  function removeGear(gid: string) {
    setDraft((d) => d && { ...d, gear: d.gear.filter((g) => g.id !== gid) });
  }

  async function onSave() {
    if (!draft) return;
    const parsed = characterSchema.safeParse(draft);
    if (!parsed.success) {
      // Validation errors are already shown in the preview panel.
      return;
    }
    try {
      const saved = await save.mutateAsync(parsed.data);
      navigate(`/characters/${saved.id}`);
    } catch (err) {
      // Dynamic import avoids a hard dep cycle at module init time.
      const { toast } = await import("@/lib/stores/toastStore");
      toast.error(`Save failed: ${err instanceof Error ? err.message : "unknown error"}`);
    }
  }

  const nameError = draft.name.trim().length === 0;
  // Random spreads aren't bound to the 72-point budget; just keep stats in range.
  const statsInRange = CHARACTERISTICS.every((c) => stats[c.abbr] >= 4 && stats[c.abbr] <= STAT_ABSOLUTE_MAX);
  const canSave = !nameError && (statMethod === "random" ? statsInRange : remaining >= 0);
  const raiseOk = (abbr: CharAbbr) => (statMethod === "random" ? stats[abbr] < STAT_ABSOLUTE_MAX : canRaise(stats, abbr));
  const lowerOk = (abbr: CharAbbr) => (statMethod === "random" ? stats[abbr] > 4 : canLower(stats, abbr));

  return (
    <div style={{ maxWidth: "var(--w-content)" }}>
      <Stamp color="rust" size="sm">{id ? "Revise" : "Intake"}</Stamp>
      <h1 style={{ fontSize: "var(--fs-display-m)", margin: "var(--space-3) 0 var(--space-6)" }}>
        {id ? "Edit Gunslinger" : "Build a Gunslinger"}
      </h1>

      <div className="dod-responsive-grid" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "var(--space-6)", alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
          {/* Identity */}
          <Panel tone="dark" title="Identity" label="Required">
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <Field label="Name">
                <div style={{ display: "flex", gap: "var(--space-2)" }}>
                  <div style={{ flex: 1 }}>
                    <TextInput value={draft.name} onChange={(v) => setDraft((d) => d && { ...d, name: v })} placeholder="e.g. Ezra Vale" invalid={nameError} />
                  </div>
                  <Button variant="secondary" type="button" onClick={() => setDraft((d) => d && { ...d, name: rollName() })} title="Roll a name from the d100 background table">Roll</Button>
                </div>
              </Field>
              <Field label="Settlement (optional)">
                <TextInput value={draft.settlement ?? ""} onChange={(v) => setDraft((d) => d && { ...d, settlement: v })} placeholder="Where they call home on The Dry." />
              </Field>
              <Field label="Tagline (optional)">
                <TextInput value={draft.tagline ?? ""} onChange={(v) => setDraft((d) => d && { ...d, tagline: v })} placeholder="A line that says who they are." />
              </Field>
              <Field label="Lineage">
                <Select value={draft.lineageId ?? ""} options={LINEAGES.map((l) => l.id)} labels={Object.fromEntries(LINEAGES.map((l) => [l.id, l.nickname ? `${l.name}, ${l.nickname}` : l.name]))} onChange={(v) => setDraft((d) => d && { ...d, lineageId: v })} />
              </Field>
              {(() => {
                const lin = LINEAGES.find((l) => l.id === draft.lineageId);
                return lin ? (
                  <div style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-300)", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                    {lin.origin && <span style={{ color: "var(--text-muted)", fontStyle: "italic" }}>{lin.origin}</span>}
                    <span><strong style={{ color: "var(--status-ok)" }}>Trait:</strong> {lin.trait}</span>
                    <span><strong style={{ color: "var(--heat-400)" }}>Flaw:</strong> {lin.flaw}</span>
                  </div>
                ) : null;
              })()}
              <Field label="Primary Role">
                <Select value={draft.role ?? ""} options={ROLES as unknown as string[]} onChange={setRole} />
              </Field>
              {(() => {
                const pkg = ROLE_PACKAGE_BY_NAME[draft.role ?? ""];
                return pkg ? (
                  <div style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-muted)", fontStyle: "italic" }}>{pkg.profile}</div>
                ) : null;
              })()}
            </div>
          </Panel>

          {/* Characteristics */}
          <Panel tone="dark" title="Characteristics" label={statMethod === "random" ? "Random · 4d6" : `${POINT_BUY_TOTAL}-Point Buy`}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-3)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: "var(--space-2)" }}>
                <Button size="sm" variant={statMethod === "pointbuy" ? "primary" : "secondary"} onClick={() => setStatMethod("pointbuy")}>Point Buy</Button>
                <Button size="sm" variant={statMethod === "random" ? "primary" : "secondary"} onClick={() => setStatMethod("random")}>Random 4d6</Button>
              </div>
              {statMethod === "random" && <Button size="sm" variant="engine" onClick={rollAllStats}>⟳ Roll all (4d6 ×6)</Button>}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "var(--space-4)" }}>
              {CHARACTERISTICS.map((c) => (
                <div key={c.abbr} style={{ border: "1px solid var(--ink-700)", borderTop: `2px solid ${c.colorVar}`, padding: "var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-2)", alignItems: "center" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", color: c.colorVar }}>{c.abbr}</span>
                  <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-display-s)", color: "var(--bone-50)", lineHeight: 1 }}>{stats[c.abbr]}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--signal-amber)" }}>{diceFor(stats[c.abbr])}d6</span>
                  <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
                    <Stepper label={`Lower ${c.name}`} disabled={!lowerOk(c.abbr)} onClick={() => setStat(c.abbr, -1)}>−</Stepper>
                    <Stepper label={`Raise ${c.name}`} disabled={!raiseOk(c.abbr)} onClick={() => setStat(c.abbr, +1)}>+</Stepper>
                    {statMethod === "random" && <Stepper label={`Reroll ${c.name}`} onClick={() => rerollStat(c.abbr)}>⟳</Stepper>}
                  </div>
                </div>
              ))}
            </div>
            <Divider />
            <div style={{ display: "flex", gap: "var(--space-6)", flexWrap: "wrap", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)" }}>
              {statMethod === "pointbuy" ? (
                <>
                  <Stat label="Spent" value={`${pointsSpent(stats)} / ${POINT_BUY_TOTAL}`} />
                  <Stat label="Remaining" value={`${remaining}`} tone={remaining < 0 ? "bad" : remaining > 0 ? "warn" : "ok"} />
                </>
              ) : (
                <Stat label="Total" value={`${pointsSpent(stats)} pts`} />
              )}
              <Stat label="Total Dice" value={`${totalDice(stats)}d6`} />
              <Stat label="Grit" value={`${hitsCapacity(stats)}`} />
              <Stat label="Move" value={`${movementSquares(stats)} sq`} />
            </div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", marginTop: "var(--space-3)" }}>
              {statMethod === "random"
                ? "Random Roll: 4d6 per stat (range 4–24), use the raw score. Reroll a single stat or all six; the 72-point budget doesn't apply."
                : `Each stat ${STAT_MIN}–${STAT_CREATION_CAP} at creation. Baseline 12 = 2d6; every 6 points = 1d6.`}
            </div>
          </Panel>

          {/* Skills */}
          <Panel tone="dark" title="Skills" label="Proficient + Additional">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "var(--space-2)" }}>
              <span className="dod-label">Additional Points</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color: additionalRemaining === 0 ? "var(--status-ok)" : "var(--signal-amber)" }}>{additionalRemaining} / {ADDITIONAL_POINT_POOL} left</span>
            </div>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-muted)", margin: "0 0 var(--space-3)" }}>
              Your role's six Proficient skills start at {PROFICIENT_START_POINTS} points. Spend {ADDITIONAL_POINT_POOL} more in steps of {POINTS_PER_DIE} (up to {MAX_SKILL_POINTS_AT_CREATION} each), on Proficient skills or new ones. A skill stays untrained until it reaches 6 points. Skill dice are gained at 6, 12, 18, and 24 points. Untrained skills roll at disadvantage.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: "2px var(--space-4)" }}>
              {SKILLS.map((s) => {
                const prof = proficient.includes(s.name);
                const floor = prof ? PROFICIENT_START_POINTS : 0;
                const pts = draft.skillPoints[s.name] ?? floor;
                return (
                  <div key={s.id} title={s.description} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid var(--ink-800)" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ width: 5, height: 5, background: prof ? "var(--rust-500)" : pts > 0 ? "var(--signal-amber-dim)" : "var(--ink-500)" }} />
                      <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", fontWeight: prof ? 600 : 400, color: pts > 0 ? "var(--bone-100)" : "var(--bone-400)" }}>
                        {s.name} <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>{s.characteristic}</span>
                      </span>
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--signal-amber)", minWidth: 58, textAlign: "right" }}>{pts}p · +{skillDice(pts)}d6</span>
                      <Stepper label={`Lower ${s.name}`} disabled={pts <= floor} onClick={() => bumpSkill(s.name, -POINTS_PER_DIE)}>−</Stepper>
                      <Stepper label={`Raise ${s.name}`} disabled={pts >= MAX_SKILL_POINTS_AT_CREATION || additionalRemaining < POINTS_PER_DIE} onClick={() => bumpSkill(s.name, +POINTS_PER_DIE)}>+</Stepper>
                    </span>
                  </div>
                );
              })}
            </div>
          </Panel>

          {/* Starting Perk, one Established Primary (Chapter 3). */}
          {(() => {
            const opts = CREATION_PRIMARY_PERKS[draft.role ?? ""];
            if (!opts) return null;
            const chosen = (name: string) => draft.perks.some((p) => p.name === name);
            const perkButton = (o: PerkOption) => {
              const perk = makePerk("Primary Established", o);
              return (
                <button key={o.name} type="button" onClick={() => choosePerk(perk)}
                  style={{ textAlign: "left", cursor: "pointer", border: `1px solid ${chosen(o.name) ? "var(--rust-500)" : "var(--ink-700)"}`, background: chosen(o.name) ? "rgba(181,71,31,0.12)" : "var(--ink-void)", padding: "var(--space-3) var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-1)", width: "100%" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    {chosen(o.name) && <Tag variant="rust" size="sm" dot>Chosen</Tag>}
                    <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", fontSize: "var(--fs-body)", color: "var(--bone-50)" }}>{o.name}</span>
                  </span>
                  <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-300)" }}>{o.text}</span>
                </button>
              );
            };
            return (
              <Panel tone="dark" title="Starting Perk" label="1 Established Primary">
                <span className="dod-label">Established Primary, choose one</span>
                <div style={{ display: "grid", gap: "var(--space-2)", margin: "var(--space-2) 0 var(--space-3)" }}>{opts.map(perkButton)}</div>
                <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)", margin: 0 }}>
                  A Secondary Role and the rest of your Signature Loadout (Vector, Symbol, mutations) are earned in play as your Bubble tracks rise, then selected on the sheet.
                </p>
              </Panel>
            );
          })()}

          {/* Equipment */}
          <Panel tone="dark" title="Equipment" label="Weapons · Armor · Gear">
            <div style={{ marginBottom: "var(--space-4)" }}>
              <span className="dod-label">Add from catalog</span>
              <select
                value=""
                onChange={(e) => { const item = GEAR_CATALOG.find((g) => g.name === e.target.value); if (item) setDraft((d) => d && { ...d, gear: [...d.gear, gearFromCatalog(item)] }); }}
                style={{ width: "100%", marginTop: "var(--space-2)", background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "var(--space-3) var(--space-4)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)" }}
              >
                <option value="">Select gear to add…</option>
                {GEAR_SUBTYPES.map((sub) => (
                  <optgroup key={sub} label={sub}>
                    {GEAR_CATALOG.filter((g) => g.subtype === sub).map((g) => (
                      <option key={g.name} value={g.name}>{g.name}{g.bonus ? ` (${g.bonus})` : ""}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            {draft.gear.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "2px", marginBottom: "var(--space-4)" }}>
                {draft.gear.map((g) => (
                  <div key={g.id} style={{ display: "grid", gridTemplateColumns: "auto 1.3fr 1fr 1fr auto", gap: "var(--space-3)", alignItems: "center", padding: "4px 0", borderBottom: "1px solid var(--ink-800)" }}>
                    <Tag variant={g.category === "weapon" ? "rust" : g.category === "armor" ? "engine" : "neutral"} size="sm">{(g.category ?? "gear").slice(0, 3).toUpperCase()}</Tag>
                    <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-100)" }}>{g.name}</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--bone-300)" }}>{g.rating ?? "-"}</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)" }}>{g.bonus ?? ""}</span>
                    <Stepper label={`Remove ${g.name}`} onClick={() => removeGear(g.id)}>✕</Stepper>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "auto 1.3fr 1fr 1fr auto", gap: "var(--space-2)", alignItems: "center" }}>
              <Select value={gearForm.category} options={["weapon", "armor", "gear"]} onChange={(v) => setGearForm((f) => ({ ...f, category: v as GearCategory }))} ariaLabel="New gear category" />
              <TextInput value={gearForm.name} onChange={(v) => setGearForm((f) => ({ ...f, name: v }))} placeholder="Name" ariaLabel="New gear name" />
              <TextInput value={gearForm.rating} onChange={(v) => setGearForm((f) => ({ ...f, rating: v }))} placeholder="Type / rating" ariaLabel="New gear type or rating" />
              <TextInput value={gearForm.bonus} onChange={(v) => setGearForm((f) => ({ ...f, bonus: v }))} placeholder="Bonus" ariaLabel="New gear bonus" />
              <Button size="sm" disabled={!gearForm.name.trim()} onClick={addGear}>Add</Button>
            </div>
          </Panel>
        </div>

        {/* Sticky summary / save */}
        <div style={{ position: "sticky", top: "var(--space-7)", display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
          <Panel tone="sunken" title={draft.name || "Unnamed"} label="Preview">
            <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginBottom: "var(--space-4)" }}>
              {draft.role && <Tag role={draft.role as never} size="sm">{draft.role}</Tag>}
              {draft.lineageId && <Tag variant="neutral" size="sm">{draft.lineageId}</Tag>}
            </div>
            {statMethod === "pointbuy" && !validation.valid && (
              <ul style={{ margin: `0 0 var(--space-4)`, paddingLeft: "var(--space-5)", color: "var(--signal-amber)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)" }}>
                {validation.errors.map((e) => <li key={e}>{e}</li>)}
              </ul>
            )}
            {additionalRemaining !== 0 && (
              <p style={{ margin: `0 0 var(--space-4)`, color: "var(--signal-amber)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)" }}>
                {additionalRemaining} additional skill points unspent.
              </p>
            )}
            <Button style={{ width: "100%" }} disabled={!canSave || save.isPending} onClick={onSave}>
              {save.isPending ? "Saving…" : id ? "Save Changes" : "Commit Gunslinger"}
            </Button>
            <Button variant="ghost" style={{ width: "100%", marginTop: "var(--space-2)" }} onClick={() => navigate("/characters")}>Cancel</Button>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      <span className="dod-label">{label}</span>
      {children}
    </label>
  );
}

function TextInput({ value, onChange, placeholder, invalid, ariaLabel }: { value: string; onChange: (v: string) => void; placeholder?: string; invalid?: boolean; ariaLabel?: string }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      style={{
        background: "var(--ink-void)",
        border: `1px solid ${invalid ? "var(--heat-500)" : "var(--ink-600)"}`,
        color: "var(--bone-50)",
        padding: "var(--space-3) var(--space-4)",
        fontFamily: "var(--font-body)",
        fontSize: "var(--fs-body)",
        width: "100%",
      }}
    />
  );
}

function Select({ value, options, labels, onChange, ariaLabel }: { value: string; options: string[]; labels?: Record<string, string>; onChange: (v: string) => void; ariaLabel?: string }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={ariaLabel}
      style={{ background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "var(--space-3) var(--space-4)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body)" }}
    >
      {options.map((o) => <option key={o} value={o}>{labels?.[o] ?? o}</option>)}
    </select>
  );
}

function Stepper({ children, onClick, disabled, label }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; label?: string }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label} title={label} style={{
      width: 24, height: 24, display: "grid", placeItems: "center",
      background: disabled ? "var(--ink-900)" : "var(--ink-800)",
      border: "1px solid var(--ink-600)", color: disabled ? "var(--text-faint)" : "var(--bone-100)",
      fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", cursor: disabled ? "not-allowed" : "pointer",
      borderRadius: "var(--radius-sm)",
    }}>{children}</button>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "ok" | "warn" | "bad" }) {
  const color = tone === "bad" ? "var(--heat-400)" : tone === "warn" ? "var(--status-warn)" : tone === "ok" ? "var(--status-ok)" : "var(--bone-100)";
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: "2px" }}>
      <span style={{ fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", color: "var(--text-muted)" }}>{label}</span>
      <span style={{ fontWeight: 600, color }}>{value}</span>
    </span>
  );
}
