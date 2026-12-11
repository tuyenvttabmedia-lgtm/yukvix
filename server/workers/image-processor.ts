/**
 * Image Processor (V4.16 Final)
 * - Converts images to 3 WebP variants: 4K/full, medium (free tier), thumb
 * - Strips EXIF metadata (Sharp does this automatically during WebP conversion)
 * - Deletes original after processing
 */

import sharp from "sharp";
import path from "path";
import fs from "fs/promises";
import {
  FREE_VIEW_MAX_EDGE,
  MEDIUM_WEBP_QUALITY,
  THUMB_EDGE,
  THUMB_WEBP_QUALITY,
  VIP_WEBP_MAX_EDGE,
  VIP_WEBP_QUALITY,
  mediumEncodeMaxEdge,
} from "@shared/image-quality";

export interface ImageProcessOptions {
  inputPath: string;
  outputDir: string; // base dir; subdirs webp/medium/thumb must already exist
  albumSlug: string;
  counter: number; // 1-based sequential number for filename
  webp4kSize?: number; // default VIP_WEBP_MAX_EDGE
  webp4kQuality?: number; // default VIP_WEBP_QUALITY
  mediumSize?: number; // default FREE_VIEW_MAX_EDGE (1200)
  mediumQuality?: number; // default MEDIUM_WEBP_QUALITY
  thumbSize?: number; // default THUMB_EDGE
  thumbQuality?: number; // default THUMB_WEBP_QUALITY
}

export interface ImageProcessResult {
  filename: string;
  webpKey: string; // relative path (for upload key)
  mediumKey: string;
  thumbKey: string;
  sortOrder: number;
  webp4kSize: number; // bytes
}

/**
 * Process a single image into 3 WebP variants.
 * V4.15: allowedTypes without leading dot (path.extname().slice(1) returns 'jpg' not '.jpg')
 * V4.16: Delete original after successful processing
 */
export async function processImage(opts: ImageProcessOptions): Promise<ImageProcessResult> {
  const {
    inputPath,
    outputDir,
    albumSlug,
    counter,
    webp4kSize = parseInt(process.env.IMPORT_WEBP_4K_SIZE || String(VIP_WEBP_MAX_EDGE)),
    webp4kQuality = parseInt(process.env.IMPORT_WEBP_4K_QUALITY || String(VIP_WEBP_QUALITY)),
    mediumSize = parseInt(process.env.IMPORT_MEDIUM_SIZE || String(mediumEncodeMaxEdge())),
    mediumQuality = parseInt(process.env.IMPORT_MEDIUM_QUALITY || String(MEDIUM_WEBP_QUALITY)),
    thumbSize = parseInt(process.env.IMPORT_THUMB_SIZE || String(THUMB_EDGE)),
    thumbQuality = parseInt(process.env.IMPORT_THUMB_QUALITY || String(THUMB_WEBP_QUALITY)),
  } = opts;
  // Never encode free medium above the free lightbox cap (ignores oversized env).
  const mediumEdge = Math.min(mediumSize, FREE_VIEW_MAX_EDGE);

  const paddedNum = String(counter).padStart(3, "0");
  const filename = `${albumSlug}-${paddedNum}.webp`;

  const webp4kPath = path.join(outputDir, "webp", filename);
  const mediumPath = path.join(outputDir, "medium", filename);
  const thumbPath = path.join(outputDir, "thumb", filename);

  // Read input file once
  const buffer = await fs.readFile(inputPath);

  // STEP 1: Generate 4K WebP (max webp4kSize px, quality webp4kQuality)
  // Sharp automatically strips EXIF during WebP conversion
  await sharp(buffer)
    .resize(webp4kSize, webp4kSize, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: webp4kQuality })
    .toFile(webp4kPath);

  const webp4kStats = await fs.stat(webp4kPath);

  // STEP 2: Generate medium WebP (free lightbox tier)
  await sharp(buffer)
    .resize(mediumEdge, mediumEdge, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: mediumQuality })
    .toFile(mediumPath);

  // STEP 3: Generate clean thumb (thumbSize px, quality thumbQuality)
  await sharp(buffer)
    .resize(thumbSize, thumbSize, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: thumbQuality })
    .toFile(thumbPath);

  // STEP 4: Delete original (no longer needed after processing)
  await fs.unlink(inputPath);

  return {
    filename,
    webpKey: `albums/${albumSlug}/webp/${filename}`,
    mediumKey: `albums/${albumSlug}/medium/${filename}`,
    thumbKey: `albums/${albumSlug}/thumb/${filename}`,
    sortOrder: counter,
    webp4kSize: webp4kStats.size,
  };
}
