import React from "react";
import { Panel, Button, Tag, Divider } from "@/ui";
import { rollPool, scoreSuccesses } from "@/game/dice";
import { hitsCapacity } from "@/game/pointbuy";
import { diceFor } from "@/game/characteristics";
import { useCharacters } from "@/lib/characters/hooks";
import { useCombatStore, type Combatant } from "@/lib/stores/combatStore";
import { NPC_PROFILES, removalThreshold, type NpcProfile, VEHICLE_PROFILES, type VehicleProfile } from "@/content/data";

const CONDITION = ["Functional", "Worn", "Damaged", "Broken"];

/**
 * Encounter tracker, initiative order plus Grit/Wounds per the combat rules:
 * damage ≥ current Grit inflicts a Wound; each Wound drops the Grit ceiling
 * 25%; out at 3 Wounds (W3 mortal). A Wound triggers a Shock Check (WIL vs the
 * attack's net successes). Pull in saved Gunslingers or add quick NPCs. State
 * lives in the combat store, so it survives tab switches and syncs live across
 * a campaign (last-write-wins on the shared encounter).
 */
function ceiling(baseMax: number, wounds: number): number {
  return Math.max(1, Math.floor(baseMax * (1 - 0.25 * wounds)));
}

function makeCombatant(name: string, baseMax: number, isPC: boolean, wil = 12, iniDice = 2): Combatant {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name, baseMax, hits: baseMax, wounds: 0, wil, initiative: 0, iniDice, isPC };
}

/** WIL score that yields a tier-appropriate Shock/Resist pool. */
const tierWil = (tier: 1 | 2 | 3) => (tier === 1 ? 6 : tier === 2 ? 12 : 14);

/** Instantiate a bestiary profile as an encounter combatant. */
function fromProfile(p: NpcProfile): Combatant {
  const c = makeCombatant(p.name, p.grit, false, tierWil(p.tier), p.init);
  const note = [p.pools, p.gear, p.trick ? `Trick: ${p.trick}` : "", p.wantBreak].filter(Boolean).join(" · ");
  return { ...c, tier: p.tier, note };
}

/** Instantiate a vehicle/mount: machines track Hull + condition, living mounts
 * track Grit + Wounds by grade. */
function fromVehicle(v: VehicleProfile): Combatant {
  const living = v.kind === "livingMount";
  const base = living ? (v.grit ?? 8) : (v.hull ?? 10);
  const tier = (living ? (v.wounds ?? 2) : 3) as 1 | 2 | 3;
  const stats = living
    ? `Grit ${v.grit} · ${v.wounds}W · Speed ${v.speed} (${v.handling}) · Carry ${v.carry ?? "-"} · Endurance ${v.endurance ?? "-"}`
    : `Hull ${v.hull} · Armor ${v.armor} · Speed ${v.speed} (${v.handling})${v.mass ? ` · ${v.mass}` : ""} · Range ${v.range ?? "-"} legs`;
  return { ...makeCombatant(v.name, base, false, 12, v.speed), tier, hull: !living, kindLabel: living ? "Mount" : "Machine", note: `${stats} · ${v.traits}` };
}

export function CombatTracker() {
  const { data: characters = [] } = useCharacters();
  const list = useCombatStore((s) => s.combatants);
  const round = useCombatStore((s) => s.round);
  const setEncounter = useCombatStore((s) => s.setEncounter);
  const [npcName, setNpcName] = React.useState("");
  const [npcHits, setNpcHits] = React.useState(8);
  const [pick, setPick] = React.useState("");
  const [vpick, setVpick] = React.useState("");

  const setList = (next: Combatant[]) => setEncounter({ combatants: next });
  const update = (id: string, fn: (c: Combatant) => Combatant) =>
    setList(list.map((c) => (c.id === id ? fn(c) : c)));

  const applyDamage = (id: string, amount: number) =>
    update(id, (c) => {
      if (c.wounds >= removalThreshold(c.tier) || amount <= 0) return c;
      if (amount >= c.hits) {
        const wounds = c.wounds + 1;
        return { ...c, wounds, hits: ceiling(c.baseMax, wounds) };
      }
      return { ...c, hits: c.hits - amount };
    });

  const heal = (id: string, amount: number) =>
    update(id, (c) => ({ ...c, hits: Math.min(ceiling(c.baseMax, c.wounds), c.hits + amount) }));

  // Shock Check: roll WIL pool; GM compares successes to the attack's net.
  const shockCheck = (id: string) =>
    update(id, (c) => ({ ...c, shock: { sux: scoreSuccesses(rollPool(Math.max(1, diceFor(c.wil)))) } }));

  // Initiative is the AGI pool (reflexes) summed; NPCs default to 2d6.
  const rollInitiative = () =>
    setList([...list].map((c) => ({ ...c, initiative: rollPool(Math.max(2, c.iniDice ?? 2)).reduce((a, b) => a + b, 0) })));

  const ordered = [...list].sort((a, b) => b.initiative - a.initiative);

  return (
    <div className="dod-responsive-grid" style={{ maxWidth: "var(--w-content)", display: "grid", gridTemplateColumns: "1fr 320px", gap: "var(--space-6)", alignItems: "start" }}>
      <Panel tone="dark" title="Initiative Order" label={`Round ${round}`}>
        {ordered.length === 0 ? (
          <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>
            No combatants yet. Add Gunslingers or NPCs from the panel on the right.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {ordered.map((c) => {
              const removeAt = removalThreshold(c.tier);
              const out = c.wounds >= removeAt;
              const cap = ceiling(c.baseMax, c.wounds);
              return (
                <div key={c.id} style={{ border: "1px solid var(--ink-700)", borderLeft: `3px solid ${out ? "var(--status-dead)" : c.isPC ? "var(--rust-500)" : "var(--ink-500)"}`, padding: "var(--space-4)", opacity: out ? 0.55 : 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                      <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-title)", color: "var(--signal-amber)", minWidth: 28 }}>{c.initiative || "-"}</span>
                      <div>
                        <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: "var(--bone-50)" }}>{c.name}</div>
                        <div style={{ display: "flex", gap: "var(--space-2)", marginTop: 4, flexWrap: "wrap", alignItems: "center" }}>
                          {c.isPC ? <Tag variant="rust" size="sm">PC</Tag> : (c.kindLabel ?? (c.tier ? `Tier ${c.tier}` : null)) && <Tag variant="neutral" size="sm">{c.kindLabel ?? `Tier ${c.tier}`}</Tag>}
                          {out
                            ? <Tag variant="dead" size="sm" dot>{c.hull ? "Broken" : c.isPC ? "Out · Mortal" : "Removed"}</Tag>
                            : c.hull
                              ? <Tag variant={c.wounds >= 2 ? "danger" : c.wounds === 1 ? "warn" : "ok"} size="sm">{CONDITION[c.wounds]}</Tag>
                              : <Tag variant={c.wounds >= 2 ? "danger" : c.wounds === 1 ? "warn" : "ok"} size="sm">{c.wounds} / {removeAt} Wounds</Tag>}
                          {c.wounds >= 2 && !out && !c.hull && <Tag variant="danger" size="sm">−1d6 pools</Tag>}
                          <Tag variant="neutral" size="sm">{c.hull ? "Hull" : "Grit"} {c.hits}/{cap}</Tag>
                          {c.shock && <Tag variant="engine" size="sm" dot>Shock {c.shock.sux} sux</Tag>}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "center", flexWrap: "wrap" }}>
                      <Button size="sm" variant="danger" onClick={() => applyDamage(c.id, 1)}>−1 {c.hull ? "Hull" : "Grit"}</Button>
                      <Button size="sm" variant="danger" onClick={() => applyDamage(c.id, c.hits)}>{c.hull ? "Damage" : "Wound"}</Button>
                      {!c.hull && <Button size="sm" variant="engine" onClick={() => shockCheck(c.id)}>Shock</Button>}
                      <Button size="sm" variant="secondary" onClick={() => heal(c.id, 1)}>+1 {c.hull ? "Hull" : "Grit"}</Button>
                      <Button size="sm" variant="ghost" aria-label={`Remove ${c.name} from the encounter`} onClick={() => setList(list.filter((x) => x.id !== c.id))}>✕</Button>
                    </div>
                  </div>
                  {c.note && (
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)", margin: "var(--space-2) 0 0", lineHeight: 1.5 }}>{c.note}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {ordered.length > 0 && (
          <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", flexWrap: "wrap", alignItems: "center" }}>
            <Button onClick={rollInitiative}>Roll Initiative</Button>
            <Button variant="secondary" onClick={() => setEncounter({ round: round + 1 })}>Next Round</Button>
            <Button variant="ghost" onClick={() => setEncounter({ combatants: [], round: 1 })}>Clear</Button>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>Shock: WIL successes ≥ attack net = stands; fail by 3+ = Dropped.</span>
          </div>
        )}
      </Panel>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)", position: "sticky", top: "var(--space-5)" }}>
        <Panel tone="sunken" title="Add Combatant" label="Roster">
          {characters.length === 0 ? (
            <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>No saved Gunslingers to add.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {characters.map((pc) => (
                <Button key={pc.id} size="sm" variant="secondary" onClick={() => setList([...list, makeCombatant(pc.name, hitsCapacity(pc.characteristics), true, pc.characteristics.WIL, Math.max(2, diceFor(pc.characteristics.AGI)))])}>
                  + {pc.name}
                </Button>
              ))}
            </div>
          )}
          <Divider label="Bestiary" />
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            <select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Bestiary profile" style={inputStyle}>
              <option value="">choose a profile…</option>
              {[1, 2, 3].map((t) => (
                <optgroup key={t} label={`Tier ${t}`}>
                  {NPC_PROFILES.filter((n) => n.tier === t).map((n) => (
                    <option key={n.id} value={n.id}>{n.name}{n.kind !== "human" ? ` (${n.kind})` : ""} · Grit {n.grit}</option>
                  ))}
                </optgroup>
              ))}
            </select>
            <Button size="sm" disabled={!pick} onClick={() => { const p = NPC_PROFILES.find((n) => n.id === pick); if (p) setList([...list, fromProfile(p)]); }}>
              Add from Bestiary
            </Button>
          </div>
          <Divider label="Vehicles & Mounts" />
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            <select value={vpick} onChange={(e) => setVpick(e.target.value)} aria-label="Vehicle or mount" style={inputStyle}>
              <option value="">choose transport…</option>
              <optgroup label="Vehicles">{VEHICLE_PROFILES.filter((v) => v.kind === "vehicle").map((v) => <option key={v.id} value={v.id}>{v.name} · Hull {v.hull}</option>)}</optgroup>
              <optgroup label="Machine Mounts">{VEHICLE_PROFILES.filter((v) => v.kind === "machineMount").map((v) => <option key={v.id} value={v.id}>{v.name} · Hull {v.hull}</option>)}</optgroup>
              <optgroup label="Living Mounts">{VEHICLE_PROFILES.filter((v) => v.kind === "livingMount").map((v) => <option key={v.id} value={v.id}>{v.name} · Grit {v.grit}</option>)}</optgroup>
            </select>
            <Button size="sm" disabled={!vpick} onClick={() => { const v = VEHICLE_PROFILES.find((x) => x.id === vpick); if (v) setList([...list, fromVehicle(v)]); }}>
              Add Transport
            </Button>
          </div>
          <Divider label="Quick NPC" />
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            <input value={npcName} onChange={(e) => setNpcName(e.target.value)} placeholder="NPC name" aria-label="NPC name" style={inputStyle} />
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)", letterSpacing: "var(--ls-label)", textTransform: "uppercase" }}>
              Grit
              <input type="number" min={1} value={npcHits} onChange={(e) => setNpcHits(Math.max(1, Number(e.target.value)))} aria-label="NPC starting Grit" style={{ ...inputStyle, width: 70 }} />
            </label>
            <Button size="sm" disabled={!npcName.trim()} onClick={() => { setList([...list, makeCombatant(npcName.trim(), npcHits, false)]); setNpcName(""); }}>
              Add NPC
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  background: "var(--ink-void)",
  border: "1px solid var(--ink-600)",
  color: "var(--bone-50)",
  padding: "var(--space-2) var(--space-3)",
  fontFamily: "var(--font-mono)",
  fontSize: "var(--fs-body-s)",
};
