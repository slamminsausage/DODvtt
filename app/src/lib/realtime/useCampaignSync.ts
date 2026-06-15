import React from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { useRegionStore } from "@/lib/stores/regionStore";
import { useTokensStore, type MapToken } from "@/lib/stores/tokensStore";

export interface PresenceMember { userId: string; email?: string }

/**
 * useCampaignSync — binds the region + tokens stores to a campaign's Supabase
 * rows and Realtime channel. Loads initial state, write-throughs local edits,
 * applies incoming postgres_changes, and tracks Presence. A no-op (returns
 * empty presence) when cloud is disabled or no campaign is active, so Local
 * Mode keeps working untouched.
 */
export function useCampaignSync(campaignId: string | null) {
  const { user } = useAuth();
  const [online, setOnline] = React.useState<PresenceMember[]>([]);

  React.useEffect(() => {
    const region = useRegionStore.getState();
    const tokens = useTokensStore.getState();

    if (!supabase || !campaignId) {
      region.setRemote(null);
      tokens.setRemote(null);
      return;
    }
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

    // ---- initial hydrate ----
    (async () => {
      const [{ data: heatRows }, { data: pressRows }, { data: tokenRows }] = await Promise.all([
        db.from("map_state").select("location_id,heat").eq("campaign_id", campaignId),
        db.from("pressure_state").select("track_id,filled").eq("campaign_id", campaignId),
        db.from("tokens").select("*").eq("campaign_id", campaignId),
      ]);
      if (cancelled) return;
      useRegionStore.getState().hydrate(
        Object.fromEntries((heatRows ?? []).map((r) => [r.location_id, r.heat])),
        Object.fromEntries((pressRows ?? []).map((r) => [r.track_id, r.filled])),
      );
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      useTokensStore.getState().hydrate((tokenRows ?? []).map((r: any) => ({ id: r.id, label: r.label, x: r.x, y: r.y, characterId: r.character_id } as MapToken)));
    })();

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
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState<{ email?: string }>();
        const members: PresenceMember[] = Object.entries(state).map(([userId, metas]) => ({ userId, email: metas[0]?.email }));
        setOnline(members);
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") void channel.track({ email: user?.email });
      });

    return () => {
      cancelled = true;
      useRegionStore.getState().setRemote(null);
      useTokensStore.getState().setRemote(null);
      void db.removeChannel(channel);
    };
  }, [campaignId, user?.id, user?.email]);

  return { online };
}
