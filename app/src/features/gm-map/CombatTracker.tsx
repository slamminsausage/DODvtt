import React from "react";
import { Panel, Button, Tag, Divider } from "@/ui";
import { toast } from "@/lib/stores/toastStore";
import { logEvent } from "@/lib/stores/eventLog";
import { rollPool, scoreSuccesses } from "@/game/dice";
import { hitsCapacity } from "@/game/pointbuy";
import { diceFor } from "@/game/characteristics";
import {
  resolveExchange, gainReactions, spendReaction, BASE_REACTIONS, MAX_REACTIONS, type ArmorState,
} from "@/game/combat";
import { useCharacters } from "@/lib/characters/hooks";
import { useCombatStore, type Combatant } from "@/lib/stores/combatStore";
import { NPC_PROFILES, removalThreshold, type NpcProfile, VEHICLE_PROFILES, type VehicleProfile } from "@/content/data";
import type { Character } from "@/lib/characters/schema";

const CONDITION = ["Functional", "Worn", "Damaged", "Broken"];

/**
 * Encounter tracker with combat automation (Chapter 10). Initiative order,
 * Reactions (reset to 1 each round; Guard +1, Full Defense +2, cap 4), and an
 * Exchange resolver that turns an attack's Net Successes into Grit damage,
 * routes it through armor (reduce, minimum 1, spending Durability), applies the
 * Grit/Wound ladder, and auto-rolls the Shock Check. State lives in the combat
 * store, so it survives tab switches and syncs live across a campaign.
 */
function ceiling(baseMax: number, wounds: number): number {
  return Math.max(1, Math.floor(baseMax * (1 - 0.25 * wounds)));
}

function makeCombatant(name: string, baseMax: number, isPC: boolean, wil = 12, iniDice = 2, armor?: ArmorState): Combatant {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name, baseMax, hits: baseMax, wounds: 0, wil, initiative: 0, iniDice, isPC, reactions: BASE_REACTIONS, armor };
}

/** WIL score that yields a tier-appropriate Shock/Resist pool. */
const tierWil = (tier: 1 | 2 | 3) => (tier === 1 ? 6 : tier === 2 ? 12 : 14);

/** A durability track sized to the reduction (heavier armor lasts longer). */
function armorOf(reduce: number): ArmorState | undefined {
  if (reduce <= 0) return undefined;
  const durMax = reduce + 2;
  return { reduce, dur: durMax, durMax, condition: "Functional" };
}

/** Parse "Prot 1" / "Armor 2" out of an NPC or machine gear line. */
function armorFromText(text: string): ArmorState | undefined {
  const m = text.match(/(?:Prot|Armor)\s*(\d+)/i);
  return m ? armorOf(Number(m[1])) : undefined;
}

/** Best worn armor from a Gunslinger's gear, using its live Durability track. */
function armorFromPcGear(gear: Character["gear"]): ArmorState | undefined {
  let best: ArmorState | undefined;
  for (const g of gear) {
    if ((g.category ?? "gear") !== "armor") continue;
    const m = (g.rating ?? "").match(/-?(\d+)\s*Grit/i);
    const reduce = m ? Number(m[1]) : 0;
    if (reduce <= 0) continue;
    const durMax = g.armorDurMax ?? reduce + 2;
    const cand: ArmorState = { reduce, dur: g.armorDur ?? durMax, durMax, condition: g.condition ?? "Functional" };
    if (!best || cand.reduce > best.reduce) best = cand;
  }
  return best;
}

/** Instantiate a bestiary profile as an encounter combatant. */
function fromProfile(p: NpcProfile): Combatant {
  const c = makeCombatant(p.name, p.grit, false, tierWil(p.tier), p.init, armorFromText(p.gear));
  const note = [p.pools, p.gear, p.trick ? `Trick: ${p.trick}` : "", p.wantBreak].filter(Boolean).join(" · ");
  return { ...c, tier: p.tier, reactions: p.reaction || BASE_REACTIONS, note };
}

/** Instantiate a vehicle/mount: machines track Hull + condition, living mounts
 * track Grit + Wounds by grade. */
function fromVehicle(v: VehicleProfile): Combatant {
  const living = v.kind === "livingMount";
  const base = living ? (v.grit ?? 8) : (v.hull ?? 10);
  const tier = (living ? (v.wounds ?? 2) : 3) as 1 | 2 | 3;
  const armor = living ? armorFromText(v.traits) : armorOf(v.armor ?? 0);
  const stats = living
    ? `Grit ${v.grit} · ${v.wounds}W · Speed ${v.speed} (${v.handling}) · Carry ${v.carry ?? "-"} · Endurance ${v.endurance ?? "-"}`
    : `Hull ${v.hull} · Armor ${v.armor} · Speed ${v.speed} (${v.handling})${v.mass ? ` · ${v.mass}` : ""} · Range ${v.range ?? "-"} legs`;
  return { ...makeCombatant(v.name, base, false, 12, v.speed, armor), tier, hull: !living, kindLabel: living ? "Mount" : "Machine", note: `${stats} · ${v.traits}` };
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

  /** Resolve an attack of `net` Net Successes: crit damage, armor, Grit/Wound, auto-Shock. */
  const resolveHit = (id: string, net: number) => {
    const c = list.find((x) => x.id === id);
    if (!c || c.wounds >= removalThreshold(c.tier)) return;
    const res = resolveExchange({ net, grit: c.hits, baseMax: c.baseMax, wounds: c.wounds, removeAt: removalThreshold(c.tier), armor: c.armor });
    let shock = c.shock;
    if (res.wounded && !c.hull) {
      const sux = scoreSuccesses(rollPool(Math.max(1, diceFor(c.wil))));
      shock = { sux, net: res.shockNet ?? undefined };
    }
    update(id, (x) => ({ ...x, hits: res.grit, wounds: res.wounds, armor: c.armor ? res.armor : x.armor, shock }));

    const parts = [`${c.name}: ${res.band}`];
    if (res.absorbed > 0) parts.push(`armor −${res.absorbed}`);
    if (res.damage > 0) parts.push(`${res.damage} ${c.hull ? "Hull" : "Grit"}`);
    if (res.wounded) parts.push(c.hull ? `now ${CONDITION[Math.min(3, res.wounds)]}` : `Wound ${res.wounds}`);
    if (res.removed) parts.push(c.hull ? "Broken" : c.isPC ? "Mortal" : "removed");
    if (shock !== c.shock && shock?.net != null) parts.push(shock.sux >= shock.net ? `Shock held (${shock.sux}≥${shock.net})` : `Shock failed (${shock.sux}<${shock.net})`);
    if (res.counterMargin > 0) parts.push(`counter ${res.counterMargin} if Reaction spent`);
    const summary = parts.join(" · ");
    (res.wounded || res.removed ? toast.warn : toast.ok)(summary);

    // Keep the session history: the exchange, then the Wound and Shock it caused.
    logEvent("damage", c.name, `Net ${net >= 0 ? `+${net}` : net} · ${summary}`);
    if (res.wounded) {
      logEvent("wound", c.name, res.removed
        ? (c.hull ? "Broken and out of the fight." : c.isPC ? "Wound 3, Mortal and dying." : "Removed from the fight.")
        : `Takes Wound ${res.wounds}. Grit resets to ${res.grit}.`);
    }
    if (shock !== c.shock && shock?.net != null) {
      logEvent("shock", c.name, shock.sux >= shock.net
        ? `Shock Check held, ${shock.sux} vs ${shock.net}.`
        : `Shock Check failed, ${shock.sux} vs ${shock.net}. Attacker chooses a result.`);
    }
  };

  const setReactions = (id: string, fn: (r: number) => number) =>
    update(id, (c) => ({ ...c, reactions: fn(c.reactions ?? BASE_REACTIONS) }));

  // Initiative is the AGI pool (reflexes) summed; NPCs default to 2d6.
  const rollInitiative = () =>
    setList([...list].map((c) => ({ ...c, initiative: rollPool(Math.max(2, c.iniDice ?? 2)).reduce((a, b) => a + b, 0) })));

  // Next round: reset each combatant's Reactions to 1 and clear last turn's Shock.
  const nextRound = () =>
    setEncounter({ round: round + 1, combatants: list.map((c) => ({ ...c, reactions: BASE_REACTIONS, shock: undefined })) });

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
            {ordered.map((c) => (
              <CombatantRow
                key={c.id}
                c={c}
                onResolve={(net) => resolveHit(c.id, net)}
                onDamage={(n) => applyDamage(c.id, n)}
                onHeal={() => heal(c.id, 1)}
                onShock={() => shockCheck(c.id)}
                onReactions={(fn) => setReactions(c.id, fn)}
                onRemove={() => setList(list.filter((x) => x.id !== c.id))}
              />
            ))}
          </div>
        )}
        {ordered.length > 0 && (
          <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", flexWrap: "wrap", alignItems: "center" }}>
            <Button onClick={rollInitiative}>Roll Initiative</Button>
            <Button variant="secondary" onClick={nextRound}>Next Round</Button>
            <Button variant="ghost" onClick={() => setEncounter({ combatants: [], round: 1 })}>Clear</Button>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>Resolve applies crit damage, armor, Wounds, and the Shock Check from Net Successes.</span>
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
                <Button key={pc.id} size="sm" variant="secondary" onClick={() => setList([...list, makeCombatant(pc.name, hitsCapacity(pc.characteristics), true, pc.characteristics.WIL, Math.max(2, diceFor(pc.characteristics.AGI)), armorFromPcGear(pc.gear))])}>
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

interface RowProps {
  c: Combatant;
  onResolve: (net: number) => void;
  onDamage: (n: number) => void;
  onHeal: () => void;
  onShock: () => void;
  onReactions: (fn: (r: number) => number) => void;
  onRemove: () => void;
}

/** One initiative row: status tags, Reactions controls, and the Exchange resolver. */
function CombatantRow({ c, onResolve, onDamage, onHeal, onShock, onReactions, onRemove }: RowProps) {
  const [net, setNet] = React.useState(2);
  const removeAt = removalThreshold(c.tier);
  const out = c.wounds >= removeAt;
  const cap = ceiling(c.baseMax, c.wounds);
  const reactions = c.reactions ?? BASE_REACTIONS;
  const shockHeld = c.shock?.net != null ? c.shock.sux >= c.shock.net : null;

  return (
    <div style={{ border: "1px solid var(--ink-700)", borderLeft: `3px solid ${out ? "var(--status-dead)" : c.isPC ? "var(--rust-500)" : "var(--ink-500)"}`, padding: "var(--space-4)", opacity: out ? 0.55 : 1 }}>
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
              {c.armor && c.armor.reduce > 0 && (
                <Tag variant={c.armor.condition === "Functional" ? "solid" : c.armor.condition === "Worn" ? "warn" : "danger"} size="sm">
                  Armor −{c.armor.reduce} · {c.armor.dur}/{c.armor.durMax}{c.armor.condition !== "Functional" ? ` ${c.armor.condition}` : ""}
                </Tag>
              )}
              {!out && <Tag variant={reactions > 0 ? "engine" : "neutral"} size="sm" dot={reactions > 0}>R {reactions}</Tag>}
              {c.shock && (
                shockHeld == null
                  ? <Tag variant="engine" size="sm" dot>Shock {c.shock.sux} sux</Tag>
                  : <Tag variant={shockHeld ? "ok" : "danger"} size="sm" dot>Shock {shockHeld ? "held" : "failed"} {c.shock.sux}/{c.shock.net}</Tag>
              )}
            </div>
          </div>
        </div>
        <Button size="sm" variant="ghost" aria-label={`Remove ${c.name} from the encounter`} onClick={onRemove}>✕</Button>
      </div>

      {!out && (
        <div style={{ display: "flex", gap: "var(--space-4)", marginTop: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }}>
          {/* Exchange resolver */}
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <span className="dod-label" style={{ color: "var(--text-muted)" }}>Net</span>
            <Button size="sm" variant="secondary" aria-label={`Fewer net successes vs ${c.name}`} onClick={() => setNet((n) => n - 1)}>−</Button>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color: net >= 0 ? "var(--signal-amber)" : "var(--heat-400)", minWidth: 26, textAlign: "center" }}>{net >= 0 ? `+${net}` : net}</span>
            <Button size="sm" variant="secondary" aria-label={`More net successes vs ${c.name}`} onClick={() => setNet((n) => n + 1)}>+</Button>
            <Button size="sm" variant="danger" aria-label={`Resolve a hit on ${c.name}`} onClick={() => onResolve(net)}>Resolve</Button>
          </div>
          {/* Reactions */}
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <Button size="sm" variant="secondary" disabled={reactions >= MAX_REACTIONS} title="Guard: +1 Reaction until your next turn." onClick={() => onReactions((r) => gainReactions(r, 1))}>Guard</Button>
            <Button size="sm" variant="secondary" disabled={reactions >= MAX_REACTIONS} title="Full Defense: +2 Reactions and +1d6 defensive rolls; no attack." onClick={() => onReactions((r) => gainReactions(r, 2))}>Full Def</Button>
            <Button size="sm" variant="ghost" disabled={reactions <= 0} title="Spend a Reaction to oppose an action." onClick={() => onReactions(spendReaction)}>Spend R</Button>
          </div>
          {/* Manual fine control */}
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <Button size="sm" variant="secondary" onClick={() => onDamage(1)}>−1 {c.hull ? "Hull" : "Grit"}</Button>
            <Button size="sm" variant="secondary" onClick={onHeal}>+1</Button>
            {!c.hull && <Button size="sm" variant="engine" onClick={onShock}>Shock</Button>}
          </div>
        </div>
      )}

      {c.note && (
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)", margin: "var(--space-2) 0 0", lineHeight: 1.5 }}>{c.note}</p>
      )}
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
