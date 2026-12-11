/**
 * Infer album category slug from title/filename.
 * Priority is intentional: explicit tags → script/language → studio brands → cosplay cues.
 */
export type AlbumCategorySlug =
  | "ai-enhanced"
  | "aigirl"
  | "horror"
  | "korea"
  | "japan"
  | "china"
  | "cosplay"
  | "anime"
  | "game"
  | "fantasy";

const HANGUL = /[가-힣]/;
const HIRAGANA_KATAKANA = /[ぁ-んァ-ヶｦ-ﾟ]/;
const HAN = /[一-龥]/;

const KOREA_BRANDS =
  /\b(artgravia|djawa|pure\s*media|creamsoda|sweet\s*box|bimilstory|bluecake|espa[cç]ia\s*korea|espa[cç]ia|loozy|kiwi\s*bunny|k-?pop|korea)\b/i;

const JAPAN_BRANDS =
  /\b(gravure|グラビア|comiket|tokyo|osaka|kyoto|graphis|weekly\s*playboy|young\s*jump|s-cute|prestige|idea\s*pocket|soda)\b/i;

const CHINA_BRANDS =
  /\b(xiuren|xiu\s*ren|imiss|youmi|feilin|mfstar|ugirls|toutiao|mygirl|micat|xingyan|bololi|cuiqingwa|legbaby|kelagirls|huawei|fantasy\s*factory)\b/i;

const COSPLAY_CUES =
  /\b(coser|cosplay|コスプレ|genshin|honkai|fate\/|fgo\b|nikke|arknights|azur\s*lane|idolmaster|hololive|vtuber|dead\s*or\s*alive|blue\s*archive)\b/i;

/**
 * Returns a category slug from album title, or null when no confident rule matches.
 */
export function detectAlbumCategorySlug(title: string): AlbumCategorySlug | null {
  const t = String(title || "").trim();
  if (!t) return null;
  const lower = t.toLowerCase();

  // 1) Explicit AI Enhanced in title
  if (/\bai[\s_-]*enhanced\b/i.test(t) || /\[ai\s*enhanced\]/i.test(t)) {
    return "ai-enhanced";
  }

  // 2) AIGirl
  if (/\baigirl\b/i.test(t) || /\bai[\s_-]*girl\b/i.test(t) || /\[aigirl\]/i.test(t)) {
    return "aigirl";
  }

  // 3) Horror (only when clearly labeled — avoid false positives)
  if (/\bhorror\b/i.test(t) || /\[horror\]/i.test(t) || /恐怖|ホラー/.test(t)) {
    return "horror";
  }

  // 4) Korea — Hangul or Korean studios (before Japan kana: Espacia Korea often has kana models)
  if (HANGUL.test(t) || KOREA_BRANDS.test(t)) return "korea";

  // 5) Japan — kana or JP brands
  // If title also has Chinese Han + Coser/China studio, prefer China
  // (avoids "护士长の秘密" style mixed titles flipping to Japan on one kana).
  if (HIRAGANA_KATAKANA.test(t)) {
    if (HAN.test(t) && (/\bcoser\b/i.test(t) || CHINA_BRANDS.test(t))) return "china";
    return "japan";
  }
  if (JAPAN_BRANDS.test(t)) return "japan";

  // 6) China — Chinese studios / Han characters
  if (CHINA_BRANDS.test(t) || HAN.test(t)) return "china";

  // 7) Cosplay cues without country script
  if (COSPLAY_CUES.test(t)) return "cosplay";

  // Soft country words in Latin titles
  if (/\bjapan(ese)?\b/.test(lower)) return "japan";
  if (/\bkorea(n)?\b/.test(lower)) return "korea";
  if (/\bchina|chinese\b/.test(lower)) return "china";

  return null;
}
