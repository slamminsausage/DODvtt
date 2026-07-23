import React from "react";
import { Panel, Button, ConfirmButton, Stamp, Tag } from "@/ui";
import { toast } from "@/lib/stores/toastStore";
import { MapDisc } from "./MapDisc";
import { DetailPanel, RegionLedger, RegionPanel, IntriguePanel, Telemetry } from "./panels";
import { CombatTracker } from "./CombatTracker";
import { PursuitTracker } from "./PursuitTracker";
import { TravelTracker } from "./TravelTracker";
import { Battlemap } from "./Battlemap";
import { TokenLayer } from "./TokenLayer";
import { CustomLocationLayer } from "./CustomLocationLayer";
import { useRegionStore } from "@/lib/stores/regionStore";
import { useCustomLocations } from "@/lib/stores/customLocationsStore";
import { useTokensStore } from "@/lib/stores/tokensStore";
import { useTableStore } from "@/lib/stores/tableStore";
import { useActiveCampaign } from "@/lib/campaigns/hooks";
import { useCampaignSync } from "@/lib/realtime/useCampaignSync";
import { useCharacters } from "@/lib/characters/hooks";
import { newId } from "@/lib/characters/schema";

type Tab = "region" | "battlemap" | "encounter" | "pursuit" | "travel";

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
        </div>
      </div>

      {tab === "region" ? (
        <div className="dod-responsive-grid" style={{ display: "grid", gridTemplateColumns: "300px 1fr 360px", gap: "var(--space-5)", alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
            <Panel tone="dark" title="Regions" label="Derived Heat">
              <RegionLedger />
            </Panel>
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
      ) : (
        <CombatTracker />
      )}
    </div>
  );
}

/** Posse Debt pool + GM Consequence tokens (Debt System). */
function PosseLedger() {
  const { debt, consequence, addDebt, spendDebt, addConsequence } = useTableStore();
  const counter = (label: string, value: number, onMinus: () => void, onPlus: () => void, color: string) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "var(--space-2) 0", borderBottom: "1px solid var(--ink-800)" }}>
      <span className="dod-label">{label}</span>
      <span style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
        <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "var(--fs-title)", color, minWidth: 22, textAlign: "center" }}>{value}</span>
        <Button size="sm" variant="secondary" aria-label={`Decrease ${label}`} onClick={onMinus}>−</Button>
        <Button size="sm" variant="secondary" aria-label={`Increase ${label}`} onClick={onPlus}>+</Button>
      </span>
    </div>
  );
  return (
    <Panel tone="dark" title="Posse Ledger" label="Debt System">
      {counter("Debt Tokens", debt, () => addDebt(-1), () => addDebt(1), "var(--signal-amber)")}
      {counter("Consequence", consequence, () => addConsequence(-1), () => addConsequence(1), "var(--heat-400)")}
      <Button size="sm" variant="danger" style={{ width: "100%", marginTop: "var(--space-3)" }} disabled={debt <= 0} onClick={spendDebt}>
        Spend Debt → +1 Consequence
      </Button>
      <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", marginTop: "var(--space-2)" }}>
        Spending a token still generates Heat unless that is its sole purpose.
      </p>
    </Panel>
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
