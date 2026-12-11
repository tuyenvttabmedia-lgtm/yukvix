/**
 * One-shot / ops script: reassign albums.categoryId from title rules.
 * Usage (on VPS, from repo root):
 *   npx tsx server/scripts/reassign-album-categories.ts [--dry-run]
 */
import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";
import { detectAlbumCategorySlug } from "../../shared/album-category";

function loadEnv(): Record<string, string> {
  const envPath = path.resolve(process.cwd(), ".env");
  const raw = fs.readFileSync(envPath, "utf8");
  return Object.fromEntries(
    raw
      .split(/\r?\n/)
      .filter((l) => l && !l.startsWith("#") && l.includes("="))
      .map((l) => {
        const i = l.indexOf("=");
        return [
          l.slice(0, i).trim(),
          l
            .slice(i + 1)
            .trim()
            .replace(/^"|"$/g, "")
            .replace(/^'|'$/g, ""),
        ];
      })
  );
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const env = loadEnv();
  const conn = env.DATABASE_URL
    ? await mysql.createConnection(env.DATABASE_URL)
    : await mysql.createConnection({
        host: env.DATABASE_HOST || env.DB_HOST,
        port: Number(env.DATABASE_PORT || env.DB_PORT || 3306),
        user: env.DATABASE_USER || env.DB_USER,
        password: env.DATABASE_PASSWORD || env.DB_PASSWORD,
        database: env.DATABASE_NAME || env.DB_NAME,
      });

  const [cats] = await conn.query<{ id: number; name: string; slug: string }[]>(
    "SELECT id, name, slug FROM categories"
  );
  const bySlug = new Map(cats.map((c) => [c.slug, c]));

  const [albums] = await conn.query<{ id: number; title: string; categoryId: number | null }[]>(
    "SELECT id, title, categoryId FROM albums"
  );

  let updated = 0;
  let already = 0;
  let skipped = 0;
  const changes: Record<string, number> = {};

  for (const album of albums) {
    const slug = detectAlbumCategorySlug(album.title);
    if (!slug) {
      skipped++;
      continue;
    }
    const cat = bySlug.get(slug);
    if (!cat) {
      skipped++;
      continue;
    }
    if (album.categoryId === cat.id) {
      already++;
      continue;
    }
    const key = `${album.categoryId ?? "null"}→${cat.slug}`;
    changes[key] = (changes[key] || 0) + 1;
    if (!dryRun) {
      await conn.execute("UPDATE albums SET categoryId = ? WHERE id = ?", [cat.id, album.id]);
    }
    updated++;
  }

  console.log(
    JSON.stringify(
      {
        dryRun,
        total: albums.length,
        updated,
        alreadyCorrect: already,
        skippedNoRule: skipped,
        changes,
      },
      null,
      2
    )
  );

  await conn.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
