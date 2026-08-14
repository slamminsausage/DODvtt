import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Panel, Button, Tag, Stamp, StatBlock, DicePool, HeatGauge } from "@/ui";
import { CHARACTERISTICS, diceFor, woundDicePenalty, type CharAbbr } from "@/game/characteristics";
import { rollPool, scoreSuccesses, outcomeBand, criticalRank } from "@/game/dice";
import { hitsCapacity } from "@/game/pointbuy";
import { applyConsumable } from "@/game/consumables";
import {
  reloadWeapon, spendUse, spendAmmo, tracksAmmo, tracksUses, tracksArmorDur, absorbHit, isUsable,
  weaponFireModes, canFire, weaponAttack, rollContribution, type FireMode,
} from "@/game/gear";
import { effectFromConsumable, rollEffectBonus } from "@/game/effects";
import {
  skillDice, resistanceBand, totalBubbles, roleStates, ROLE_BUBBLE_CAP, POINTS_PER_DIE,
} from "@/game/progression";
import { SKILLS, ROLES, ROLE_PACKAGE_BY_NAME, LOADOUTS, makePerk, type PerkOption, GEAR_CATALOG, GEAR_SUBTYPES, gearFromCatalog, type GearCatalogItem } from "@/content/data";
import { withGearCounters } from "@/game/gear";
import { unlockedPrimaryTiers, unlockedSecondaryTiers, mutationRoles } from "@/game/loadout";
import { useCharacter, useSaveCharacter } from "@/lib/characters/hooks";
import { useRollLog } from "@/lib/stores/rollLog";
import { useTableStore } from "@/lib/stores/tableStore";
import { toast } from "@/lib/stores/toastStore";
import { newId, type Character } from "@/lib/characters/schema";
import type { GearCondition, GearCategory } from "@/content/schema/world";

const COND_CYCLE: GearCondition[] = ["Functional", "Worn", "Damaged", "Broken"];
const COND_VARIANT: Record<GearCondition, "ok" | "warn" | "danger" | "dead" | "rust"> = {
  Functional: "ok", Worn: "warn", Damaged: "danger", Broken: "dead", Falsified: "rust",
};
const GEAR_GROUPS: { key: GearCategory; label: string }[] = [
  { key: "weapon", label: "Weapons" },
  { key: "armor", label: "Armor" },
  { key: "gear", label: "Other Gear" },
];

/** Trackable combat/status conditions (toggle on the sheet; effects are reference). */
const CONDITIONS: { name: string; note: string }[] = [
  { name: "Exposed", note: "−1d6 defense vs ranged until your next turn." },
  { name: "Disoriented", note: "Imposed by some effects; clears per the effect's text." },
  { name: "Prone", note: "Movement halved; −1d6 ranged defense." },
  { name: "Disarmed", note: "Primary weapon knocked away." },
  { name: "Suppressed", note: "Pinned; acting draws fire." },
  { name: "Dropped", note: "Roll 1d6: out of the conflict that many rounds, prone, no actions or Reactions." },
];

interface Roll { label: string; dice: number; baseDice: number; abbr: CharAbbr; values: number[]; sux: number; disadv: boolean; other?: number[] }

/** Narrate an outcome from Net Successes (successes minus GM opposition).
 * Critical success starts at +3; each further +3 is another Critical Rank and
 * grants one more improvement (Core Rulebook, Chapter 2). */
function outcomeText(net: number): string {
  const rank = criticalRank(net);
  if (rank > 0) return `▲ CRITICAL RANK ${rank}, intent stands with ${rank} improvement${rank === 1 ? "" : "s"}.`;
  if (net >= 1) return "△ SUCCESS, intent achieved.";
  if (net === 0) return "◇ SUCCESS AT A COST, achieved but the situation exacts a price.";
  if (net >= -2) return "▽ FAILURE, the intent fails and a consequence lands.";
  return "▼ CATASTROPHIC, the intent fails and the fallout is severe.";
}

const BAND_VARIANT: Record<string, "dead" | "danger" | "warn" | "ok" | "engine"> = {
  catastrophic: "dead", failure: "danger", cost: "warn", success: "ok", critical: "engine",
};

/** The rating of a catalog item: range/capacity for weapons, protection for armor, uses for supplies. */
function catalogRating(g: GearCatalogItem): string {
  if (g.category === "weapon") return [g.range, g.capacity && `Cap ${g.capacity}`].filter(Boolean).join(" · ");
  if (g.category === "armor") return [g.protection, g.dur != null && `Dur ${g.dur}`].filter(Boolean).join(" · ");
  if (g.uses) return `${g.uses} use${g.uses === "1" ? "" : "s"}`;
  return "";
}
/** Full detail line (rating + bonus + price + acquisition Heat + traits) for the catalog hover tooltip. */
function catalogDetail(g: GearCatalogItem): string {
  return [catalogRating(g), g.bonus, g.price != null && `${g.price} SU`, g.acqHeat && `Acq Heat ${g.acqHeat}`, g.traits].filter(Boolean).join(" · ");
}

/** Serialize a Gunslinger to a plain-text dossier for export / sharing. */
function characterToText(pc: Character): string {
  const L: string[] = [];
  L.push(pc.name || "Unnamed Gunslinger");
  const tags = [pc.role, pc.secondaryRole && `2nd: ${pc.secondaryRole}`, pc.lineageId, pc.settlement].filter(Boolean);
  if (tags.length) L.push(tags.join(" · "));
  if (pc.tagline) L.push(`"${pc.tagline}"`);
  L.push("");
  L.push("CHARACTERISTICS");
  for (const c of CHARACTERISTICS) L.push(`  ${c.abbr}  ${pc.characteristics[c.abbr]}  (${diceFor(pc.characteristics[c.abbr])}d6)`);
  L.push("");
  L.push(`Grit ${hitsCapacity(pc.characteristics)} · Wounds ${pc.wounds}/3 · Move ${pc.movement} sq`);
  if (pc.conditions.length) L.push(`Conditions: ${pc.conditions.join(", ")}`);
  const trained = SKILLS.filter((s) => (pc.skillPoints[s.name] ?? 0) > 0);
  if (trained.length) {
    L.push("");
    L.push("SKILLS");
    for (const s of trained) {
      const p = pc.skillPoints[s.name] ?? 0;
      L.push(`  ${s.name} (${s.characteristic}), ${p} pts${skillDice(p) > 0 ? ` (+${skillDice(p)}d6)` : " (untrained)"}`);
    }
  }
  const roleBubbles = Object.entries(pc.bubbles).filter(([, n]) => n > 0);
  if (roleBubbles.length) {
    L.push("");
    L.push("ROLES");
    for (const [role, n] of roleBubbles) L.push(`  ${role}, ${n} bubbles`);
  }
  if (pc.perks.length) {
    L.push("");
    L.push("PERKS");
    for (const perk of pc.perks) L.push(`  ${perk.name}: ${perk.text}`);
  }
  if (pc.gear.length) {
    L.push("");
    L.push("GEAR");
    for (const g of pc.gear) {
      const counter = g.ammoMax != null ? ` ammo ${g.ammo}/${g.ammoMax}` : g.usesRemaining != null ? ` ${g.usesRemaining} use(s)` : "";
      L.push(`  ${g.name}${g.rating ? ` [${g.rating}]` : ""}${g.bonus ? ` ${g.bonus}` : ""}${counter} · ${g.condition}`);
    }
  }
  L.push("");
  L.push(`Credits ${pc.credits} VC · Scrap ${pc.scrap} SU`);
  if (pc.notes.trim()) {
    L.push("");
    L.push("NOTES");
    L.push(pc.notes.trim());
  }
  return L.join("\n");
}

/** The interactive Gunslinger sheet. Edits persist to the store. */
export function SheetPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: pc, isLoading } = useCharacter(id);
  const save = useSaveCharacter();
  const rollLog = useRollLog();
  const { sceneHeat, bumpSceneHeat, setSceneHeat } = useTableStore();

  const [roll, setRoll] = React.useState<Roll | null>(null);
  const [useMsg, setUseMsg] = React.useState<string | null>(null);
  const [tab, setTab] = React.useState<"skills" | "roles" | "gear" | "loadout">("skills");
  /** Situational modifier dice added to the acting pool, and the GM opposition to beat. */
  const [modDice, setModDice] = React.useState(0);
  const [difficulty, setDifficulty] = React.useState(0);
  /** Custom quick-add gear form (for improvised / homebrew items). */
  const [gearForm, setGearForm] = React.useState<{ name: string; category: GearCategory }>({ name: "", category: "gear" });
  /** The catalog item selected in the Add-gear picker, awaiting Buy or Add-free. */
  const [catalogPick, setCatalogPick] = React.useState("");

  // Surface save errors as toasts rather than silently failing.
  React.useEffect(() => {
    if (save.isError) toast.error(`Save failed: ${save.error instanceof Error ? save.error.message : "unknown error"}`);
  }, [save.isError, save.error]);

  if (isLoading) return <span className="dod-label">Loading sheet…</span>;
  if (!pc) {
    return (
      <div>
        <p style={{ fontFamily: "var(--font-body)", color: "var(--text-body)", marginBottom: "var(--space-4)" }}>That Gunslinger isn't on the roster.</p>
        <Button onClick={() => navigate("/characters")}>Back to Roster</Button>
      </div>
    );
  }

  const mortal = pc.wounds >= 3;

  /** Roll a pool; untrained skills roll the Characteristic pool at disadvantage.
   * Wounds subtract dice by the governing Characteristic (physical hit first).
   * Primed item effects that match `abbr` add dice and single-use ones are then
   * spent; a weapon fire also passes extra dice and an ammunition cost. */
  const doRoll = (
    label: string,
    baseDice: number,
    abbr: CharAbbr,
    disadv = false,
    opts?: { extraDice?: number; gearId?: string; ammoCost?: number },
  ) => {
    const eff = rollEffectBonus(pc.activeEffects, abbr);
    const extra = (opts?.extraDice ?? 0) + eff.bonus + modDice;
    const dice = Math.max(1, baseDice + extra - woundDicePenalty(pc.wounds, abbr));
    let values: number[];
    let sux: number;
    let other: number[] | undefined;

    if (disadv) {
      const poolA = rollPool(dice);
      const poolB = rollPool(dice);
      const suxA = scoreSuccesses(poolA), suxB = scoreSuccesses(poolB);
      const worse = suxB < suxA ? poolB : poolA;
      sux = scoreSuccesses(worse);
      values = worse;
      other = worse === poolA ? poolB : poolA;
    } else {
      values = rollPool(dice);
      sux = scoreSuccesses(values);
    }

    const modLabel = modDice !== 0 ? ` ${modDice > 0 ? "+" : ""}${modDice}d6 mod` : "";
    const effLabel = eff.bonus > 0 ? ` +${eff.bonus}d6 primed` : "";
    setRoll({ label: label + effLabel + modLabel, dice, baseDice, abbr, values, sux, disadv, other });

    // Persist spent ammunition and consumed single-use effects in one write.
    const changes: Partial<Character> = {};
    if (eff.consumeIds.length) changes.activeEffects = (pc.activeEffects ?? []).filter((e) => !eff.consumeIds.includes(e.id));
    if (opts?.gearId && opts.ammoCost) changes.gear = pc.gear.map((x) => (x.id === opts.gearId ? spendAmmo(x, opts.ammoCost!) : x));
    if (Object.keys(changes).length) patch(changes);

    // Log to shared roll log so the table sees sheet rolls, net of the GM opposition.
    const net = sux - difficulty;
    const outcome = outcomeBand(net);
    rollLog.add({
      intent: label + effLabel + modLabel,
      pool: dice,
      values,
      successes: sux,
      difficulty,
      net,
      band: outcome.band,
      bandLabel: outcome.label,
    });
  };

  /** Fire a weapon: roll its attack pool for the chosen mode and spend ammo. */
  const fireWeaponAttack = (g: Character["gear"][number], mode: FireMode) => {
    const { char, skill } = weaponAttack(g);
    const pts = pc.skillPoints[skill] ?? 0;
    const weaponDice = rollContribution(g, skill, skillNames).dice;
    const base = diceFor(pc.characteristics[char]) + skillDice(pts) + weaponDice + mode.bonusDice;
    const disadv = skillDice(pts) === 0;
    const label = mode.suppressive ? `${g.name} · Suppressive (vs WIL, no damage)` : `${g.name} · ${mode.name}`;
    doRoll(label, base, char, disadv, {
      gearId: g.id,
      ammoCost: mode.ammoCost,
    });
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
  const woundCeiling = Math.max(1, Math.floor(gritMax * (1 - 0.25 * pc.wounds)));
  const proficient = ROLE_PACKAGE_BY_NAME[pc.role ?? ""]?.skills ?? [];
  const skillNames = SKILLS.map((s) => s.name);

  const applyGearConsumable = (g: Character["gear"][number]) => {
    const r = applyConsumable(g.name, { grit: Math.min(pc.grit, woundCeiling), ceiling: woundCeiling });
    const primed = effectFromConsumable(g);
    const spent = spendUse(g);
    const depleted = tracksUses(spent) && (spent.usesRemaining ?? 0) <= 0;
    const left = tracksUses(spent) ? ` (${spent.usesRemaining} left)` : "";
    setUseMsg(primed ? `${g.name}: ${primed.label} primed until used.${left}` : (depleted ? `${r.message} Last charge used.` : `${r.message}${left}`));
    const gear = depleted
      ? pc.gear.filter((x) => x.id !== g.id)
      : pc.gear.map((x) => (x.id === g.id ? spent : x));
    patch({
      grit: r.grit,
      gear,
      ...(primed ? { activeEffects: [...(pc.activeEffects ?? []), primed] } : {}),
    });
  };

  const clearEffect = (id: string) =>
    patch({ activeEffects: (pc.activeEffects ?? []).filter((e) => e.id !== id) });
  const reloadGear = (gearId: string) =>
    patch({ gear: pc.gear.map((x) => (x.id === gearId ? reloadWeapon(x) : x)) });

  /** Add the selected catalog item. When buy is true, its SU price is deducted
   * from Scrap (blocked if funds are short); otherwise it is granted for free. */
  const addCatalogGear = (item: GearCatalogItem, buy: boolean) => {
    if (buy && item.price != null) {
      if (pc.scrap < item.price) {
        toast.error(`Not enough Scrap: ${item.name} costs ${item.price} SU, you have ${pc.scrap}.`);
        return;
      }
      patch({ gear: [...pc.gear, gearFromCatalog(item)], scrap: pc.scrap - item.price });
      toast.ok(`Bought ${item.name} for ${item.price} SU · ${pc.scrap - item.price} SU left.`);
    } else {
      patch({ gear: [...pc.gear, gearFromCatalog(item)] });
      toast.ok(`Added ${item.name}.`);
    }
    setCatalogPick("");
  };
  /** Add an improvised / homebrew item from the quick-add form. */
  const addCustomGear = () => {
    const name = gearForm.name.trim();
    if (!name) return;
    const g = withGearCounters({ id: newId(), name, category: gearForm.category, condition: "Functional" });
    patch({ gear: [...pc.gear, g] });
    setGearForm({ name: "", category: "gear" });
    toast.ok(`Added ${name}.`);
  };
  const removeGear = (gearId: string) => patch({ gear: pc.gear.filter((x) => x.id !== gearId) });

  /** Absorb one reduced hit with armor; toast when it drops a condition state. */
  const absorbArmorHit = (gearId: string) => {
    const cur = pc.gear.find((x) => x.id === gearId);
    if (!cur) return;
    const next = absorbHit(cur);
    if (next.condition !== cur.condition) toast.warn(`${cur.name} drops to ${next.condition}; Durability refills.`);
    patch({ gear: pc.gear.map((x) => (x.id === gearId ? next : x)) });
  };

  const unlockedAdjacent = new Set<string>();
  for (const s of SKILLS) {
    if ((pc.skillPoints[s.name] ?? 0) >= POINTS_PER_DIE) for (const a of s.adjacent ?? []) unlockedAdjacent.add(a);
  }
  const investable = (name: string) =>
    proficient.includes(name) || (pc.skillPoints[name] ?? 0) > 0 || unlockedAdjacent.has(name);

  const pool = pc.skillPointPool;
  const spendSkill = (name: string) => {
    if (pool <= 0) return;
    patch({ skillPoints: { ...pc.skillPoints, [name]: (pc.skillPoints[name] ?? 0) + 1 }, skillPointPool: pool - 1 });
  };
  const refundSkill = (name: string) => {
    const pts = pc.skillPoints[name] ?? 0;
    if (pts <= 0) return;
    const skillPoints = { ...pc.skillPoints, [name]: pts - 1 };
    if (skillPoints[name] <= 0) delete skillPoints[name];
    patch({ skillPoints, skillPointPool: pool + 1 });
  };

  const addBubble = (role: string, delta: number) => {
    const cur = pc.bubbles[role] ?? 0;
    const next = Math.max(0, Math.min(ROLE_BUBBLE_CAP, cur + delta));
    if (next === cur) return;
    patch({ bubbles: { ...pc.bubbles, [role]: next }, skillPointPool: Math.max(0, pool + (next - cur)) });
  };

  // Chapter 4: the held Primary keeps the seat unless a rival leads by 3+.
  const states = roleStates(pc.bubbles, pc.role);
  const primaryRole = states.primary ?? pc.role;
  const secondaryRole = states.secondary;

  // Signature Loadout: choose one option per unlocked slot (label = slot key).
  const slotChoice = (label: string) => pc.perks.find((p) => p.label === label);
  const setSlot = (label: string, opt: PerkOption | null) => {
    const others = pc.perks.filter((p) => p.label !== label);
    patch({ perks: opt ? [...others, makePerk(label, opt)] : others });
  };

  return (
    <div className="dod-sheet" style={{ maxWidth: "var(--w-content)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-5)", marginBottom: "var(--space-6)", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-5)" }}>
          <Button className="dod-print-hide" variant="ghost" size="sm" onClick={() => navigate("/characters")} iconLeft={<span>←</span>}>Roster</Button>
          <div className="dod-print-hide" style={{ width: 1, height: 34, background: "var(--ink-600)" }} />
          <div>
            <h1 style={{ fontSize: "var(--fs-display-m)", lineHeight: 0.9 }}>{pc.name}</h1>
            <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-2)", flexWrap: "wrap" }}>
              {primaryRole && <Tag role={primaryRole as never} size="sm">{primaryRole}</Tag>}
              {secondaryRole && <Tag variant="neutral" size="sm">2nd · {secondaryRole}</Tag>}
              {pc.lineageId && <Tag variant="neutral" size="sm">{pc.lineageId}</Tag>}
              {pc.settlement && <Tag variant="neutral" size="sm">{pc.settlement}</Tag>}
            </div>
          </div>
        </div>
        <div className="dod-print-hide" style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="ghost"
            title="Copy this sheet as plain text"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(characterToText(pc));
                toast.ok("Sheet copied to clipboard.");
              } catch {
                toast.error("Couldn't access the clipboard.");
              }
            }}
          >
            Copy
          </Button>
          <Button size="sm" variant="ghost" title="Print this sheet" onClick={() => window.print()}>Print</Button>
          <Button size="sm" variant="secondary" onClick={() => navigate(`/characters/${pc.id}/edit`)}>Edit</Button>
        </div>
      </div>

      <div className="dod-responsive-grid" style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: "var(--space-6)", alignItems: "start" }}>
        {/* MAIN */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <div>
            <div className="dod-label" style={{ marginBottom: "var(--space-2)" }}>Characteristics · click to roll</div>
            <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
              {CHARACTERISTICS.map((c) => (
                <button
                  key={c.abbr}
                  onClick={() => doRoll(`${c.name} Check`, diceFor(pc.characteristics[c.abbr]), c.abbr)}
                  aria-label={`Roll ${c.name} (${pc.characteristics[c.abbr]})`}
                  style={{ cursor: "pointer", background: "none", border: "none", padding: 0 }}
                >
                  <StatBlock size="sm" abbr={c.abbr} value={pc.characteristics[c.abbr]} active={pc.characteristics[c.abbr] >= 16} />
                </button>
              ))}
            </div>
            {pc.wounds > 0 && (
              <div style={{ marginTop: "var(--space-2)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--heat-400)" }}>
                WOUNDED · −{pc.wounds >= 2 ? 2 : 1}d6 physical{pc.wounds >= 2 ? " · −1d6 all else" : ""}{mortal ? " · MORTAL: out of action" : ""}
              </div>
            )}
          </div>

          {/* Primed effects stay visible across tabs so buffs are not forgotten. */}
          {(pc.activeEffects ?? []).length > 0 && (
            <div className="dod-print-hide" style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap", border: "1px solid var(--signal-amber-dim)", background: "rgba(230,160,60,0.08)", padding: "var(--space-2) var(--space-3)" }}>
              <span className="dod-label" style={{ color: "var(--signal-amber)" }}>Primed</span>
              {(pc.activeEffects ?? []).map((e) => (
                <span key={e.id} style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-2)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--bone-100)" }}>
                  {e.source}<span style={{ color: "var(--signal-amber)" }}>{e.label}</span>
                  <span style={{ color: "var(--text-faint)" }}>{e.consumeOnUse ? "next roll" : "held"}</span>
                  <button onClick={() => clearEffect(e.id)} aria-label={`Clear ${e.source}`} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "var(--fs-micro)", padding: 0 }}>✕</button>
                </span>
              ))}
            </div>
          )}

          {/* Section tabs, so the whole sheet fits without scrolling. */}
          <div className="dod-print-hide" style={{ display: "flex", gap: "var(--space-2)" }}>
            {([["skills", "Skills"], ["roles", "Roles & Bubbles"], ["gear", "Gear"], ["loadout", "Loadout"]] as const).map(([id, label]) => (
              <Button key={id} size="sm" variant={tab === id ? "primary" : "secondary"} style={{ flex: 1 }} onClick={() => setTab(id)}>{label}</Button>
            ))}
          </div>

          {/* Skills */}
          <div className="dod-tab-panel" style={{ display: tab === "skills" ? undefined : "none" }}>
          <Panel tone="dark" title="Skills" label={pool > 0 ? `${pool} SP to spend` : "Click to roll"}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 var(--space-6)" }}>
              {(["STR", "AGI", "INT", "WIL", "CHA", "TEC"] as CharAbbr[]).map((abbr) => (
                <div key={abbr} style={{ marginBottom: "var(--space-3)" }}>
                  <div className="dod-label" style={{ color: "var(--text-muted)", marginBottom: "var(--space-1)" }}>{abbr}</div>
                  {SKILLS.filter((s) => s.characteristic === abbr).map((s) => {
                    const pts = pc.skillPoints[s.name] ?? 0;
                    const prof = proficient.includes(s.name);
                    const dice = diceFor(pc.characteristics[abbr]) + skillDice(pts);
                    return (
                      <SkillRow
                        key={s.id}
                        skill={s.name}
                        points={pts}
                        dice={dice}
                        proficient={prof}
                        untrained={skillDice(pts) === 0}
                        description={s.description}
                        canInvest={pool > 0 && investable(s.name)}
                        canRefund={pts > 0}
                        onInvest={() => spendSkill(s.name)}
                        onRefund={() => refundSkill(s.name)}
                        onRoll={() => doRoll(`${s.name} (${abbr})`, dice, abbr, skillDice(pts) === 0)}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="dod-print-hide" style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", marginTop: "var(--space-2)" }}>
              Skills with fewer than {POINTS_PER_DIE} points are untrained and roll the Characteristic pool at disadvantage. Every {POINTS_PER_DIE} points is +1d6.
            </div>
          </Panel>

          </div>

          {/* Roles & Bubbles */}
          <div className="dod-tab-panel" style={{ display: tab === "roles" ? undefined : "none" }}>
          <Panel tone="dark" title="Roles & Bubbles" label={`${totalBubbles(pc.bubbles)} total · Primary ${primaryRole ?? "-"}`}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {ROLES.map((r) => {
                const n = pc.bubbles[r] ?? 0;
                const band = resistanceBand(n);
                const isPrimary = r === primaryRole;
                const isSecondary = r === secondaryRole;
                return (
                  <div key={r} style={{ display: "grid", gridTemplateColumns: "120px 1fr auto", alignItems: "center", gap: "var(--space-3)" }}>
                    <span style={{ display: "flex", flexDirection: "column" }}>
                      <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "var(--fs-body-s)", textTransform: "uppercase", color: n > 0 ? "var(--bone-100)" : "var(--bone-400)" }}>{r}</span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.1em", color: isPrimary ? "var(--rust-400)" : isSecondary ? "var(--signal-amber)" : "var(--text-faint)" }}>
                        {isPrimary ? "PRIMARY · " : isSecondary ? "SECONDARY · " : ""}{band.name.toUpperCase()}
                      </span>
                    </span>
                    <BubbleTrack value={n} />
                    <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--signal-amber)", minWidth: 34, textAlign: "right" }}>{n}/{ROLE_BUBBLE_CAP}</span>
                      <Micro label={`Remove ${r} bubble`} onClick={() => addBubble(r, -1)}>−</Micro>
                      <Micro label={`Add ${r} bubble`} onClick={() => addBubble(r, +1)}>+</Micro>
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="dod-print-hide" style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", marginTop: "var(--space-3)" }}>
              Each bubble grants +1 Skill Point. Bands: Emergent 0–9, Established 10–19, Vector 20–29, Symbol 30.
            </div>
          </Panel>

          </div>

          {/* Equipment */}
          <div className="dod-tab-panel" style={{ display: tab === "gear" ? undefined : "none" }}>
          <Panel tone="dark" title="Equipment" label="Track ammo · use supplies · click durability">
            {useMsg && (
              <p style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--signal-amber)", margin: "0 0 var(--space-3)" }}>{useMsg}</p>
            )}
            {pc.gear.length === 0 ? (
              <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>No gear logged yet. Add some from the catalog below.</p>
            ) : (
              GEAR_GROUPS.map(({ key, label }) => {
                const items = pc.gear.filter((g) => (g.category ?? "gear") === key);
                if (items.length === 0) return null;
                return (
                  <div key={key} style={{ marginBottom: "var(--space-4)" }}>
                    <div className="dod-label" style={{ color: "var(--text-muted)", marginBottom: "var(--space-2)" }}>{label}</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                      {items.map((g) => {
                        const hasAmmo = tracksAmmo(g);
                        const hasUses = tracksUses(g);
                        const hasArmorDur = tracksArmorDur(g);
                        const empty = hasAmmo && (g.ammo ?? 0) <= 0;
                        const isWeapon = (g.category ?? "gear") === "weapon";
                        const isConsumable = !isWeapon && (g.subtype === "Consumable" || hasUses);
                        const modes = isWeapon ? weaponFireModes(g) : [];
                        return (
                          <div key={g.id} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", justifyContent: "space-between", borderBottom: "1px solid var(--ink-800)", paddingBottom: "var(--space-2)" }}>
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-100)" }}>{g.name}</span>
                              <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)", marginTop: 2 }}>
                                {[g.rating, g.bonus].filter(Boolean).join(" · ") || "-"}
                              </div>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap", justifyContent: "flex-end" }}>
                              {isWeapon && modes.map((m) => (
                                <Button
                                  key={m.name}
                                  className="dod-print-hide"
                                  size="sm"
                                  variant={m.name === "Fire" ? "engine" : "secondary"}
                                  disabled={mortal || !canFire(g, m)}
                                  title={m.suppressive
                                    ? `Suppressive: spend ${m.ammoCost} rounds, roll Firearms vs the highest WIL of up to 3 targets. No damage.`
                                    : m.ammoCost > 0 ? `${m.name}: spend ${m.ammoCost} round${m.ammoCost > 1 ? "s" : ""}${m.bonusDice ? `, +${m.bonusDice}d6` : ""}` : m.name}
                                  aria-label={`${m.name} ${g.name}`}
                                  onClick={() => fireWeaponAttack(g, m)}
                                >
                                  {m.name}
                                </Button>
                              ))}
                              {hasAmmo && (
                                <span className="dod-print-hide" style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-2)" }}>
                                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: empty ? "var(--heat-400)" : "var(--signal-amber)", minWidth: 46, textAlign: "right" }}>
                                    ⦿ {g.ammo}/{g.ammoMax}
                                  </span>
                                  <Button size="sm" variant="ghost" disabled={(g.ammo ?? 0) >= (g.ammoMax ?? 0)} aria-label={`Reload ${g.name}`} onClick={() => reloadGear(g.id)}>Reload</Button>
                                </span>
                              )}
                              {isConsumable && (
                                <span className="dod-print-hide" style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-2)" }}>
                                  {hasUses && (
                                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--bone-300)" }}>{g.usesRemaining} left</span>
                                  )}
                                  <Button size="sm" variant="engine" aria-label={`Use ${g.name}`} onClick={() => applyGearConsumable(g)}>Use</Button>
                                </span>
                              )}
                              {hasArmorDur && (
                                <span className="dod-print-hide" style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-2)" }}>
                                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--signal-amber)", minWidth: 52, textAlign: "right" }}>
                                    ▣ {g.armorDur}/{g.armorDurMax}
                                  </span>
                                  <Button size="sm" variant="engine" disabled={mortal || !isUsable(g.condition)} title="Absorb one reduced hit: spend 1 Durability. At 0 the armor drops a condition state and Durability refills." aria-label={`Absorb a hit with ${g.name}`} onClick={() => absorbArmorHit(g.id)}>Absorb</Button>
                                </span>
                              )}
                              <button
                                onClick={() => cycleGear(g.id)}
                                aria-label={`${g.name} condition: ${g.condition ?? g.durability}. Click to cycle.`}
                                style={{ background: "transparent", border: "none", padding: 0, cursor: g.condition === "Falsified" ? "default" : "pointer" }}
                              >
                                <Tag variant={COND_VARIANT[g.condition as GearCondition]} size="sm" dot>{g.durability ?? g.condition}</Tag>
                              </button>
                              <Button className="dod-print-hide" size="sm" variant="ghost" aria-label={`Remove ${g.name}`} onClick={() => removeGear(g.id)}>✕</Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}

            {/* Add gear: the full Core Rulebook catalog, plus a custom quick-add. */}
            <div className="dod-print-hide" style={{ borderTop: "1px solid var(--ink-700)", marginTop: "var(--space-4)", paddingTop: "var(--space-4)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-2)" }}>
                <span className="dod-label" style={{ color: "var(--text-muted)" }}>Add gear</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--signal-amber)" }}>{pc.scrap} SU</span>
              </div>
              <select
                value={catalogPick}
                aria-label="Add gear from the catalog"
                onChange={(e) => setCatalogPick(e.target.value)}
                style={{ width: "100%", background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)" }}
              >
                <option value="">Select from the catalog…</option>
                {GEAR_SUBTYPES.map((sub) => (
                  <optgroup key={sub} label={sub}>
                    {GEAR_CATALOG.filter((g) => g.subtype === sub).map((g) => {
                      const tail = [catalogRating(g), g.bonus, g.price != null ? `${g.price} SU` : ""].filter(Boolean).join(" · ");
                      return (
                        <option key={g.name} value={g.name} title={catalogDetail(g)}>{g.name}{tail ? ` — ${tail}` : ""}</option>
                      );
                    })}
                  </optgroup>
                ))}
              </select>
              {(() => {
                const sel = GEAR_CATALOG.find((g) => g.name === catalogPick);
                if (!sel) return null;
                const priced = sel.price != null;
                const afford = !priced || pc.scrap >= (sel.price ?? 0);
                return (
                  <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-2)", alignItems: "center", flexWrap: "wrap" }}>
                    {priced && (
                      <Button size="sm" variant="primary" disabled={!afford} title={afford ? `Spend ${sel.price} SU` : `Not enough Scrap (${pc.scrap} SU)`} onClick={() => addCatalogGear(sel, true)}>
                        Buy · {sel.price} SU
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" title="Add without spending SU (GM grant / found)" onClick={() => addCatalogGear(sel, false)}>Add free</Button>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>{sel.name}</span>
                  </div>
                );
              })()}
              <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
                <select
                  value={gearForm.category}
                  aria-label="Custom gear category"
                  onChange={(e) => setGearForm((f) => ({ ...f, category: e.target.value as GearCategory }))}
                  style={{ background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)" }}
                >
                  <option value="weapon">weapon</option>
                  <option value="armor">armor</option>
                  <option value="gear">gear</option>
                </select>
                <input
                  value={gearForm.name}
                  onChange={(e) => setGearForm((f) => ({ ...f, name: e.target.value }))}
                  onKeyDown={(e) => { if (e.key === "Enter") addCustomGear(); }}
                  placeholder="Custom item name"
                  aria-label="Custom gear name"
                  style={{ flex: 1, background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)" }}
                />
                <Button size="sm" disabled={!gearForm.name.trim()} onClick={addCustomGear}>Add</Button>
              </div>
            </div>
          </Panel>

          </div>

          {/* Loadout (Signature perks / mutations, unlock by Bubble band). */}
          <div className="dod-tab-panel" style={{ display: tab === "loadout" ? undefined : "none" }}>
          <Panel tone="dark" title="Signature Loadout" label="Perks unlock by Bubble band">
            {(() => {
              const slotBlock = (slotLabel: string, tierName: string, options: PerkOption[], accent: "rust" | "neutral") => {
                const cur = slotChoice(slotLabel);
                return (
                  <div key={slotLabel} style={{ marginBottom: "var(--space-3)" }}>
                    <div className="dod-label" style={{ color: "var(--text-muted)", marginBottom: "var(--space-2)" }}>{tierName}</div>
                    <div style={{ display: "grid", gap: "var(--space-2)" }}>
                      {options.map((o) => {
                        const on = cur?.name === o.name;
                        return (
                          <button key={o.name} type="button" className="dod-print-hide" onClick={() => setSlot(slotLabel, on ? null : o)}
                            style={{ textAlign: "left", cursor: "pointer", border: `1px solid ${on ? "var(--rust-500)" : "var(--ink-700)"}`, background: on ? "rgba(181,71,31,0.12)" : "var(--ink-void)", padding: "var(--space-3) var(--space-4)", display: "flex", flexDirection: "column", gap: 2, width: "100%" }}>
                            <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                              {on && <Tag variant={accent} size="sm" dot>Active</Tag>}
                              <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", fontSize: "var(--fs-body)", color: "var(--bone-50)" }}>{o.name}</span>
                            </span>
                            <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: on ? "var(--bone-300)" : "var(--bone-400)" }}>{o.text}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              };
              const blocks: React.ReactNode[] = [];
              const pRole = primaryRole ?? "";
              const pBub = pc.bubbles[pRole] ?? 0;
              if (LOADOUTS[pRole]) {
                blocks.push(<div key="ph" className="dod-label" style={{ color: "var(--signal-amber)", marginBottom: "var(--space-2)" }}>Primary · {pRole} ({pBub} bubbles)</div>);
                const line = LOADOUTS[pRole].primary;
                for (const t of unlockedPrimaryTiers(pBub)) blocks.push(slotBlock(`Primary ${t.tier}`, `${t.tier} Primary`, line[t.tier as keyof typeof line], "rust"));
              }
              if (secondaryRole && LOADOUTS[secondaryRole]) {
                const sBub = pc.bubbles[secondaryRole] ?? 0;
                blocks.push(<div key="sh" className="dod-label" style={{ color: "var(--signal-amber)", margin: "var(--space-4) 0 var(--space-2)" }}>Secondary · {secondaryRole} ({sBub} bubbles)</div>);
                const line = LOADOUTS[secondaryRole].secondary;
                for (const t of unlockedSecondaryTiers(sBub)) blocks.push(slotBlock(`Secondary ${t.tier}`, `${t.tier} Secondary`, line[t.tier as keyof typeof line], "neutral"));
              }
              const muts = mutationRoles(pc.bubbles).filter((m) => LOADOUTS[m.role]);
              if (muts.length) {
                blocks.push(<div key="mh" className="dod-label" style={{ color: "var(--heat-400)", margin: "var(--space-4) 0 var(--space-2)" }}>Mutations (permanent)</div>);
                for (const m of muts) for (const t of m.tiers) blocks.push(slotBlock(`${m.role} ${t.tier} Mutation`, `${m.role} · ${t.tier} Mutation`, LOADOUTS[m.role].mutations[t.tier as "Minor" | "Major"], "neutral"));
              }
              if (blocks.length === 0) return <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>No perk slots yet. Your Primary Role opens its first Established perk at 10 bubbles.</p>;
              return <>{blocks}</>;
            })()}
          </Panel>
          </div>
        </div>

        {/* RIGHT RAIL */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)", position: "sticky", top: "var(--space-5)" }}>
          <div className="dod-scanlines dod-print-hide" style={{ background: "var(--ink-void)", border: "1px solid var(--ink-700)", borderTop: "2px solid var(--signal-amber-dim)", padding: "var(--space-5)" }}>
            <div style={{ position: "relative", zIndex: 2 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-4)" }}>
                <span className="dod-label" style={{ color: "var(--signal-amber)" }}>Resolution</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", letterSpacing: "0.12em" }}>CONSENSUS//ROLL</span>
              </div>
              {/* Situational modifier dice (added to the pool) + GM opposition to beat. */}
              <div style={{ display: "flex", gap: "var(--space-3)", marginBottom: "var(--space-4)" }}>
                <ResStepper label="Modifier" display={`${modDice > 0 ? "+" : ""}${modDice}d6`} active={modDice !== 0}
                  onDec={() => setModDice((m) => m - 1)} onInc={() => setModDice((m) => m + 1)} onReset={modDice !== 0 ? () => setModDice(0) : undefined} />
                <ResStepper label="Opposition" display={`${difficulty} sux`} active={difficulty > 0}
                  onDec={() => setDifficulty((d) => Math.max(0, d - 1))} onInc={() => setDifficulty((d) => d + 1)} onReset={difficulty > 0 ? () => setDifficulty(0) : undefined} />
              </div>

              {roll ? (
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", fontSize: "var(--fs-title)", color: "var(--bone-50)", marginBottom: "var(--space-3)" }}>
                    {roll.label}{roll.disadv ? " · disadvantage" : ""}
                  </div>
                  <DicePool values={roll.values} size={32} />
                  {(() => {
                    const net = roll.sux - difficulty;
                    const band = outcomeBand(net);
                    return (
                      <>
                        <div style={{ marginTop: "var(--space-3)", display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color: "var(--bone-200)" }}>
                            {roll.sux} sux{difficulty > 0 ? <> − {difficulty} opp = <strong style={{ color: net >= 0 ? "var(--status-ok)" : "var(--heat-400)" }}>Net {net >= 0 ? `+${net}` : net}</strong></> : ""}
                          </span>
                          <Tag variant={BAND_VARIANT[band.band]} size="sm">{band.label}</Tag>
                        </div>
                        <div style={{ marginTop: "var(--space-2)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color: "var(--text-muted)", lineHeight: "var(--lh-body)" }}>{outcomeText(net)}</div>
                      </>
                    );
                  })()}
                  <Button variant="engine" size="sm" style={{ marginTop: "var(--space-3)", width: "100%" }} onClick={() => { bumpSceneHeat(2); doRoll(roll.label, roll.baseDice, roll.abbr, roll.disadv); }}>Re-roll (+2 Heat)</Button>
                </div>
              ) : (
                <div style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)", padding: "var(--space-4) 0", textAlign: "center" }}>
                  Set a modifier or opposition, then click any Characteristic or skill to resolve.
                </div>
              )}
            </div>
          </div>

          <Panel tone="sunken">
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-3)" }}>
                  <span className="dod-label">Grit · (STR + WIL) ÷ 3</span>
                  <span style={{ display: "flex", gap: "var(--space-2)", alignItems: "center" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color: "var(--bone-200)" }}>{pc.grit}/{woundCeiling}{pc.wounds > 0 ? ` (base ${gritMax})` : ""}</span>
                    <Micro label="Spend 1 Grit" onClick={() => patch({ grit: Math.max(0, pc.grit - 1) })}>−</Micro>
                    <Micro label="Restore 1 Grit" onClick={() => patch({ grit: Math.min(woundCeiling, pc.grit + 1) })}>+</Micro>
                  </span>
                </div>
                <GritDots filled={Math.min(pc.grit, woundCeiling)} total={Math.max(woundCeiling, pc.grit)} />
              </div>

              <div>
                <div className="dod-label" style={{ marginBottom: "var(--space-3)" }}>Wounds</div>
                <div style={{ display: "flex", gap: "var(--space-3)" }}>
                  {[1, 2, 3].map((w) => {
                    const filled = pc.wounds >= w;
                    const label = w === 1 ? "W1 · −1d6 phys" : w === 2 ? "W2 · −1d6 all" : "W3 · MORTAL";
                    const desc = w === 1 ? "Wound 1 (−1d6 to physical pools)" : w === 2 ? "Wound 2 (−1d6 to all pools; physical now −2d6)" : "Wound 3 (Mortal, out of action)";
                    return (
                      <button
                        key={w}
                        onClick={() => patch({ wounds: pc.wounds === w ? w - 1 : w })}
                        aria-label={`${desc}: ${filled ? "active, click to clear" : "inactive, click to set"}`}
                        aria-pressed={filled}
                        style={{ flex: 1, padding: "var(--space-2)", textAlign: "center", cursor: "pointer",
                          background: filled ? (w === 3 ? "var(--heat-600, #7a2a1a)" : "rgba(181,71,31,0.25)") : "var(--ink-void)",
                          border: `1px solid ${filled ? "var(--heat-500)" : "var(--ink-600)"}`,
                          color: filled ? "var(--bone-50)" : "var(--text-faint)", fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.08em" }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="dod-label" style={{ marginBottom: "var(--space-3)" }}>Conditions</div>
                <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
                  {CONDITIONS.map((cond) => {
                    const on = pc.conditions.includes(cond.name);
                    return (
                      <button
                        key={cond.name}
                        onClick={() => patch({ conditions: on ? pc.conditions.filter((x) => x !== cond.name) : [...pc.conditions, cond.name] })}
                        aria-pressed={on}
                        title={cond.note}
                        style={{ padding: "3px 8px", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "0.06em", textTransform: "uppercase",
                          background: on ? "rgba(181,71,31,0.25)" : "var(--ink-void)", border: `1px solid ${on ? "var(--heat-500)" : "var(--ink-600)"}`, color: on ? "var(--bone-50)" : "var(--text-faint)" }}
                      >
                        {cond.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="dod-print-hide">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-3)" }}>
                  <span className="dod-label">Scene Heat</span>
                  <span style={{ display: "flex", gap: "var(--space-2)" }}>
                    <Micro label="Lower Scene Heat" onClick={() => bumpSceneHeat(-1)}>−</Micro>
                    <Micro label="Raise Scene Heat" onClick={() => bumpSceneHeat(1)}>+</Micro>
                    <Micro label="Reset Scene Heat to 8" onClick={() => setSceneHeat(8)}>↺</Micro>
                  </span>
                </div>
                <HeatGauge value={sceneHeat} region="Current Region" />
              </div>

              <div>
                <span className="dod-label" style={{ display: "block", marginBottom: "var(--space-3)" }}>Currency</span>
                <CurrencyRow label="Verdant Credits" abbr="VC" value={pc.credits} color="var(--status-ok)" onChange={(d) => patch({ credits: Math.max(0, pc.credits + d) })} />
                <CurrencyRow label="Scrap Units" abbr="SU" value={pc.scrap} color="var(--signal-amber)" onChange={(d) => patch({ scrap: Math.max(0, pc.scrap + d) })} />
              </div>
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

function BubbleTrack({ value }: { value: number }) {
  return (
    <div style={{ display: "flex", gap: "2px", flexWrap: "wrap" }}>
      {Array.from({ length: ROLE_BUBBLE_CAP }).map((_, i) => {
        const on = i < value;
        const bandBreak = i === 10 || i === 20;
        return <span key={i} style={{ width: 7, height: 7, borderRadius: 999, marginLeft: bandBreak ? 5 : 0, background: on ? "var(--rust-500)" : "transparent", border: `1px solid ${on ? "var(--rust-500)" : "var(--ink-600)"}` }} />;
      })}
    </div>
  );
}

function GritDots({ filled, total }: { filled: number; total: number }) {
  return (
    <div style={{ display: "flex", gap: "3px", flexWrap: "wrap" }}>
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} style={{ width: 12, height: 12, background: i < filled ? "var(--status-ok)" : "var(--ink-void)", border: `1px solid ${i < filled ? "var(--status-ok)" : "var(--ink-600)"}` }} />
      ))}
    </div>
  );
}

function SkillRow({ skill, points, dice, proficient, untrained, description, canInvest, canRefund, onInvest, onRefund, onRoll }: {
  skill: string; points: number; dice: number; proficient: boolean; untrained: boolean;
  description?: string; canInvest: boolean; canRefund: boolean; onInvest: () => void; onRefund: () => void; onRoll: () => void;
}) {
  const [hover, setHover] = React.useState(false);
  return (
    <div
      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: hover ? "var(--ink-800)" : "transparent", borderBottom: "1px solid var(--ink-800)", padding: "2px 6px", gap: "6px" }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <button
        onClick={onRoll}
        title={description}
        aria-label={`Roll ${skill}: ${dice}d6${untrained ? " (untrained, disadvantage)" : ""}`}
        style={{ display: "flex", alignItems: "center", gap: "7px", flex: 1, textAlign: "left", cursor: "pointer", background: "transparent", border: "none", padding: 0 }}
      >
        <span style={{ width: 5, height: 5, background: proficient ? "var(--rust-500)" : points > 0 ? "var(--signal-amber-dim)" : "var(--ink-500)" }} />
        <span style={{ fontFamily: "var(--font-body)", fontWeight: proficient ? 600 : 400, fontSize: "var(--fs-body-s)", color: points > 0 ? "var(--bone-100)" : "var(--bone-400)" }}>{skill}</span>
      </button>
      <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--text-faint)" }}>{points}p</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-caption)", color: hover ? "var(--signal-amber)" : "var(--bone-300)", minWidth: 30, textAlign: "right" }}>{dice}d6{untrained ? "*" : ""}</span>
        {canRefund && <Micro label={`Refund a point from ${skill}`} onClick={onRefund}>−</Micro>}
        {canInvest && <Micro label={`Invest a point in ${skill}`} onClick={onInvest}>+</Micro>}
      </span>
    </div>
  );
}

function CurrencyRow({ label, abbr, value, color, onChange }: { label: string; abbr: string; value: number; color: string; onChange: (d: number) => void }) {
  // Type an amount to add/spend that many at once; empty falls back to ±1.
  const [amt, setAmt] = React.useState("");
  const n = Math.max(0, Math.floor(Number(amt) || 0));
  const step = n > 0 ? n : 1;
  const apply = (sign: 1 | -1) => { onChange(sign * step); setAmt(""); };
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "var(--space-2) 0", borderBottom: "1px solid var(--ink-800)" }}>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)", letterSpacing: "0.06em" }}>{label}</span>
      <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color, minWidth: 52, textAlign: "right" }}>{value} {abbr}</span>
        <input
          value={amt}
          onChange={(e) => setAmt(e.target.value.replace(/[^0-9]/g, ""))}
          onKeyDown={(e) => { if (e.key === "Enter") apply(1); }}
          placeholder="1"
          inputMode="numeric"
          aria-label={`Amount of ${abbr} to add or spend`}
          style={{ width: 44, textAlign: "center", background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-100)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", padding: "2px 4px", borderRadius: "var(--radius-sm)" }}
        />
        <Micro label={`Spend ${step} ${abbr}`} onClick={() => apply(-1)}>−</Micro>
        <Micro label={`Gain ${step} ${abbr}`} onClick={() => apply(1)}>+</Micro>
      </span>
    </div>
  );
}

/** A compact labelled −/value/+ control for the Resolution modifiers. */
function ResStepper({ label, display, active, onDec, onInc, onReset }: {
  label: string; display: string; active: boolean; onDec: () => void; onInc: () => void; onReset?: () => void;
}) {
  return (
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "var(--space-1)" }}>
        <span className="dod-label" style={{ color: "var(--text-muted)" }}>{label}</span>
        {onReset && <button onClick={onReset} aria-label={`Reset ${label}`} style={{ background: "none", border: "none", color: "var(--text-faint)", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", padding: 0 }}>reset</button>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
        <Micro label={`Lower ${label}`} onClick={onDec}>−</Micro>
        <span style={{ flex: 1, textAlign: "center", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", fontWeight: 700, color: active ? "var(--signal-amber)" : "var(--bone-300)" }}>{display}</span>
        <Micro label={`Raise ${label}`} onClick={onInc}>+</Micro>
      </div>
    </div>
  );
}

function Micro({ children, onClick, label }: { children: React.ReactNode; onClick: () => void; label?: string }) {
  return (
    <button className="dod-print-hide" onClick={onClick} aria-label={label} title={label} style={{ width: 20, height: 20, display: "grid", placeItems: "center", background: "var(--ink-800)", border: "1px solid var(--ink-600)", color: "var(--bone-200)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", cursor: "pointer", borderRadius: "var(--radius-sm)" }}>{children}</button>
  );
}
