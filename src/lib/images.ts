// ─── Media URLs ──────────────────────────────────────────────────
// A stored path may be an object path inside a public Supabase bucket, an
// absolute URL, or a site-relative path. Known bucket prefixes are honoured
// so paths stored as "projects-media/..." resolve to that bucket.

export const PHOTOS_BUCKET = "project-photos";
export const DOCS_BUCKET = "project-docs";
export const MEDIA_BUCKET = "projects-media";
const BUCKETS = [MEDIA_BUCKET, PHOTOS_BUCKET, DOCS_BUCKET];

function storageUrl(path: string | null | undefined, bucket: string): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("/")) return path;

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  if (!base) return path;

  let clean = path.replace(/^\/+/, "");
  const prefixed = BUCKETS.find((b) => clean.startsWith(`${b}/`));
  const target = prefixed ?? bucket;
  if (prefixed) clean = clean.slice(target.length + 1);
  return `${base}/storage/v1/object/public/${target}/${clean}`;
}

export function publicPhotoUrl(path: string | null | undefined): string {
  return storageUrl(path, PHOTOS_BUCKET);
}

export function publicDocUrl(path: string | null | undefined): string {
  return storageUrl(path, DOCS_BUCKET);
}

/** Public URL for photos/videos stored in the "projects-media" bucket. */
export function publicMediaUrl(path: string | null | undefined): string {
  return storageUrl(path, MEDIA_BUCKET);
}

/** Grid-size variant of a stored photo ("cover.webp" → "cover-thumb.webp"). */
export function thumbUrl(path: string | null | undefined): string {
  const url = publicPhotoUrl(path);
  if (!url) return "";
  return url.replace(/(\.[a-z0-9]+)$/i, "-thumb$1");
}
