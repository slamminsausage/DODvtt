import { supabase } from "@/lib/supabase";
import { campaignSchema, memberSchema, type Campaign, type Member } from "./schema";

/**
 * Campaigns are inherently multiplayer, so this layer is cloud-only. Callers
 * gate on isCloudEnabled and show a notice in Local Mode.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
const rowToCampaign = (r: any): Campaign =>
  campaignSchema.parse({ id: r.id, ownerId: r.owner_id, name: r.name, joinCode: r.join_code, createdAt: r.created_at });
const rowToMember = (r: any): Member =>
  memberSchema.parse({ campaignId: r.campaign_id, userId: r.user_id, role: r.role, characterId: r.character_id });
/* eslint-enable @typescript-eslint/no-explicit-any */

function db() {
  if (!supabase) throw new Error("Campaigns require a configured Supabase backend.");
  return supabase;
}

export const campaignRepo = {
  /** Campaigns the current user owns or is a member of. */
  async list(): Promise<Campaign[]> {
    const { data, error } = await db().from("campaigns").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map(rowToCampaign);
  },

  async create(name: string): Promise<Campaign> {
    const { data: auth } = await db().auth.getUser();
    const { data, error } = await db()
      .from("campaigns")
      .insert({ name, owner_id: auth.user?.id })
      .select("*")
      .single();
    if (error) throw error;
    const campaign = rowToCampaign(data);
    // The owner is also a member (as GM), so member-scoped queries include them.
    await db().from("campaign_members").upsert({ campaign_id: campaign.id, user_id: auth.user?.id, role: "gm" });
    return campaign;
  },

  /** Join via share code (SECURITY DEFINER RPC); returns the campaign id. */
  async join(code: string): Promise<string> {
    const { data, error } = await db().rpc("join_campaign", { code: code.trim() });
    if (error) throw error;
    return data as string;
  },

  async members(campaignId: string): Promise<Member[]> {
    const { data, error } = await db().from("campaign_members").select("*").eq("campaign_id", campaignId);
    if (error) throw error;
    return (data ?? []).map(rowToMember);
  },

  async leave(campaignId: string): Promise<void> {
    const { data: auth } = await db().auth.getUser();
    const { error } = await db().from("campaign_members").delete().eq("campaign_id", campaignId).eq("user_id", auth.user?.id);
    if (error) throw error;
  },
};
