import React from "react";
import { Panel, Button, Stamp, Tag } from "@/ui";
import { MapDisc } from "./MapDisc";
import { DetailPanel, RegionLedger, Telemetry } from "./panels";
import { CombatTracker } from "./CombatTracker";
import { TokenLayer } from "./TokenLayer";
import { useRegionStore } from "@/lib/stores/regionStore";
import { useTokensStore } from "@/lib/stores/tokensStore";
import { useActiveCampaign } from "@/lib/campaigns/hooks";
import { useCampaignSync } from "@/lib/realtime/useCampaignSync";
import { useCharacters } from "@/lib/characters/hooks";
import { newId } from "@/lib/characters/schema";

type Tab = "region" | "encounter";

/** GM Console — Operations Deck + encounter tracker, with live campaign sync. */
export function GmMapPage() {
  const [tab, setTab] = React.useState<Tab>("region");
  const { heat, selected, select, reset } = useRegionStore();
  const { campaignId } = useActiveCampaign();
  const { online } = useCampaignSync(campaignId);

  return (
    <div style={{ maxWidth: "var(--w-wide)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "var(--space-6)", flexWrap: "wrap", gap: "var(--space-4)" }}>
        <div>
          <Stamp color="engine" size="sm">GM Console</Stamp>
          <h1 style={{ fontSize: "var(--fs-display-m)", marginTop: "var(--space-3)" }}>The Dry</h1>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          {campaignId ? (
            <Tag variant="engine" dot size="sm">Live · {online.length || 1} online</Tag>
          ) : (
            <Tag variant="warn" size="sm">Solo · local</Tag>
          )}
          <Button variant={tab === "region" ? "primary" : "secondary"} onClick={() => setTab("region")}>Region Map</Button>
          <Button variant={tab === "encounter" ? "primary" : "secondary"} onClick={() => setTab("encounter")}>Encounter</Button>
        </div>
      </div>

      {tab === "region" ? (
        <div style={{ display: "grid", gridTemplateColumns: "300px 1fr 360px", gap: "var(--space-5)", alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
            <Panel tone="dark" title="Regions" label="Derived Heat">
              <RegionLedger />
            </Panel>
            <TokenControls />
            <Button variant="ghost" size="sm" onClick={reset}>Reset Map State</Button>
          </div>

          <Panel tone="void" bodyStyle={{ padding: "var(--space-4)" }}>
            <MapDisc heat={heat} selected={selected} onSelect={select} size={620}>
              <TokenLayer />
            </MapDisc>
            <div className="dod-scanlines" style={{ marginTop: "var(--space-4)", padding: "var(--space-4)", background: "var(--ink-void)", border: "1px solid var(--ink-700)", borderTop: "2px solid var(--signal-amber-dim)" }}>
              <div style={{ position: "relative", zIndex: 2 }}><Telemetry /></div>
            </div>
          </Panel>

          <Panel tone="dark" title="Location File" label="Dossier">
            <DetailPanel />
          </Panel>
        </div>
      ) : (
        <CombatTracker />
      )}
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
            <Button size="sm" variant="ghost" onClick={() => remove(t.id)}>✕</Button>
          </div>
        ))}
      </div>
    </Panel>
  );
}
