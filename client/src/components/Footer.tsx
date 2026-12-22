import { trpc } from "@/lib/trpc";
import { Crown, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";

// Social icon mapping (simple text-based fallback)
const SOCIAL_ICONS: Record<string, string> = {
  twitter: "𝕏",
  x: "𝕏",
  instagram: "📷",
  facebook: "f",
  youtube: "▶",
  tiktok: "♪",
  discord: "💬",
  patreon: "P",
};

export default function Footer() {
  const { data: settings } = trpc.cms.getPublicSettings.useQuery();
  const { data: footerMenuData } = trpc.cms.getPublicMenu.useQuery({ location: "footer" });
  const { data: categories } = trpc.albums.categories.useQuery();
  const { t } = useTranslation();

  const footerText = settings?.["footer_text"] || `© ${new Date().getFullYear()} Yukvix. All rights reserved.`;
  const siteName = settings?.["site_name"] || "Yukvix";
  const tagline = settings?.["site_tagline"] || "Premium cosplay photography gallery. Discover stunning cosplays from talented artists worldwide.";

  let socialLinks: { id: string; platform: string; url: string }[] = [];
  try { socialLinks = JSON.parse(settings?.["social_links"] || "[]"); } catch { /* ignore */ }

  const footerItems = footerMenuData?.items ?? [];

  // Fallback footer links if CMS menu is empty
  const defaultLinks = [
    { label: t("footer.about"), url: "/about" },
    { label: t("footer.siteInfo"), url: "/info" },
    { label: t("footer.privacyPolicy"), url: "/privacy" },
    { label: t("footer.termsOfService"), url: "/terms" },
    { label: t("footer.contact"), url: "/contact" },
    { label: t("footer.dmca"), url: "/dmca" },
  ];

  const baseLegalLinks = footerItems.length > 0
    ? footerItems.map((i) => ({ label: i.label, url: i.url }))
    : defaultLinks;

  // Always show 18 U.S.C. 2257 (ad-network requirement), even with a custom CMS footer menu.
  const legalLinks = baseLegalLinks.some((l) => l.url === "/2257")
    ? baseLegalLinks
    : [...baseLegalLinks, { label: t("footer.compliance2257", "18 U.S.C. 2257"), url: "/2257" }];

  const categoryLinks = (categories ?? []).filter(
    (c) => ((c as { albumCount?: number }).albumCount ?? 1) > 0
  );

  return (
    <footer className="border-t border-border/50 bg-card/50 mt-8 md:mt-16">
      <div className="container py-8 md:py-12">
        <div className="flex flex-col gap-8 lg:grid lg:grid-cols-5 lg:gap-8">
          {/* Brand — centered on mobile, left on desktop */}
          <div className="lg:col-span-2 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
              <span
                className="text-lg font-bold"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  background: "linear-gradient(135deg, oklch(0.90 0.12 80), oklch(0.72 0.18 50))",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                {siteName}
              </span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">{tagline}</p>
            <div className="flex items-center justify-center lg:justify-start gap-2 mt-4">
              <Link
                href="/vip"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
              >
                <Crown className="w-3.5 h-3.5" />
                {t("footer.becomeVip")}
              </Link>
            </div>

            {socialLinks.length > 0 && (
              <div className="flex items-center justify-center lg:justify-start gap-3 mt-4">
                {socialLinks.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={s.platform}
                    className="w-8 h-8 rounded-full bg-secondary hover:bg-primary/20 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors text-xs font-bold"
                  >
                    {SOCIAL_ICONS[s.platform.toLowerCase()] ?? s.platform.slice(0, 1).toUpperCase()}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Link columns — 3 equal cols on mobile; join parent grid on lg */}
          <div className="grid grid-cols-3 gap-3 sm:gap-6 w-full lg:contents">
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground mb-3">{t("footer.explore")}</h4>
              <ul className="space-y-2">
                {[
                  { href: "/gallery", label: t("footer.allAlbums") },
                  { href: "/creators", label: t("nav.creators") },
                  { href: "/tags", label: t("nav.tags") },
                  { href: "/gallery?vip=true", label: t("footer.vipExclusive") },
                ].map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground mb-3">{t("footer.categories")}</h4>
              <ul className="space-y-2">
                {categoryLinks.length > 0 ? (
                  categoryLinks.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        href={`/gallery?category=${encodeURIComponent(cat.slug)}`}
                        className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li>
                    <Link href="/gallery" className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {t("footer.allAlbums")}
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground mb-3">{t("footer.info")}</h4>
              <ul className="space-y-2">
                {legalLinks.map(({ url, label }) => (
                  <li key={url}>
                    <Link href={url} className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 md:mt-10 pt-5 md:pt-6 border-t border-border/50 flex flex-col items-center text-center sm:flex-row sm:text-left sm:justify-between gap-2 sm:gap-4">
          <p className="text-xs text-muted-foreground">{footerText}</p>
          <p className="text-xs text-muted-foreground">{t("footer.tagline")}</p>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground/80 text-center sm:text-left">
          <strong className="font-semibold text-muted-foreground">
            {t("footer.compliance2257Title", "18 U.S.C. 2257 Compliance Statement")}:
          </strong>{" "}
          {t(
            "footer.compliance2257Text",
            "Yukvix curates images collected from third-party and public sources and is not the producer of any content. We do not knowingly host content depicting anyone under 18 and remove any reported content promptly. All images belong to their respective owners."
          )}{" "}
          <Link href="/2257" className="underline hover:text-foreground transition-colors">
            {t("footer.compliance2257Link", "Read the full statement")}
          </Link>
          .
        </p>
      </div>
    </footer>
  );
}
