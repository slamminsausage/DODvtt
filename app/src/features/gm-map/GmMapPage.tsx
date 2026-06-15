import React from "react";
import { Panel, Button, Stamp } from "@/ui";
import { MapDisc } from "./MapDisc";
import { DetailPanel, RegionLedger, Telemetry } from "./panels";
import { CombatTracker } from "./CombatTracker";
import { useRegionStore } from "@/lib/stores/regionStore";

type Tab = "region" | "encounter";

/** GM Console — the Operations Deck for The Dry, plus an encounter tracker. */
export function GmMapPage() {
  const [tab, setTab] = React.useState<Tab>("region");
  const { heat, selected, select, reset } = useRegionStore();

  return (
    <div style={{ maxWidth: "var(--w-wide)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "var(--space-6)", flexWrap: "wrap", gap: "var(--space-4)" }}>
        <div>
          <Stamp color="engine" size="sm">GM Console</Stamp>
          <h1 style={{ fontSize: "var(--fs-display-m)", marginTop: "var(--space-3)" }}>The Dry</h1>
        </div>
        <div style={{ display: "flex", gap: "var(--space-2)" }}>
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
            <Button variant="ghost" size="sm" onClick={reset}>Reset Map State</Button>
          </div>

          <Panel tone="void" bodyStyle={{ padding: "var(--space-4)" }}>
            <MapDisc heat={heat} selected={selected} onSelect={select} size={620} />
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
