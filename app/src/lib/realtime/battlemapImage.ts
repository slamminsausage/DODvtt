import { supabase } from "@/lib/supabase";

const BUCKET = "battlemaps";
const PUBLIC_MARKER = `/storage/v1/object/public/${BUCKET}/`;

/** Max upload size for a battlemap image. */
const MAX_BYTES = 15 * 1024 * 1024;
/** Allowed raster image types → canonical file extension. SVG is excluded on
 *  purpose: the bucket is public-read, and an SVG opened directly from the
 *  Storage origin can execute embedded scripts (stored XSS). */
const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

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
  // Validate type and size before touching Storage. The <input accept> is only
  // a UI hint, so this is the real gate — never trust the client-supplied type
  // blindly, and never serve attacker-chosen extensions/content-types.
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) throw new Error("Unsupported image type. Use PNG, JPEG, WebP, GIF, or AVIF.");
  if (file.size > MAX_BYTES) throw new Error(`Image is too large (max ${MAX_BYTES / (1024 * 1024)}MB).`);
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
