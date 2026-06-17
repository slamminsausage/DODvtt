import { supabase } from "@/lib/supabase";

const BUCKET = "battlemaps";
const PUBLIC_MARKER = `/storage/v1/object/public/${BUCKET}/`;

/** Extract the in-bucket object path from a battlemaps public URL, if it is one. */
function pathFromPublicUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const i = url.indexOf(PUBLIC_MARKER);
  return i === -1 ? null : decodeURIComponent(url.slice(i + PUBLIC_MARKER.length));
}

/**
 * Upload a battlemap image to the campaign's Storage folder and return its
 * public URL. Objects are keyed `<campaignId>/<file>` so the Storage RLS can
 * gate writes on campaign membership. When `previousUrl` points at an image in
 * this bucket, it's removed after the new upload so stale maps don't accumulate
 * (best-effort, a failed cleanup never fails the upload).
 */
export async function uploadBattlemapImage(campaignId: string, file: File, previousUrl?: string | null): Promise<string> {
  if (!supabase) throw new Error("Cloud sync is not configured.");
  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `${campaignId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;

  const oldPath = pathFromPublicUrl(previousUrl);
  if (oldPath && oldPath !== path) {
    // Drop the prior image; ignore failures (it may already be gone / not ours).
    void supabase.storage.from(BUCKET).remove([oldPath]);
  }

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
