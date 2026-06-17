import React from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { useRegionStore } from "@/lib/stores/regionStore";
import { useTokensStore, type MapToken } from "@/lib/stores/tokensStore";
import { useRollLog, type RollEntry } from "@/lib/stores/rollLog";
import { useCombatStore, type Encounter } from "@/lib/stores/combatStore";
import { useBattlemapStore, type BattlemapSnapshot, type BattleToken } from "@/lib/stores/battlemapStore";
import type { OutcomeBand } from "@/game/dice";

export interface PresenceMember { userId: string; email?: string }

/** Connection state of the campaign's realtime channel. */
export type SyncStatus = "idle" | "connecting" | "live" | "reconnecting";

/** roll_log row -> RollEntry. The structured pool/outcome meta rides in `pool` jsonb. */
/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
function mapRollRow(r: any): RollEntry {
  const meta = (r.pool ?? {}) as { pool?: number; difficulty?: number; band?: OutcomeBand; bandLabel?: string };
  return {
    id: r.id,
    intent: r.intent ?? "",
    pool: meta.pool ?? (r.results?.length ?? 0),
    values: r.results ?? [],
    successes: r.successes ?? 0,
    difficulty: meta.difficulty ?? 0,
    net: r.net_band ?? 0,
    band: meta.band ?? "success",
    bandLabel: meta.bandLabel ?? "",
    actorId: r.actor_id ?? undefined,
    createdAt: r.created_at ?? new Date().toISOString(),
  };
}

/** battlemap_state row -> snapshot. */
/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
function mapBattlemapRow(r: any): BattlemapSnapshot {
  return {
    image: r.image_url ?? null,
    imageW: r.image_w ?? 1200,
    imageH: r.image_h ?? 800,
    gridSize: r.grid_size ?? 64,
    showGrid: r.show_grid ?? true,
    tokens: (r.tokens ?? {}) as Record<string, BattleToken>,
  };
}

/**
 * useCampaignSync, binds the region / tokens / roll / combat stores to a
 * campaign's Supabase rows and Realtime channel. Loads initial state,
 * write-throughs local edits, applies incoming postgres_changes, tracks
 * Presence, and re-hydrates on every reconnect so nothing is lost across a
 * dropped socket. Returns the presence roster + a connection `status`. A no-op
 * when cloud is disabled or no campaign is active, so Local Mode is untouched.
 */
export function useCampaignSync(campaignId: string | null) {
  const { user } = useAuth();
  const [online, setOnline] = React.useState<PresenceMember[]>([]);
  const [status, setStatus] = React.useState<SyncStatus>("idle");

  React.useEffect(() => {
    const region = useRegionStore.getState();
    const tokens = useTokensStore.getState();
    const rolls = useRollLog.getState();
    const combat = useCombatStore.getState();
    const bmap = useBattlemapStore.getState();

    if (!supabase || !campaignId) {
      region.setRemote(null);
      tokens.setRemote(null);
      rolls.setRemote(null);
      combat.setRemote(null);
      bmap.setRemote(null);
      setStatus("idle");
      return;
    }
    setStatus("connecting");
    const db = supabase;
    let cancelled = false;

    // ---- write-through writers ----
    region.setRemote({
      heat: (location_id, heat) => {
        void db.from("map_state").upsert({ campaign_id: campaignId, location_id, heat, updated_at: new Date().toISOString() });
      },
      pressure: (track_id, filled) => {
        void db.from("pressure_state").upsert({ campaign_id: campaignId, track_id, filled, updated_at: new Date().toISOString() });
      },
    });
    tokens.setRemote({
      upsert: (t) => {
        void db.from("tokens").upsert({ id: t.id, campaign_id: campaignId, label: t.label, x: t.x, y: t.y, character_id: t.characterId ?? null, updated_at: new Date().toISOString() });
      },
      remove: (id) => {
        void db.from("tokens").delete().eq("id", id);
      },
    });
    rolls.setRemote({
      add: (e) => {
        void db.from("roll_log").insert({
          id: e.id,
          campaign_id: campaignId,
          actor_id: user?.id ?? null,
          intent: e.intent,
          pool: { pool: e.pool, difficulty: e.difficulty, band: e.band, bandLabel: e.bandLabel },
          results: e.values,
          successes: e.successes,
          net_band: e.net,
          created_at: e.createdAt,
        });
      },
    });
    combat.setRemote({
      push: (encounter, updatedAt) => {
        void db.from("combat_state").upsert({ campaign_id: campaignId, encounter, updated_at: updatedAt });
      },
    });
    bmap.setRemote({
      push: (snap, updatedAt) => {
        void db.from("battlemap_state").upsert({
          campaign_id: campaignId,
          image_url: snap.image,
          image_w: snap.imageW,
          image_h: snap.imageH,
          grid_size: snap.gridSize,
          show_grid: snap.showGrid,
          tokens: snap.tokens,
          updated_at: updatedAt,
        });
      },
    });

    // Pull authoritative state into the stores. Run on first join and again on
    // every reconnect, so changes missed while offline are caught up.
    const hydrate = async () => {
      const [{ data: heatRows }, { data: pressRows }, { data: tokenRows }, { data: rollRows }, { data: combatRow }, { data: bmapRow }] = await Promise.all([
        db.from("map_state").select("location_id,heat").eq("campaign_id", campaignId),
        db.from("pressure_state").select("track_id,filled").eq("campaign_id", campaignId),
        db.from("tokens").select("*").eq("campaign_id", campaignId),
        db.from("roll_log").select("*").eq("campaign_id", campaignId).order("created_at", { ascending: false }).limit(50),
        db.from("combat_state").select("encounter,updated_at").eq("campaign_id", campaignId).maybeSingle(),
        db.from("battlemap_state").select("*").eq("campaign_id", campaignId).maybeSingle(),
      ]);
      if (cancelled) return;
      useRegionStore.getState().hydrate(
        Object.fromEntries((heatRows ?? []).map((r) => [r.location_id, r.heat])),
        Object.fromEntries((pressRows ?? []).map((r) => [r.track_id, r.filled])),
      );
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      useTokensStore.getState().hydrate((tokenRows ?? []).map((r: any) => ({ id: r.id, label: r.label, x: r.x, y: r.y, characterId: r.character_id } as MapToken)));
      useRollLog.getState().hydrate((rollRows ?? []).map(mapRollRow));
      if (combatRow?.encounter) {
        useCombatStore.getState().hydrate(combatRow.encounter as Encounter, combatRow.updated_at ?? "");
      }
      if (bmapRow) {
        useBattlemapStore.getState().hydrate(mapBattlemapRow(bmapRow), bmapRow.updated_at ?? "");
      }
    };

    // ---- realtime channel: postgres changes + presence ----
    const channel: RealtimeChannel = db.channel(`campaign:${campaignId}`, {
      config: { presence: { key: user?.id ?? "anon" } },
    });

    const filter = `campaign_id=eq.${campaignId}`;
    channel
      .on("postgres_changes", { event: "*", schema: "public", table: "map_state", filter }, (p) => {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const r = p.new as any;
        if (r?.location_id != null) useRegionStore.getState().applyRemoteHeat(r.location_id, r.heat);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "pressure_state", filter }, (p) => {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const r = p.new as any;
        if (r?.track_id != null) useRegionStore.getState().applyRemotePressure(r.track_id, r.filled);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "tokens", filter }, (p) => {
        if (p.eventType === "DELETE") {
          /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
          useTokensStore.getState().applyRemoteRemove((p.old as any).id);
        } else {
          /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
          const r = p.new as any;
          useTokensStore.getState().applyRemoteUpsert({ id: r.id, label: r.label, x: r.x, y: r.y, characterId: r.character_id });
        }
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "roll_log", filter }, (p) => {
        useRollLog.getState().applyRemoteAdd(mapRollRow(p.new));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "combat_state", filter }, (p) => {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const r = p.new as any;
        if (r?.encounter) useCombatStore.getState().applyRemote(r.encounter as Encounter, r.updated_at ?? "");
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "battlemap_state", filter }, (p) => {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const r = p.new as any;
        if (r?.campaign_id) useBattlemapStore.getState().applyRemote(mapBattlemapRow(r), r.updated_at ?? "");
      })
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState<{ email?: string }>();
        const members: PresenceMember[] = Object.entries(state).map(([userId, metas]) => ({ userId, email: metas[0]?.email }));
        setOnline(members);
      })
      .subscribe((channelStatus) => {
        if (cancelled) return;
        if (channelStatus === "SUBSCRIBED") {
          setStatus("live");
          void channel.track({ email: user?.email });
          void hydrate(); // (re)catch-up on join and after any reconnect
        } else if (channelStatus === "CHANNEL_ERROR" || channelStatus === "TIMED_OUT" || channelStatus === "CLOSED") {
          // The socket auto-reconnects; reflect that we're between joins.
          setStatus("reconnecting");
        }
      });

    return () => {
      cancelled = true;
      useRegionStore.getState().setRemote(null);
      useTokensStore.getState().setRemote(null);
      useRollLog.getState().setRemote(null);
      useCombatStore.getState().setRemote(null);
      useBattlemapStore.getState().setRemote(null);
      void db.removeChannel(channel);
    };
  }, [campaignId, user?.id, user?.email]);

  return { online, status };
}
