import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";

type HeadInjectSettings = {
  gtmContainerId?: string | null;
  gscVerificationMeta?: string | null;
  exoVerificationName?: string | null;
  exoVerificationContent?: string | null;
};

// Cache SEO / verification settings for 5 minutes to avoid DB hit on every page load
let seoSettingsCache: HeadInjectSettings | null = null;
let seoSettingsCacheTime = 0;
const SEO_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function sanitizeMetaToken(value: string): string {
  return value.trim().replace(/[^\w.-]/g, "");
}

async function getSeoSettings(): Promise<HeadInjectSettings | null> {
  const now = Date.now();
  if (seoSettingsCache && now - seoSettingsCacheTime < SEO_CACHE_TTL) {
    return seoSettingsCache;
  }
  try {
    const { getDb } = await import("../db.js");
    const { seoSettings, siteSettings } = await import("../../drizzle/schema.js");
    const { inArray } = await import("drizzle-orm");
    const db = await getDb();
    if (!db) return null;
    const rows = await db.select().from(seoSettings).limit(1);
    const exoRows = await db
      .select()
      .from(siteSettings)
      .where(
        inArray(siteSettings.key, [
          "exoclick_verification_name",
          "exoclick_verification_content",
        ])
      );
    const exoMap = Object.fromEntries(exoRows.map((r) => [r.key, r.value]));
    seoSettingsCache = {
      ...(rows[0] ?? {}),
      exoVerificationName: exoMap.exoclick_verification_name ?? null,
      exoVerificationContent: exoMap.exoclick_verification_content ?? null,
    };
    seoSettingsCacheTime = now;
    return seoSettingsCache;
  } catch {
    return null;
  }
}

import { isNoIndexPath, resolveSpaHtml, spaHtmlCacheControl } from "./meta-injection.js";
import { staticAssetCacheControl } from "./static-cache.js";

export function invalidateSeoSettingsCache() {
  seoSettingsCache = null;
  seoSettingsCacheTime = 0;
}

function injectSeoIntoHtml(html: string, settings: HeadInjectSettings | null): string {
  if (!settings) return html;
  let injected = html;
  const headTags: string[] = [];

  if (settings.gscVerificationMeta) {
    const content = sanitizeMetaToken(String(settings.gscVerificationMeta));
    if (content) {
      headTags.push(`<meta name="google-site-verification" content="${content}" />`);
    }
  }

  const exoName = sanitizeMetaToken(String(settings.exoVerificationName || ""));
  const exoContent = sanitizeMetaToken(String(settings.exoVerificationContent || ""));
  if (exoName && exoContent) {
    headTags.push(`<meta name="${exoName}" content="${exoContent}" />`);
  }

  if (headTags.length > 0) {
    injected = injected.replace(/<head>/i, `<head>\n    ${headTags.join("\n    ")}`);
  }

  if (settings.gtmContainerId) {
    const id = String(settings.gtmContainerId).replace(/[^A-Z0-9-]/gi, "");
    const gtmScript = `<script>window.addEventListener("load",function(){setTimeout(function(){(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');},1);});</script>`;
    if (injected.includes("</body>")) {
      injected = injected.replace(/<\/body>/, `  ${gtmScript}\n  </body>`);
    } else {
      injected = injected.replace(/<\/head>/, `  ${gtmScript}\n  </head>`);
    }
  }

  return injected;
}

async function sendSpaHtml(
  req: { protocol: string; get: (h: string) => string | undefined; originalUrl: string },
  res: { status: (code: number) => { set: (h: Record<string, string>) => { end: (body: string) => void } } },
  html: string
): Promise<void> {
  const seoSettings = await getSeoSettings();
  html = injectSeoIntoHtml(html, seoSettings);
  const siteUrl = process.env.SITE_URL || `${req.protocol}://${req.get("host")}`;
  const { html: finalHtml, status } = await resolveSpaHtml(html, req.originalUrl, siteUrl);
  const cacheControl = spaHtmlCacheControl(req.originalUrl);
  res.status(status).set({
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": cacheControl,
    "CDN-Cache-Control": isNoIndexPath(req.originalUrl)
      ? "no-store"
      : "public, max-age=60, stale-while-revalidate=300",
  }).end(finalHtml);
}

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      let page = await vite.transformIndexHtml(url, template);
      await sendSpaHtml(req, res, page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  app.use(
    express.static(distPath, {
      index: false,
      setHeaders(res, filePath) {
        const cacheControl = staticAssetCacheControl(filePath);
        res.setHeader("Cache-Control", cacheControl);
        res.setHeader("CDN-Cache-Control", cacheControl);
      },
    })
  );

  app.use("*", async (req, res) => {
    try {
      const indexPath = path.resolve(distPath, "index.html");
      let html = await fs.promises.readFile(indexPath, "utf-8");
      await sendSpaHtml(req, res, html);
    } catch {
      res.sendFile(path.resolve(distPath, "index.html"));
    }
  });
}
