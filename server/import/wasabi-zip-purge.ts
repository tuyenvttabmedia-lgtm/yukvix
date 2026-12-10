/**
 * Purge permanent album download ZIPs from Wasabi (vip-zips/, zips/, download-zips/).
 * Safe prefixes only — never touches albums/{slug}/ image variants.
 */
import { sql } from "drizzle-orm";
import { getDb } from "../db";
import { albums, zipImportJobs } from "../../drizzle/schema";
import { deleteStorageKeys, listStorageKeysByPrefix } from "../storage-wasabi";

const ZIP_PREFIXES = ["vip-zips/", "zips/", "download-zips/"] as const;

export interface ZipPurgeResult {
  dryRun: boolean;
  prefixes: string[];
  listed: number;
  deleted: number;
  truncated: boolean;
  albumsCleared: number;
  jobsCleared: number;
  message: string;
}

export async function purgeDownloadZipObjects(opts?: {
  dryRun?: boolean;
  maxKeys?: number;
}): Promise<ZipPurgeResult> {
  const dryRun = opts?.dryRun === true;
  const maxKeys = opts?.maxKeys ?? 5000;
  const allKeys: string[] = [];
  let truncated = false;

  for (const prefix of ZIP_PREFIXES) {
    const page = await listStorageKeysByPrefix(prefix, { maxKeys: maxKeys - allKeys.length });
    allKeys.push(...page.keys);
    if (page.truncated) truncated = true;
    if (allKeys.length >= maxKeys) {
      truncated = true;
      break;
    }
  }

  let deleted = 0;
  if (!dryRun && allKeys.length > 0) {
    deleted = await deleteStorageKeys(allKeys);
  }

  let albumsCleared = 0;
  let jobsCleared = 0;
  if (!dryRun) {
    const db = await getDb();
    if (db) {
      const albumRes = await db
        .update(albums)
        .set({
          zipKey: null,
          zipUrl: null,
          zipSize: null,
          zipGeneratedAt: null,
          updatedAt: new Date(),
        })
        .where(sql`${albums.zipKey} IS NOT NULL OR ${albums.zipUrl} IS NOT NULL`);
      albumsCleared = Number((albumRes as { rowsAffected?: number })?.rowsAffected ?? 0);

      const jobRes = await db
        .update(zipImportJobs)
        .set({
          vipZipKey: null,
          vipZipStatus: "skipped",
          vipZipSize: null,
          updatedAt: new Date(),
        })
        .where(sql`${zipImportJobs.vipZipKey} IS NOT NULL`);
      jobsCleared = Number((jobRes as { rowsAffected?: number })?.rowsAffected ?? 0);
    }
  }

  return {
    dryRun,
    prefixes: [...ZIP_PREFIXES],
    listed: allKeys.length,
    deleted: dryRun ? 0 : deleted,
    truncated,
    albumsCleared,
    jobsCleared,
    message: dryRun
      ? `Dry run: would delete ${allKeys.length} ZIP object(s)${truncated ? " (more remain)" : ""}`
      : `Deleted ${deleted}/${allKeys.length} ZIP object(s); cleared ${albumsCleared} album zip fields${truncated ? " — run again for remaining keys" : ""}`,
  };
}
