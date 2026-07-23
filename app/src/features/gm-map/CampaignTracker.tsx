import React from "react";
import { Panel, Button, ConfirmButton, Tag } from "@/ui";
import { REGION_BANDS } from "@/content/data/regions";
import { useCampaignStateStore } from "@/lib/stores/campaignStateStore";
import {
  SETTLEMENT_SCALES, FACTION_SCALES, FACTION_RELATIONSHIPS, ESSENTIAL_SYSTEMS,
  SETTLEMENT_SCALE_BY_ID, FACTION_SCALE_BY_ID, RELATIONSHIP_BY_ID, relationshipTone,
  type SettlementProfile, type FactionProfile, type FactionRelationship,
} from "@/game/campaign";

type Mode = "settlements" | "factions";
const REGION_NAME = Object.fromEntries(REGION_BANDS.map((r) => [r.id, r.name])) as Record<string, string>;

/**
 * Campaign State (Chapter 19). Track settlements and factions only where they
 * make the next decision legible: a settlement's purpose, scale, essential
 * systems, and immediate need; a faction's goal, method, limit, standing, and
 * likely next move. A GM aid, kept local.
 */
export function CampaignTracker() {
  const [mode, setMode] = React.useState<Mode>("settlements");
  const s = useCampaignStateStore();
  const [selSettlement, setSelSettlement] = React.useState<string | null>(s.settlements[0]?.id ?? null);
  const [selFaction, setSelFaction] = React.useState<string | null>(s.factions[0]?.id ?? null);

  const settlement = s.settlements.find((x) => x.id === selSettlement) ?? null;
  const faction = s.factions.find((x) => x.id === selFaction) ?? null;

  return (
    <div className="dod-responsive-grid" style={{ maxWidth: "var(--w-wide)", display: "grid", gridTemplateColumns: "300px 1fr", gap: "var(--space-6)", alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
        <div style={{ display: "flex", gap: "var(--space-2)" }}>
          <Button size="sm" variant={mode === "settlements" ? "primary" : "secondary"} style={{ flex: 1 }} onClick={() => setMode("settlements")}>Settlements</Button>
          <Button size="sm" variant={mode === "factions" ? "primary" : "secondary"} style={{ flex: 1 }} onClick={() => setMode("factions")}>Factions</Button>
        </div>

        {mode === "settlements" ? (
          <Panel tone="dark" title="Settlements" label={`${s.settlements.length} tracked`}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
              {s.settlements.map((x) => (
                <RowButton key={x.id} active={x.id === selSettlement} onClick={() => setSelSettlement(x.id)}
                  title={x.name} sub={`${SETTLEMENT_SCALE_BY_ID[x.scale]?.label ?? x.scale} · ${REGION_NAME[x.region] ?? x.region}`} />
              ))}
            </div>
            <Button size="sm" variant="secondary" style={{ width: "100%", marginTop: "var(--space-3)" }}
              onClick={() => setSelSettlement(s.addSettlement())}>+ New Settlement</Button>
          </Panel>
        ) : (
          <Panel tone="dark" title="Factions" label={`${s.factions.length} tracked`}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
              {s.factions.map((x) => (
                <RowButton key={x.id} active={x.id === selFaction} onClick={() => setSelFaction(x.id)}
                  title={x.name} sub={FACTION_SCALE_BY_ID[x.scale]?.label ?? x.scale}
                  tag={<Tag variant={relationshipTone(x.relationship) as never} size="sm">{RELATIONSHIP_BY_ID[x.relationship]?.label}</Tag>} />
              ))}
            </div>
            <Button size="sm" variant="secondary" style={{ width: "100%", marginTop: "var(--space-3)" }}
              onClick={() => setSelFaction(s.addFaction())}>+ New Faction</Button>
          </Panel>
        )}
      </div>

      {mode === "settlements" ? (
        settlement ? <SettlementEditor key={settlement.id} profile={settlement} onChange={(p) => s.updateSettlement(settlement.id, p)} onRemove={() => { s.removeSettlement(settlement.id); setSelSettlement(null); }} />
          : <EmptyState label="Select or add a settlement." />
      ) : (
        faction ? <FactionEditor key={faction.id} profile={faction} onChange={(p) => s.updateFaction(faction.id, p)} onRemove={() => { s.removeFaction(faction.id); setSelFaction(null); }} />
          : <EmptyState label="Select or add a faction." />
      )}
    </div>
  );
}

function RowButton({ active, onClick, title, sub, tag }: { active: boolean; onClick: () => void; title: string; sub: string; tag?: React.ReactNode }) {
  return (
    <button onClick={onClick} style={{ all: "unset", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-2)", padding: "var(--space-2) var(--space-3)", borderBottom: "1px solid var(--ink-800)", background: active ? "var(--ink-800)" : "transparent" }}>
      <span>
        <span style={{ display: "block", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "var(--fs-body-s)", color: "var(--bone-100)" }}>{title}</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>{sub}</span>
      </span>
      {tag}
    </button>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <Panel tone="dark" title="Profile" label="Editor">
      <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>{label}</p>
    </Panel>
  );
}

function SettlementEditor({ profile, onChange, onRemove }: { profile: SettlementProfile; onChange: (p: Partial<SettlementProfile>) => void; onRemove: () => void }) {
  const toggleSystem = (sys: string) => {
    const has = profile.systems.includes(sys);
    onChange({ systems: has ? profile.systems.filter((x) => x !== sys) : [...profile.systems, sys] });
  };
  return (
    <Panel tone="dark" title={profile.name || "Settlement"} label={`${SETTLEMENT_SCALE_BY_ID[profile.scale]?.label ?? profile.scale} · ${REGION_NAME[profile.region] ?? profile.region}`}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
        <Field label="Name" value={profile.name} onChange={(v) => onChange({ name: v })} />
        <Selector label="Region" value={profile.region} onChange={(v) => onChange({ region: v })}
          options={REGION_BANDS.map((r) => ({ value: r.id, label: r.name }))} />
        <Selector label="Scale" value={profile.scale} onChange={(v) => onChange({ scale: v as SettlementProfile["scale"] })}
          options={SETTLEMENT_SCALES.map((x) => ({ value: x.id, label: x.label }))} />
        <div />
      </div>
      <p style={hint}>{SETTLEMENT_SCALE_BY_ID[profile.scale]?.reach}</p>

      <Divider label="Purpose & systems" />
      <TextArea label="Purpose" value={profile.purpose} onChange={(v) => onChange({ purpose: v })} rows={2} />
      <div className="dod-label" style={{ margin: "var(--space-3) 0 var(--space-2)" }}>Essential systems <span style={{ color: "var(--text-faint)" }}>(pick ~3 — these become Pressure Tracks)</span></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
        {ESSENTIAL_SYSTEMS.map((sys) => {
          const on = profile.systems.includes(sys);
          return (
            <button key={sys} onClick={() => toggleSystem(sys)} style={chip(on)}>{sys}</button>
          );
        })}
      </div>

      <Divider label="Doctrine & stakes" />
      <Field label="Doctrine (Dominant / Tolerated / Rejected)" value={profile.doctrine} onChange={(v) => onChange({ doctrine: v })} />
      <TextArea label="Immediate need" value={profile.need} onChange={(v) => onChange({ need: v })} rows={2} />
      <TextArea label="Without intervention" value={profile.withoutIntervention} onChange={(v) => onChange({ withoutIntervention: v })} rows={2} />
      <TextArea label="Factions & notes" value={profile.notes} onChange={(v) => onChange({ notes: v })} rows={2} />

      <RemoveRow label="settlement" onRemove={onRemove} />
    </Panel>
  );
}

function FactionEditor({ profile, onChange, onRemove }: { profile: FactionProfile; onChange: (p: Partial<FactionProfile>) => void; onRemove: () => void }) {
  return (
    <Panel tone="dark" title={profile.name || "Faction"} label={FACTION_SCALE_BY_ID[profile.scale]?.label ?? profile.scale}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
        <Field label="Name" value={profile.name} onChange={(v) => onChange({ name: v })} />
        <Selector label="Scale" value={profile.scale} onChange={(v) => onChange({ scale: v as FactionProfile["scale"] })}
          options={FACTION_SCALES.map((x) => ({ value: x.id, label: x.label }))} />
      </div>
      <p style={hint}>{FACTION_SCALE_BY_ID[profile.scale]?.reach}</p>

      <div className="dod-label" style={{ margin: "var(--space-3) 0 var(--space-2)" }}>Standing toward the Posse</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
        {FACTION_RELATIONSHIPS.map((r) => (
          <Button key={r.id} size="sm" variant={profile.relationship === r.id ? "primary" : "secondary"}
            onClick={() => onChange({ relationship: r.id as FactionRelationship })}>{r.label}</Button>
        ))}
      </div>

      <Divider label="Goal & method" />
      <TextArea label="Goal" value={profile.goal} onChange={(v) => onChange({ goal: v })} rows={2} />
      <Field label="Immediate objective" value={profile.objective} onChange={(v) => onChange({ objective: v })} />
      <TextArea label="Resources" value={profile.resources} onChange={(v) => onChange({ resources: v })} rows={2} />
      <TextArea label="Methods (and evidence left)" value={profile.methods} onChange={(v) => onChange({ methods: v })} rows={2} />
      <Field label="Limit" value={profile.limit} onChange={(v) => onChange({ limit: v })} />

      <Divider label="Forecast" />
      <TextArea label="Likely next move" value={profile.nextMove} onChange={(v) => onChange({ nextMove: v })} rows={2} />
      <TextArea label="Leadership & notes" value={profile.notes} onChange={(v) => onChange({ notes: v })} rows={2} />

      <RemoveRow label="faction" onRemove={onRemove} />
    </Panel>
  );
}

function RemoveRow({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "var(--space-4)" }}>
      <ConfirmButton variant="ghost" size="sm" confirmLabel={`Confirm, delete this ${label}`} onConfirm={onRemove}>Delete {label}</ConfirmButton>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      <span className="dod-label">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle} />
    </label>
  );
}

function TextArea({ label, value, onChange, rows }: { label: string; value: string; onChange: (v: string) => void; rows: number }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginTop: "var(--space-3)" }}>
      <span className="dod-label">{label}</span>
      <textarea value={value} rows={rows} onChange={(e) => onChange(e.target.value)} style={{ ...inputStyle, resize: "vertical", fontFamily: "var(--font-body)" }} />
    </label>
  );
}

function Selector({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      <span className="dod-label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", margin: "var(--space-5) 0 var(--space-2)" }}>
      <span className="dod-label" style={{ color: "var(--signal-amber)", whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ flex: 1, height: 1, background: "var(--ink-700)" }} />
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)",
  padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", width: "100%",
};
const hint: React.CSSProperties = {
  fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", margin: "var(--space-2) 0 0",
};
const chip = (on: boolean): React.CSSProperties => ({
  cursor: "pointer", padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)",
  border: `1px solid ${on ? "var(--signal-amber)" : "var(--ink-600)"}`,
  background: on ? "var(--signal-amber-dim)" : "var(--ink-void)",
  color: on ? "var(--ink-void)" : "var(--bone-300)",
});
