import { supabase } from "@/lib/supabase";

/**
 * Upload a battlemap image to the campaign's Storage folder and return its
 * public URL. Objects are keyed `<campaignId>/<file>` so the Storage RLS can
 * gate writes on campaign membership.
 */
export async function uploadBattlemapImage(campaignId: string, file: File): Promise<string> {
  if (!supabase) throw new Error("Cloud sync is not configured.");
  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `${campaignId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from("battlemaps")
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  return supabase.storage.from("battlemaps").getPublicUrl(path).data.publicUrl;
}
