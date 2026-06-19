import React from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { useRegionStore, type CustomTrack } from "@/lib/stores/regionStore";
import { useTokensStore, type MapToken } from "@/lib/stores/tokensStore";
import { useRollLog, type RollEntry } from "@/lib/stores/rollLog";
import { useCombatStore, type Encounter } from "@/lib/stores/combatStore";
import { useBattlemapStore, type BattlemapSnapshot, type BattleToken } from "@/lib/stores/battlemapStore";
import { toast } from "@/lib/stores/toastStore";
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
 * useCampaignSync binds the region / tokens / roll / combat stores to a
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
      region.setCustomTracksRemote(null);
      region.setHiddenTracksRemote(null);
      region.setNotesRemote(null);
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

    // ---- write-through writers, with error surfacing ----
    region.setRemote({
      heat: (location_id, heat) => {
        db.from("map_state")
          .upsert({ campaign_id: campaignId, location_id, heat, updated_at: new Date().toISOString() })
          .then(({ error }) => { if (error) toast.error(`Heat sync failed: ${error.message}`); });
      },
      pressure: (track_id, filled) => {
        db.from("pressure_state")
          .upsert({ campaign_id: campaignId, track_id, filled, updated_at: new Date().toISOString() })
          .then(({ error }) => { if (error) toast.error(`Pressure sync failed: ${error.message}`); });
      },
    });
    tokens.setRemote({
      upsert: (t) => {
        db.from("tokens")
          .upsert({ id: t.id, campaign_id: campaignId, label: t.label, x: t.x, y: t.y, character_id: t.characterId ?? null, updated_at: t.updatedAt ?? new Date().toISOString() })
          .then(({ error }) => { if (error) toast.error(`Token sync failed: ${error.message}`); });
      },
      remove: (id) => {
        db.from("tokens").delete().eq("id", id)
          .then(({ error }) => { if (error) toast.error(`Token remove failed: ${error.message}`); });
      },
    });
    rolls.setRemote({
      add: (e) => {
        db.from("roll_log").insert({
          id: e.id,
          campaign_id: campaignId,
          actor_id: user?.id ?? null,
          intent: e.intent,
          pool: { pool: e.pool, difficulty: e.difficulty, band: e.band, bandLabel: e.bandLabel },
          results: e.values,
          successes: e.successes,
          net_band: e.net,
          created_at: e.createdAt,
        }).then(({ error }) => { if (error) toast.error(`Roll log sync failed: ${error.message}`); });
      },
    });
    combat.setRemote({
      push: (encounter, updatedAt) => {
        db.from("combat_state")
          .upsert({ campaign_id: campaignId, encounter, updated_at: updatedAt })
          .then(({ error }) => { if (error) toast.error(`Combat sync failed: ${error.message}`); });
      },
    });
    bmap.setRemote({
      push: (snap, updatedAt) => {
        db.from("battlemap_state").upsert({
          campaign_id: campaignId,
          image_url: snap.image,
          image_w: snap.imageW,
          image_h: snap.imageH,
          grid_size: snap.gridSize,
          show_grid: snap.showGrid,
          tokens: snap.tokens,
          updated_at: updatedAt,
        }).then(({ error }) => { if (error) toast.error(`Battlemap sync failed: ${error.message}`); });
      },
    });
    region.setCustomTracksRemote({
      add: (track) => {
        db.from("custom_tracks").upsert({
          id: track.id,
          campaign_id: campaignId,
          location_id: track.locationId,
          name: track.name,
          total: track.total,
          caption: track.caption ?? null,
        }).then(({ error }) => { if (error) toast.error(`Custom track sync failed: ${error.message}`); });
      },
      remove: (id) => {
        db.from("custom_tracks").delete().eq("id", id).eq("campaign_id", campaignId)
          .then(({ error }) => { if (error) toast.error(`Custom track remove failed: ${error.message}`); });
      },
    });
    region.setHiddenTracksRemote({
      add: (track_id) => {
        db.from("hidden_tracks").upsert({ campaign_id: campaignId, track_id })
          .then(({ error }) => { if (error) toast.error(`Track delete sync failed: ${error.message}`); });
      },
      remove: (track_id) => {
        db.from("hidden_tracks").delete().eq("track_id", track_id).eq("campaign_id", campaignId)
          .then(({ error }) => { if (error) toast.error(`Track restore sync failed: ${error.message}`); });
      },
    });
    region.setNotesRemote({
      set: (entity_id, body) => {
        db.from("map_notes")
          .upsert({ campaign_id: campaignId, entity_id, body, updated_at: new Date().toISOString() })
          .then(({ error }) => { if (error) toast.error(`Notes sync failed: ${error.message}`); });
      },
    });

    // Pull authoritative state into the stores. Run on first join and again on
    // every reconnect so changes missed while offline are caught up. Each table
    // is applied independently — a single failed query won't blank other stores.
    const hydrate = async () => {
      const [heatRes, pressRes, tokenRes, rollRes, combatRes, bmapRes, customTrackRes, hiddenTrackRes, notesRes] = await Promise.all([
        db.from("map_state").select("location_id,heat").eq("campaign_id", campaignId),
        db.from("pressure_state").select("track_id,filled").eq("campaign_id", campaignId),
        db.from("tokens").select("*").eq("campaign_id", campaignId),
        db.from("roll_log").select("*").eq("campaign_id", campaignId).order("created_at", { ascending: false }).limit(50),
        db.from("combat_state").select("encounter,updated_at").eq("campaign_id", campaignId).maybeSingle(),
        db.from("battlemap_state").select("*").eq("campaign_id", campaignId).maybeSingle(),
        db.from("custom_tracks").select("*").eq("campaign_id", campaignId),
        db.from("hidden_tracks").select("track_id").eq("campaign_id", campaignId),
        db.from("map_notes").select("entity_id,body").eq("campaign_id", campaignId),
      ]);
      if (cancelled) return;

      // Only apply if both map_state and pressure_state succeeded, to avoid partial merges.
      if (!heatRes.error && !pressRes.error) {
        useRegionStore.getState().hydrate(
          Object.fromEntries((heatRes.data ?? []).map((r) => [r.location_id, r.heat])),
          Object.fromEntries((pressRes.data ?? []).map((r) => [r.track_id, r.filled])),
        );
      }
      if (!tokenRes.error) {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        useTokensStore.getState().hydrate((tokenRes.data ?? []).map((r: any) => ({
          id: r.id, label: r.label, x: r.x, y: r.y, characterId: r.character_id, updatedAt: r.updated_at,
        } as MapToken)));
      }
      if (!rollRes.error) {
        useRollLog.getState().hydrate((rollRes.data ?? []).map(mapRollRow));
      }
      if (!combatRes.error && combatRes.data?.encounter) {
        useCombatStore.getState().hydrate(combatRes.data.encounter as Encounter, combatRes.data.updated_at ?? "");
      }
      if (!bmapRes.error && bmapRes.data) {
        useBattlemapStore.getState().hydrate(mapBattlemapRow(bmapRes.data), bmapRes.data.updated_at ?? "");
      }
      if (!customTrackRes.error) {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        useRegionStore.getState().hydrateCustomTracks((customTrackRes.data ?? []).map((r: any): CustomTrack => ({
          id: r.id,
          locationId: r.location_id,
          name: r.name,
          total: r.total as 4 | 6 | 8 | 10,
          caption: r.caption ?? undefined,
        })));
      }
      if (!hiddenTrackRes.error) {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        useRegionStore.getState().hydrateHiddenTracks((hiddenTrackRes.data ?? []).map((r: any) => r.track_id as string));
      }
      if (!notesRes.error) {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        useRegionStore.getState().hydrateNotes(Object.fromEntries((notesRes.data ?? []).map((r: any) => [r.entity_id as string, (r.body ?? "") as string])));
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
          useTokensStore.getState().applyRemoteUpsert({
            id: r.id, label: r.label, x: r.x, y: r.y, characterId: r.character_id, updatedAt: r.updated_at,
          });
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
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "custom_tracks", filter }, (p) => {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const r = p.new as any;
        if (r?.id) useRegionStore.getState().applyRemoteAddCustomTrack({
          id: r.id, locationId: r.location_id, name: r.name, total: r.total, caption: r.caption ?? undefined,
        });
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "custom_tracks", filter }, (p) => {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const id = (p.old as any)?.id;
        if (id) useRegionStore.getState().applyRemoteRemoveCustomTrack(id);
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "hidden_tracks", filter }, (p) => {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const id = (p.new as any)?.track_id;
        if (id) useRegionStore.getState().applyRemoteHideTrack(id);
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "hidden_tracks", filter }, (p) => {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const id = (p.old as any)?.track_id;
        if (id) useRegionStore.getState().applyRemoteRestoreTrack(id);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "map_notes", filter }, (p) => {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const r = p.new as any;
        if (r?.entity_id != null) useRegionStore.getState().applyRemoteNote(r.entity_id, r.body ?? "");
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
          void hydrate();
        } else if (channelStatus === "CHANNEL_ERROR" || channelStatus === "TIMED_OUT" || channelStatus === "CLOSED") {
          setStatus("reconnecting");
        }
      });

    return () => {
      cancelled = true;
      useRegionStore.getState().setRemote(null);
      useRegionStore.getState().setCustomTracksRemote(null);
      useRegionStore.getState().setHiddenTracksRemote(null);
      useRegionStore.getState().setNotesRemote(null);
      useTokensStore.getState().setRemote(null);
      useRollLog.getState().setRemote(null);
      useCombatStore.getState().setRemote(null);
      useBattlemapStore.getState().setRemote(null);
      void db.removeChannel(channel);
    };
    // email is only used for presence display; only re-subscribe when identity changes.
  }, [campaignId, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return { online, status };
}
