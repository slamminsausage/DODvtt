import React from "react";
import { useNavigate } from "react-router-dom";
import { Panel, Button, Tag, Stamp, Divider } from "@/ui";
import { isCloudEnabled } from "@/lib/supabase";
import { useCampaigns, useCreateCampaign, useJoinCampaign, useCampaignMembers, useActiveCampaign } from "@/lib/campaigns/hooks";
import { useCharacters, useSaveCharacter, usePartyCharacters } from "@/lib/characters/hooks";
import { CHARACTERISTICS } from "@/game/characteristics";
import type { Character } from "@/lib/characters/schema";

/**
 * Campaigns, create or join a shared table, then set the active campaign that
 * drives realtime sync on the GM map. Cloud-only (multiplayer needs a backend).
 */
export function CampaignsPage() {
  const navigate = useNavigate();
  const { campaignId, setCampaign } = useActiveCampaign();
  const { data: campaigns = [], isLoading } = useCampaigns();
  const create = useCreateCampaign();
  const join = useJoinCampaign();
  const members = useCampaignMembers(campaignId);
  const { data: myCharacters = [] } = useCharacters();
  const party = usePartyCharacters(campaignId);
  const saveCharacter = useSaveCharacter();

  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  if (!isCloudEnabled) {
    return (
      <div style={{ maxWidth: "var(--w-prose)" }}>
        <Stamp color="engine" size="sm">Multiplayer</Stamp>
        <h1 style={{ fontSize: "var(--fs-display-m)", margin: "var(--space-3) 0 var(--space-5)" }}>Campaigns</h1>
        <Panel tone="dark" label="Local Mode">
          <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body)", lineHeight: "var(--lh-body)", color: "var(--text-body)" }}>
            Shared campaigns require a configured Supabase backend. Set
            <code> VITE_SUPABASE_URL </code> and <code> VITE_SUPABASE_ANON_KEY </code>
            (and apply the migrations in <code>supabase/migrations</code>) to enable
            accounts, cloud sync, and live multiplayer. Everything else works
            offline in Local Mode.
          </p>
        </Panel>
      </div>
    );
  }

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const c = await create.mutateAsync(name.trim());
      setName("");
      setCampaign(c.id);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function onJoin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const id = await join.mutateAsync(code);
      setCode("");
      setCampaign(id);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const active = campaigns.find((c) => c.id === campaignId);

  return (
    <div style={{ maxWidth: "var(--w-content)" }}>
      <Stamp color="engine" size="sm">Multiplayer</Stamp>
      <h1 style={{ fontSize: "var(--fs-display-m)", margin: "var(--space-3) 0 var(--space-6)" }}>Campaigns</h1>

      <div className="dod-responsive-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-5)", marginBottom: "var(--space-7)" }}>
        <Panel tone="dark" title="New Campaign" label="GM">
          <form onSubmit={onCreate} style={{ display: "flex", gap: "var(--space-3)" }}>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Campaign name" aria-label="Campaign name" style={inputStyle} />
            <Button type="submit" disabled={!name.trim() || create.isPending}>Create</Button>
          </form>
        </Panel>
        <Panel tone="dark" title="Join Campaign" label="Player">
          <form onSubmit={onJoin} style={{ display: "flex", gap: "var(--space-3)" }}>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Share code" aria-label="Campaign share code" style={inputStyle} />
            <Button type="submit" variant="secondary" disabled={!code.trim() || join.isPending}>Join</Button>
          </form>
        </Panel>
      </div>
      {error && <p style={{ color: "var(--heat-400)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", marginBottom: "var(--space-5)" }}>{error}</p>}

      <Divider label="Your Campaigns" tone="accent" />

      {isLoading ? (
        <span className="dod-label">Loading…</span>
      ) : campaigns.length === 0 ? (
        <p style={{ fontFamily: "var(--font-body)", color: "var(--text-faint)" }}>No campaigns yet. Create one or join with a code.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "var(--space-5)" }}>
          {campaigns.map((c) => {
            const on = c.id === campaignId;
            return (
              <Panel key={c.id} tone={on ? "dark" : "sunken"} accent={on} title={c.name} label={on ? "Active" : ""}>
                {c.joinCode && (
                  <div style={{ marginBottom: "var(--space-4)" }}>
                    <span className="dod-label">Share code</span>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-title)", color: "var(--signal-amber)", letterSpacing: "0.1em" }}>{c.joinCode}</div>
                  </div>
                )}
                <Button size="sm" variant={on ? "secondary" : "primary"} onClick={() => setCampaign(on ? null : c.id)}>
                  {on ? "Deactivate" : "Set Active"}
                </Button>
              </Panel>
            );
          })}
        </div>
      )}

      {active && (
        <>
          <Divider label={`Table, ${active.name}`} tone="accent" />
          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginBottom: "var(--space-6)" }}>
            {(members.data ?? []).map((m) => (
              <Tag key={m.userId} variant={m.role === "gm" ? "rust" : "neutral"} size="md">
                {m.role.toUpperCase()} · {m.userId.slice(0, 8)}
              </Tag>
            ))}
          </div>

          <Divider label="Your Gunslingers" tone="accent" />
          {myCharacters.length === 0 ? (
            <p style={{ fontFamily: "var(--font-body)", color: "var(--text-faint)", marginBottom: "var(--space-6)" }}>No characters yet. Create one from the Characters page, then share it here.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-6)" }}>
              {myCharacters.map((c) => {
                const shared = c.campaignId === active.id;
                return (
                  <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-3)", padding: "var(--space-3) var(--space-4)", border: "1px solid var(--ink-700)", background: shared ? "var(--ink-800)" : "var(--ink-void)" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
                      <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: "var(--bone-50)" }}>{c.name}</span>
                      {c.role && <Tag variant="neutral" size="sm">{c.role}</Tag>}
                      {shared && <Tag variant="engine" size="sm" dot>Shared</Tag>}
                      {c.campaignId && !shared && <Tag variant="warn" size="sm">In another campaign</Tag>}
                    </span>
                    <Button size="sm" variant={shared ? "ghost" : "primary"} disabled={saveCharacter.isPending}
                      onClick={() => saveCharacter.mutate({ ...c, campaignId: shared ? null : active.id } as Character)}>
                      {shared ? "Remove from party" : "Share with party"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          <Divider label={`Party, ${active.name}`} tone="accent" />
          {party.isLoading ? (
            <span className="dod-label">Loading party…</span>
          ) : (party.data ?? []).length === 0 ? (
            <p style={{ fontFamily: "var(--font-body)", color: "var(--text-faint)" }}>No characters shared with this campaign yet. Share one above so the whole table can see it.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "var(--space-5)" }}>
              {(party.data ?? []).map((pc) => <PartyCard key={pc.id} pc={pc} mine={myCharacters.some((m) => m.id === pc.id)} onView={() => navigate(`/characters/${pc.id}`)} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** A read-only summary of a party member's Gunslinger. */
function PartyCard({ pc, mine, onView }: { pc: Character; mine: boolean; onView: () => void }) {
  return (
    <Panel tone="sunken" title={pc.name} label={mine ? "You" : "Party"}>
      <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginBottom: "var(--space-3)" }}>
        {pc.role && <Tag variant="rust" size="sm">{pc.role}</Tag>}
        {pc.secondaryRole && <Tag variant="neutral" size="sm">2nd · {pc.secondaryRole}</Tag>}
        {pc.lineageId && <Tag variant="neutral" size="sm">{pc.lineageId}</Tag>}
      </div>
      <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginBottom: "var(--space-3)" }}>
        {CHARACTERISTICS.map((ch) => (
          <span key={ch.abbr} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)" }}>
            {ch.abbr} <span style={{ color: "var(--bone-100)", fontWeight: 700 }}>{pc.characteristics[ch.abbr]}</span>
          </span>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)" }}>
          Grit {pc.grit} · Wounds {pc.wounds}/3
        </span>
        <Button size="sm" variant="secondary" onClick={onView}>{mine ? "Open" : "View"}</Button>
      </div>
    </Panel>
  );
}

const inputStyle: React.CSSProperties = {
  flex: 1,
  background: "var(--ink-void)",
  border: "1px solid var(--ink-600)",
  color: "var(--bone-50)",
  padding: "var(--space-3) var(--space-4)",
  fontFamily: "var(--font-body)",
  fontSize: "var(--fs-body)",
};
