/**
 * Lightbox quality tiers — keep free vs VIP visually distinct.
 * Free/medium: long edge capped at FREE_VIEW_MAX_EDGE.
 * VIP original WebP: long edge up to VIP_WEBP_MAX_EDGE.
 */
export const FREE_VIEW_MAX_EDGE = 1200;
export const VIP_WEBP_MAX_EDGE = 3840;
export const THUMB_EDGE = 400;

export const MEDIUM_WEBP_QUALITY = 85;
export const VIP_WEBP_QUALITY = 88;
export const THUMB_WEBP_QUALITY = 80;

/** Default medium encode size (overridable via IMPORT_MEDIUM_SIZE). */
export function mediumEncodeMaxEdge(): number {
  const raw = Number.parseInt(process.env.IMPORT_MEDIUM_SIZE || "", 10);
  if (Number.isFinite(raw) && raw >= 640 && raw <= FREE_VIEW_MAX_EDGE) return raw;
  // Cap env above FREE_VIEW_MAX_EDGE so free never silently becomes "almost 4K".
  if (Number.isFinite(raw) && raw > FREE_VIEW_MAX_EDGE) return FREE_VIEW_MAX_EDGE;
  return FREE_VIEW_MAX_EDGE;
}

/** Scale width/height so the long edge is at most maxEdge (aspect preserved). */
export function clampImageSize(
  width: number | null | undefined,
  height: number | null | undefined,
  maxEdge: number = FREE_VIEW_MAX_EDGE
): { width: number | null; height: number | null } {
  const w = Number(width);
  const h = Number(height);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return { width: width ?? null, height: height ?? null };
  }
  const long = Math.max(w, h);
  if (long <= maxEdge) return { width: Math.round(w), height: Math.round(h) };
  const scale = maxEdge / long;
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}
