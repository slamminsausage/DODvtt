import React from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Panel, Button, Tag, Stamp, Divider } from "@/ui";
import { CHARACTERISTICS, diceFor, type CharAbbr } from "@/game/characteristics";
import {
  pointsRemaining, pointsSpent, validatePointBuy, canRaise, canLower,
  hitsCapacity, movementSquares, totalDice, POINT_BUY_TOTAL, STAT_CREATION_CAP, STAT_MIN,
} from "@/game/pointbuy";
import { LINEAGES, SKILLS, ROLES, rollName, ROLE_PACKAGE_BY_NAME, ADDITIONAL_SKILL_COUNT } from "@/content/data";
import { blankCharacter, withDerivedStats, characterSchema, type Character } from "@/lib/characters/schema";
import { useCharacter, useSaveCharacter } from "@/lib/characters/hooks";

/**
 * Gunslinger Builder, point-buy creation driven by the game/pointbuy rules.
 * Used for both new characters (with optional pregen template) and editing.
 */
export function BuilderPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const template = (location.state as { template?: Character } | null)?.template;
  const editing = useCharacter(id);
  const save = useSaveCharacter();

  const [draft, setDraft] = React.useState<Character | null>(null);

  // Initialise from: existing record (edit) → template (new from pregen) → blank.
  React.useEffect(() => {
    if (id) {
      if (editing.data) setDraft(editing.data);
    } else if (template) {
      setDraft({ ...template, id: blankCharacter().id, name: "" });
    } else {
      // Fresh Gunslinger: seed Proficient skills from the default role package.
      const b = blankCharacter();
      const pkg = ROLE_PACKAGE_BY_NAME[b.role ?? ""];
      setDraft(pkg ? { ...b, skills: pkg.skills } : b);
    }
  }, [id, editing.data, template]);

  if (!draft) return <span className="dod-label">Loading…</span>;

  const stats = draft.characteristics;
  const remaining = pointsRemaining(stats);
  const validation = validatePointBuy(stats);

  function setStat(abbr: CharAbbr, delta: number) {
    setDraft((d) => {
      if (!d) return d;
      const next = { ...d.characteristics, [abbr]: d.characteristics[abbr] + delta };
      return withDerivedStats({ ...d, characteristics: next });
    });
  }

  function setRole(role: string) {
    setDraft((d) => {
      if (!d) return d;
      const pkg = ROLE_PACKAGE_BY_NAME[role];
      if (!pkg) return { ...d, role };
      // Proficient skills follow the role; drop any additional that overlap.
      return { ...d, role, skills: pkg.skills, additionalSkills: d.additionalSkills.filter((s) => !pkg.skills.includes(s)) };
    });
  }

  function toggleAdditional(name: string) {
    setDraft((d) => {
      if (!d) return d;
      const has = d.additionalSkills.includes(name);
      if (!has && d.additionalSkills.length >= ADDITIONAL_SKILL_COUNT) return d; // cap at 4
      const next = has ? d.additionalSkills.filter((s) => s !== name) : [...d.additionalSkills, name];
      return { ...d, additionalSkills: next };
    });
  }

  async function onSave() {
    if (!draft) return;
    const parsed = characterSchema.safeParse(draft);
    if (!parsed.success) return;
    const saved = await save.mutateAsync(parsed.data);
    navigate(`/characters/${saved.id}`);
  }

  const nameError = draft.name.trim().length === 0;
  const canSave = !nameError && remaining >= 0;

  return (
    <div style={{ maxWidth: "var(--w-content)" }}>
      <Stamp color="rust" size="sm">{id ? "Revise" : "Intake"}</Stamp>
      <h1 style={{ fontSize: "var(--fs-display-m)", margin: "var(--space-3) 0 var(--space-6)" }}>
        {id ? "Edit Gunslinger" : "Build a Gunslinger"}
      </h1>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "var(--space-6)", alignItems: "start" }}>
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
              <Field label="Tagline (optional)">
                <TextInput value={draft.tagline ?? ""} onChange={(v) => setDraft((d) => d && { ...d, tagline: v })} placeholder="A line that says who they are." />
              </Field>
              <Field label="Primary Role">
                <Select value={draft.role ?? ""} options={ROLES as unknown as string[]} onChange={setRole} />
              </Field>
              {(() => {
                const pkg = ROLE_PACKAGE_BY_NAME[draft.role ?? ""];
                return pkg ? (
                  <div style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-muted)", fontStyle: "italic" }}>{pkg.profile}</div>
                ) : null;
              })()}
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
            </div>
          </Panel>

          {/* Point buy */}
          <Panel tone="dark" title="Characteristics" label={`${POINT_BUY_TOTAL}-Point Buy`}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "var(--space-4)" }}>
              {CHARACTERISTICS.map((c) => (
                <div key={c.abbr} style={{ border: "1px solid var(--ink-700)", borderTop: `2px solid ${c.colorVar}`, padding: "var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-2)", alignItems: "center" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", color: c.colorVar }}>{c.abbr}</span>
                  <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-display-s)", color: "var(--bone-50)", lineHeight: 1 }}>{stats[c.abbr]}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--signal-amber)" }}>{diceFor(stats[c.abbr])}d6</span>
                  <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
                    <Stepper disabled={!canLower(stats, c.abbr)} onClick={() => setStat(c.abbr, -1)}>−</Stepper>
                    <Stepper disabled={!canRaise(stats, c.abbr)} onClick={() => setStat(c.abbr, +1)}>+</Stepper>
                  </div>
                </div>
              ))}
            </div>
            <Divider />
            <div style={{ display: "flex", gap: "var(--space-6)", flexWrap: "wrap", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)" }}>
              <Stat label="Spent" value={`${pointsSpent(stats)} / ${POINT_BUY_TOTAL}`} />
              <Stat label="Remaining" value={`${remaining}`} tone={remaining < 0 ? "bad" : remaining > 0 ? "warn" : "ok"} />
              <Stat label="Total Dice" value={`${totalDice(stats)}d6`} />
              <Stat label="Hits" value={`${hitsCapacity(stats)}`} />
              <Stat label="Move" value={`${movementSquares(stats)} sq`} />
            </div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", marginTop: "var(--space-3)" }}>
              Each stat {STAT_MIN}–{STAT_CREATION_CAP} at creation. Baseline 12 = 2d6; every 6 points = 1d6.
            </div>
          </Panel>

          {/* Skills */}
          <Panel tone="dark" title="Skills" label={`6 Proficient + ${ADDITIONAL_SKILL_COUNT} Additional`}>
            <span className="dod-label">Proficient (from role)</span>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-muted)", margin: "var(--space-2) 0 var(--space-3)" }}>
              Your Primary Role grants six Proficient skills. A trained skill rolls its Characteristic's dice + 1d6.
            </p>
            <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginBottom: "var(--space-5)" }}>
              {draft.skills.map((name) => {
                const s = SKILLS.find((x) => x.name === name);
                return <Tag key={name} variant="rust" dot title={s?.description}>{name}{s ? ` · ${s.characteristic}` : ""}</Tag>;
              })}
              {draft.skills.length === 0 && <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>Choose a Primary Role to set Proficient skills.</span>}
            </div>

            <span className="dod-label">Additional ({draft.additionalSkills.length}/{ADDITIONAL_SKILL_COUNT})</span>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-muted)", margin: "var(--space-2) 0 var(--space-3)" }}>
              Choose {ADDITIONAL_SKILL_COUNT} additional non-proficient skills. All others start at 0 and can be raised later through play.
            </p>
            <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
              {SKILLS.filter((s) => !draft.skills.includes(s.name)).map((s) => {
                const on = draft.additionalSkills.includes(s.name);
                const atCap = !on && draft.additionalSkills.length >= ADDITIONAL_SKILL_COUNT;
                return (
                  <button key={s.id} onClick={() => toggleAdditional(s.name)} disabled={atCap} title={s.description} style={{ border: "none", background: "transparent", cursor: atCap ? "not-allowed" : "pointer", padding: 0, opacity: atCap ? 0.4 : 1 }}>
                    <Tag variant={on ? "engine" : "neutral"} dot={on}>{s.name} · {s.characteristic}</Tag>
                  </button>
                );
              })}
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
            {!validation.valid && (
              <ul style={{ margin: `0 0 var(--space-4)`, paddingLeft: "var(--space-5)", color: "var(--signal-amber)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)" }}>
                {validation.errors.map((e) => <li key={e}>{e}</li>)}
              </ul>
            )}
            {draft.additionalSkills.length !== ADDITIONAL_SKILL_COUNT && (
              <p style={{ margin: `0 0 var(--space-4)`, color: "var(--signal-amber)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)" }}>
                Choose {ADDITIONAL_SKILL_COUNT} additional skills ({draft.additionalSkills.length} selected).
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

function TextInput({ value, onChange, placeholder, invalid }: { value: string; onChange: (v: string) => void; placeholder?: string; invalid?: boolean }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        background: "var(--ink-void)",
        border: `1px solid ${invalid ? "var(--heat-500)" : "var(--ink-600)"}`,
        color: "var(--bone-50)",
        padding: "var(--space-3) var(--space-4)",
        fontFamily: "var(--font-body)",
        fontSize: "var(--fs-body)",
      }}
    />
  );
}

function Select({ value, options, labels, onChange }: { value: string; options: string[]; labels?: Record<string, string>; onChange: (v: string) => void }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{ background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "var(--space-3) var(--space-4)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body)" }}
    >
      {options.map((o) => <option key={o} value={o}>{labels?.[o] ?? o}</option>)}
    </select>
  );
}

function Stepper({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width: 28, height: 28, display: "grid", placeItems: "center",
      background: disabled ? "var(--ink-900)" : "var(--ink-800)",
      border: "1px solid var(--ink-600)", color: disabled ? "var(--text-faint)" : "var(--bone-100)",
      fontFamily: "var(--font-mono)", fontSize: "var(--fs-body)", cursor: disabled ? "not-allowed" : "pointer",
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
