/** Import Profile snapshot schema version. */
export const IMPORT_PROFILE_VERSION = "1.0.0";

/** "off" = do not create vip-zips (recommended; downloads disabled). */
export type VipZipMode = "off" | "copy" | "regenerate";

export interface ImportProfileSnapshot {
  profileVersion: string;
  profile: string;
  publish: "draft" | "published" | string;
  vip: boolean;
  preview: number;
  seo: string;
  watermark: boolean;
  vipZipMode: VipZipMode;
  zipImportV2: boolean;
}

export interface BuildImportProfileInput {
  publishMode?: "draft" | "published" | string;
  defaultVip?: boolean;
  freePreviewCount?: number;
  profile?: string;
}

export function resolveVipZipMode(raw?: string | null): VipZipMode {
  const mode = (raw || process.env.VIP_ZIP_MODE || "off").toLowerCase();
  if (mode === "copy" || mode === "regenerate") return mode;
  return "off";
}

/** Public album ZIP download (VIP button). Default off to avoid Wasabi vip-zips cost. */
export function isAlbumZipDownloadEnabled(): boolean {
  return process.env.ALBUM_ZIP_DOWNLOAD_ENABLED === "true";
}

export function buildImportProfileSnapshot(
  input: BuildImportProfileInput = {}
): ImportProfileSnapshot {
  const vipZipMode = resolveVipZipMode();

  return {
    profileVersion: IMPORT_PROFILE_VERSION,
    profile: input.profile ?? "default",
    publish: input.publishMode ?? "draft",
    vip: input.defaultVip ?? true,
    preview: input.freePreviewCount ?? 10,
    seo: "gemini",
    watermark: false,
    vipZipMode,
    zipImportV2: true,
  };
}

export function parseImportProfile(raw: string | null | undefined): ImportProfileSnapshot | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ImportProfileSnapshot;
  } catch {
    return null;
  }
}

export function isZipImportV2Enabled(profile: ImportProfileSnapshot | null): boolean {
  if (profile?.zipImportV2 !== undefined) return profile.zipImportV2;
  return process.env.ZIP_IMPORT_V2 === "true";
}

/** Batch auto-publish: photos ready; VIP zip only required when vipZipMode is copy/regenerate. */
export function shouldAutoPublishAfterImport(
  profile: ImportProfileSnapshot | null,
  opts: { photoCount: number; vipZipReady: boolean; isVipAlbum: boolean }
): boolean {
  if (profile?.publish !== "published") return false;
  if (opts.photoCount <= 0) return false;
  const zipMode = resolveVipZipMode(profile?.vipZipMode);
  const zipRequired = zipMode !== "off" && isAlbumZipDownloadEnabled();
  if (opts.isVipAlbum && zipRequired && !opts.vipZipReady) return false;
  return true;
}
