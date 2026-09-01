import React from "react";
import { useNavigate } from "react-router-dom";
import { Panel, Button, ConfirmButton, Stamp, Tag } from "@/ui";
import { toast } from "@/lib/stores/toastStore";
import { MapDisc } from "./MapDisc";
import { DetailPanel, RegionLedger, RegionPanel, IntriguePanel, Telemetry } from "./panels";
import { CombatTracker } from "./CombatTracker";
import { PursuitTracker } from "./PursuitTracker";
import { TravelTracker } from "./TravelTracker";
import { CampaignTracker } from "./CampaignTracker";
import { SessionLog } from "./SessionLog";
import { DossierPanel } from "./DossierPanel";
import { Battlemap } from "./Battlemap";
import { TokenLayer } from "./TokenLayer";
import { CustomLocationLayer } from "./CustomLocationLayer";
import { useRegionStore } from "@/lib/stores/regionStore";
import { useCustomLocations } from "@/lib/stores/customLocationsStore";
import { useTokensStore } from "@/lib/stores/tokensStore";
import { useTableStore } from "@/lib/stores/tableStore";
import { DEBT_CAP, LEDGER_CAP, DEBT_SPENDS, LEDGER_SPENDS, type SpendOption } from "@/game/debt";
import { useActiveCampaign } from "@/lib/campaigns/hooks";
import { useCampaignSync } from "@/lib/realtime/useCampaignSync";
import { useCharacters, usePartyCharacters } from "@/lib/characters/hooks";
import { newId } from "@/lib/characters/schema";

type Tab = "region" | "battlemap" | "encounter" | "pursuit" | "travel" | "campaign" | "dossier" | "log";

/** GM Console, Operations Deck + encounter tracker, with live campaign sync. */
export function GmMapPage() {
  const [tab, setTab] = React.useState<Tab>("region");
  const { heat, selected, selectedRegion, selectedIntrigue, select, selectIntrigue, reset, decayHeat } = useRegionStore();
  const { campaignId } = useActiveCampaign();
  const { online, status } = useCampaignSync(campaignId);

  return (
    <div style={{ maxWidth: "var(--w-wide)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "var(--space-6)", flexWrap: "wrap", gap: "var(--space-4)" }}>
        <div>
          <Stamp color="engine" size="sm">GM Console</Stamp>
          <h1 style={{ fontSize: "var(--fs-display-m)", marginTop: "var(--space-3)" }}>The Dry</h1>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          {campaignId ? (
            status === "live" ? (
              <Tag variant="engine" dot size="sm">Live · {online.length || 1} online</Tag>
            ) : (
              <Tag variant="warn" dot size="sm">{status === "reconnecting" ? "Reconnecting…" : "Connecting…"}</Tag>
            )
          ) : (
            <Tag variant="warn" size="sm">Solo · local</Tag>
          )}
          <Button variant={tab === "region" ? "primary" : "secondary"} onClick={() => setTab("region")}>Region Map</Button>
          <Button variant={tab === "battlemap" ? "primary" : "secondary"} onClick={() => setTab("battlemap")}>Battlemap</Button>
          <Button variant={tab === "encounter" ? "primary" : "secondary"} onClick={() => setTab("encounter")}>Encounter</Button>
          <Button variant={tab === "pursuit" ? "primary" : "secondary"} onClick={() => setTab("pursuit")}>Pursuit</Button>
          <Button variant={tab === "travel" ? "primary" : "secondary"} onClick={() => setTab("travel")}>Travel</Button>
          <Button variant={tab === "campaign" ? "primary" : "secondary"} onClick={() => setTab("campaign")}>Campaign</Button>
          <Button variant={tab === "dossier" ? "primary" : "secondary"} onClick={() => setTab("dossier")}>Dossier</Button>
          <Button variant={tab === "log" ? "primary" : "secondary"} onClick={() => setTab("log")}>Log</Button>
        </div>
      </div>

      {tab === "region" ? (
        <div className="dod-responsive-grid" style={{ display: "grid", gridTemplateColumns: "300px 1fr 360px", gap: "var(--space-5)", alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
            <Panel tone="dark" title="Regions" label="Derived Heat">
              <RegionLedger />
            </Panel>
            <PartyPanel campaignId={campaignId} />
            <TokenControls />
            <HomebrewControls />
            <PosseLedger />
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <Button
                variant="secondary"
                size="sm"
                title="Heat falls −1 at every location, skipping anything at Critical or Intervention."
                onClick={() => {
                  const cooled = decayHeat();
                  toast.ok(cooled > 0 ? `Session closed · Heat fell at ${cooled} location${cooled === 1 ? "" : "s"}.` : "No Heat to decay.");
                }}
              >
                End Session · Heat −1
              </Button>
              <ConfirmButton variant="ghost" size="sm" confirmLabel="Confirm reset, wipes all state" onConfirm={reset}>
                Reset Map State
              </ConfirmButton>
            </div>
          </div>

          <Panel tone="void" bodyStyle={{ padding: "var(--space-4)" }}>
            <div className="dod-scroll-x">
              <MapDisc heat={heat} selected={selected} onSelect={select} selectedIntrigue={selectedIntrigue} onSelectIntrigue={selectIntrigue} size={620}>
                <CustomLocationLayer />
                <TokenLayer />
              </MapDisc>
            </div>
            <div className="dod-scanlines" style={{ marginTop: "var(--space-4)", padding: "var(--space-4)", background: "var(--ink-void)", border: "1px solid var(--ink-700)", borderTop: "2px solid var(--signal-amber-dim)" }}>
              <div style={{ position: "relative", zIndex: 2 }}><Telemetry /></div>
            </div>
          </Panel>

          <Panel tone="dark" title={selectedIntrigue ? "Intrigue File" : selectedRegion ? "Region File" : "Location File"} label="Dossier">
            {selectedIntrigue ? <IntriguePanel /> : selectedRegion ? <RegionPanel /> : <DetailPanel />}
          </Panel>
        </div>
      ) : tab === "battlemap" ? (
        <Battlemap />
      ) : tab === "pursuit" ? (
        <PursuitTracker />
      ) : tab === "travel" ? (
        <TravelTracker />
      ) : tab === "campaign" ? (
        <CampaignTracker />
      ) : tab === "dossier" ? (
        <DossierPanel />
      ) : tab === "log" ? (
        <SessionLog />
      ) : (
        <CombatTracker />
      )}
    </div>
  );
}

/** The party's Gunslingers at a glance: shared campaign characters in cloud mode,
 * the local roster otherwise. Live vitals (Grit/Wounds), click to open a sheet. */
function PartyPanel({ campaignId }: { campaignId: string | null }) {
  const navigate = useNavigate();
  const party = usePartyCharacters(campaignId);
  const { data: local = [] } = useCharacters();
  const chars = campaignId ? (party.data ?? []) : local;
  const label = campaignId ? "Shared party" : "Local roster";

  return (
    <Panel tone="dark" title="Party" label={label}>
      {campaignId && party.isLoading ? (
        <span className="dod-label">Loading…</span>
      ) : chars.length === 0 ? (
        <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>
          {campaignId ? "No characters shared with this campaign yet." : "No characters yet."}
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
          {chars.map((c) => {
            const woundTone = c.wounds >= 3 ? "dead" : c.wounds === 2 ? "danger" : c.wounds === 1 ? "warn" : "ok";
            return (
              <button key={c.id} onClick={() => navigate(`/characters/${c.id}`)}
                style={{ all: "unset", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-2)", padding: "var(--space-2) var(--space-2)", borderBottom: "1px solid var(--ink-800)" }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "var(--fs-body-s)", color: "var(--bone-100)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>{c.role ?? "Gunslinger"}</span>
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexShrink: 0 }}>
                  <Tag variant="neutral" size="sm">Grit {c.grit}</Tag>
                  <Tag variant={woundTone} size="sm" dot={c.wounds > 0}>{c.wounds}/3 W</Tag>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </Panel>
  );
}

/** Posse Debt pool + GM Ledger tokens with their spend menus (Debt System). */
function PosseLedger() {
  const { debt, ledger, addDebt, spendDebt, addLedger, spendLedger } = useTableStore();
  const [menu, setMenu] = React.useState<"debt" | "ledger" | null>(null);

  const counter = (label: string, value: number, cap: number, onMinus: () => void, onPlus: () => void, color: string) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "var(--space-2) 0", borderBottom: "1px solid var(--ink-800)" }}>
      <span className="dod-label">{label}</span>
      <span style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
        <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-title)", color, minWidth: 40, textAlign: "right" }}>
          {value}<span style={{ fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}> / {cap}</span>
        </span>
        <Button size="sm" variant="secondary" aria-label={`Decrease ${label}`} onClick={onMinus}>−</Button>
        <Button size="sm" variant="secondary" aria-label={`Increase ${label}`} onClick={onPlus}>+</Button>
      </span>
    </div>
  );

  const spendDebtWith = (o: SpendOption) => {
    spendDebt();
    toast.ok(`Debt spent · ${o.label}. A token moves to the Ledger.`);
    setMenu(null);
  };
  const spendLedgerWith = (o: SpendOption) => {
    spendLedger();
    toast.warn(`Ledger token collected · ${o.label}.`);
    setMenu(null);
  };

  return (
    <Panel tone="dark" title="Posse Ledger" label="Debt System">
      {counter("Debt Tokens", debt, DEBT_CAP, () => addDebt(-1), () => addDebt(1), "var(--signal-amber)")}
      {counter("Ledger (GM)", ledger, LEDGER_CAP, () => addLedger(-1), () => addLedger(1), "var(--heat-400)")}

      <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-3)" }}>
        <Button size="sm" variant={menu === "debt" ? "primary" : "secondary"} style={{ flex: 1 }} disabled={debt <= 0}
          onClick={() => setMenu((m) => (m === "debt" ? null : "debt"))}>
          Spend Debt
        </Button>
        <Button size="sm" variant={menu === "ledger" ? "primary" : "secondary"} style={{ flex: 1 }} disabled={ledger <= 0}
          onClick={() => setMenu((m) => (m === "ledger" ? null : "ledger"))}>
          Spend Ledger
        </Button>
      </div>

      {menu === "debt" && (
        <SpendMenu title="Debt Token → improve the roll, before consequences" options={DEBT_SPENDS} onPick={spendDebtWith} accent="var(--signal-amber)" />
      )}
      {menu === "ledger" && (
        <SpendMenu title="Ledger Token → causal, announced, proportional" options={LEDGER_SPENDS} onPick={spendLedgerWith} accent="var(--heat-400)" />
      )}

      <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", marginTop: "var(--space-3)" }}>
        One Debt Token = one effect, at most one per roll. Every spent token moves to the Ledger. A Ledger token cannot negate a success, change a die, or add non-causal Heat.
      </p>
    </Panel>
  );
}

/** Compact list of spend options with their rule text. */
function SpendMenu({ title, options, onPick, accent }: { title: string; options: SpendOption[]; onPick: (o: SpendOption) => void; accent: string }) {
  return (
    <div style={{ marginTop: "var(--space-3)", border: "1px solid var(--ink-700)", borderLeft: `3px solid ${accent}`, padding: "var(--space-3)" }}>
      <div className="dod-label" style={{ marginBottom: "var(--space-2)", color: "var(--text-muted)" }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
        {options.map((o) => (
          <button key={o.id} onClick={() => onPick(o)}
            style={{ textAlign: "left", cursor: "pointer", background: "var(--ink-void)", border: "1px solid var(--ink-700)", padding: "var(--space-2) var(--space-3)" }}>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "var(--fs-body-s)", color: "var(--bone-100)" }}>{o.label}</div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>{o.effect}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Place/clear movable tokens on the map (synced when a campaign is active). */
function TokenControls() {
  const { data: characters = [] } = useCharacters();
  const tokens = useTokensStore((s) => s.tokens);
  const add = useTokensStore((s) => s.add);
  const remove = useTokensStore((s) => s.remove);
  const [label, setLabel] = React.useState("");

  return (
    <Panel tone="dark" title="Tokens" label="Drag on map">
      <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Marker label"
          aria-label="Token marker label"
          style={{ flex: 1, background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)" }}
        />
        <Button size="sm" disabled={!label.trim()} onClick={() => { add({ id: newId(), label: label.trim(), x: 500, y: 500 }); setLabel(""); }}>Add</Button>
      </div>
      {characters.length > 0 && (
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginBottom: "var(--space-3)" }}>
          {characters.map((c) => (
            <Button key={c.id} size="sm" variant="secondary" onClick={() => add({ id: newId(), label: c.name.split(" ")[0], x: 500, y: 500, characterId: c.id })}>
              + {c.name.split(" ")[0]}
            </Button>
          ))}
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
        {Object.values(tokens).map((t) => (
          <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 0", borderBottom: "1px solid var(--ink-800)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color: "var(--bone-100)" }}>{t.label}</span>
            <Button size="sm" variant="ghost" aria-label={`Remove token ${t.label}`} onClick={() => remove(t.id)}>✕</Button>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/** Add a GM-authored homebrew location to the disc. */
function HomebrewControls() {
  const add = useCustomLocations((s) => s.add);
  const select = useRegionStore((s) => s.select);
  const [name, setName] = React.useState("");
  const create = () => {
    const id = `loc_${newId()}`;
    add({ id, name: name.trim(), type: "settlement", region: "nhd", x: 500, y: 500, heat: 0, blurb: "" });
    select(id);
    setName("");
  };
  return (
    <Panel tone="dark" title="Homebrew" label="Add to the disc">
      <div style={{ display: "flex", gap: "var(--space-2)" }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && name.trim()) create(); }}
          placeholder="Location name"
          aria-label="Homebrew location name"
          style={{ flex: 1, background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)" }}
        />
        <Button size="sm" disabled={!name.trim()} onClick={create}>Add</Button>
      </div>
      <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", marginTop: "var(--space-2)" }}>
        Drag it into place on the disc, then edit its file on the right.
      </p>
    </Panel>
  );
}
