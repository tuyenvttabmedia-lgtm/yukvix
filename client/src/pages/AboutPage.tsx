/**
 * About — compact, friendly editorial page aligned with Home/Vip density.
 */
import { useTranslation } from "react-i18next";
import { trpc } from "@/lib/trpc";
import SeoHead from "@/components/SeoHead";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  ArrowRight,
  Check,
  Crown,
  ImageIcon,
  Star,
  Users,
} from "lucide-react";

const displayFont = { fontFamily: "'Playfair Display', serif" } as const;

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}K+`;
  return `${n}+`;
}

export default function AboutPage() {
  const { t } = useTranslation();
  const { data: home } = trpc.albums.homeBootstrap.useQuery();
  const siteStats = home?.siteStats;
  const covers = (
    home?.featured?.items ?? home?.newest?.items ?? []
  )
    .filter((a: { coverUrl?: string | null }) => !!a.coverUrl)
    .slice(0, 4) as { id: number; coverUrl: string; slug?: string }[];

  const offers = [
    { title: t("about.offer1Title"), desc: t("about.offer1Desc") },
    { title: t("about.offer2Title"), desc: t("about.offer2Desc") },
    { title: t("about.offer3Title"), desc: t("about.offer3Desc") },
  ];

  const principles = [
    t("about.principle1Title"),
    t("about.principle2Title"),
    t("about.principle3Title"),
    t("about.principle4Title"),
  ];

  return (
    <>
      <SeoHead
        title={`${t("about.pageTitle")} — Yukvix`}
        description={t("about.pageDesc")}
        canonical="/about"
      />

      <div className="container max-w-4xl py-8 md:py-10">
        {/* Header */}
        <header className="mb-8 md:mb-10">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-4">
            <Link href="/" className="hover:text-foreground transition-colors">
              {t("common.home", "Trang chủ")}
            </Link>
            <span className="text-border">/</span>
            <span className="text-foreground">{t("about.pageTitle")}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
            <div className="max-w-xl">
              <h1
                className="text-3xl md:text-4xl font-bold text-foreground mb-3"
                style={displayFont}
              >
                {t("about.heroTitle1")}{" "}
                <span className="text-primary">{t("about.heroTitle2")}</span>
              </h1>
              <p className="text-muted-foreground leading-relaxed">
                {t("about.heroDesc")}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <Link href="/gallery">
                <Button className="gap-1.5">
                  {t("about.browseGallery")}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/vip">
                <Button variant="outline" className="gap-1.5">
                  <Crown className="w-4 h-4" />
                  {t("about.ctaVip")}
                </Button>
              </Link>
            </div>
          </div>

          {/* Compact live stats */}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm border-t border-border/50 pt-5">
            {siteStats ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <ImageIcon className="w-3.5 h-3.5 text-primary" />
                  <strong className="text-foreground font-semibold">
                    {formatCount(siteStats.totalPhotos)}
                  </strong>
                  {t("about.statPhotos")}
                </span>
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Star className="w-3.5 h-3.5 text-primary" />
                  <strong className="text-foreground font-semibold">
                    {formatCount(siteStats.totalAlbums)}
                  </strong>
                  {t("about.statAlbums")}
                </span>
                {(siteStats.totalUsers ?? 0) >= 100 && (
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <Users className="w-3.5 h-3.5 text-primary" />
                    <strong className="text-foreground font-semibold">
                      {formatCount(siteStats.totalUsers)}
                    </strong>
                    {t("about.statMembers")}
                  </span>
                )}
              </>
            ) : (
              <div className="h-5 w-48 skeleton rounded" />
            )}
          </div>
        </header>

        {/* Story + covers */}
        <section className="mb-10 md:mb-12">
          <div className="grid md:grid-cols-[1.2fr_1fr] gap-6 md:gap-8 items-start">
            <div>
              <h2
                className="text-xl md:text-2xl font-bold text-foreground mb-3"
                style={displayFont}
              >
                {t("about.missionTitle")}
              </h2>
              <p className="text-foreground/90 leading-relaxed mb-3">
                {t("about.missionLead")}
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                {t("about.missionBody")}
              </p>
              <Link
                href="/creators"
                className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary/80"
              >
                {t("about.exploreCreators")}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {covers.length > 0 ? (
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                {covers.map((album) => (
                  <Link
                    key={album.id}
                    href={album.slug ? `/album/${album.slug}` : "/gallery"}
                    className="group relative aspect-[3/4] overflow-hidden rounded-lg bg-secondary"
                  >
                    <img
                      src={album.coverUrl}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-400 group-hover:scale-105"
                      loading="lazy"
                    />
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {/* Offers — compact 3-col */}
        <section className="mb-10 md:mb-12 border-t border-border/50 pt-8">
          <h2
            className="text-xl md:text-2xl font-bold text-foreground mb-1"
            style={displayFont}
          >
            {t("about.offerTitle")}
          </h2>
          <p className="text-sm text-muted-foreground mb-6">{t("about.offerSubtitle")}</p>

          <div className="grid sm:grid-cols-3 gap-6">
            {offers.map((o, i) => (
              <div key={o.title} className="sm:border-l sm:border-border/50 sm:pl-5 first:sm:border-l-0 first:sm:pl-0">
                <p className="text-xs font-semibold text-primary tabular-nums mb-2">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="font-semibold text-foreground mb-1.5">{o.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{o.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Principles — friendly checklist */}
        <section className="mb-10 md:mb-12 border-t border-border/50 pt-8">
          <h2
            className="text-xl md:text-2xl font-bold text-foreground mb-1"
            style={displayFont}
          >
            {t("about.principleTitle")}
          </h2>
          <p className="text-sm text-muted-foreground mb-5">{t("about.principleSubtitle")}</p>

          <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
            {principles.map((label) => (
              <li key={label} className="flex items-start gap-2.5 text-sm text-foreground/90">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-primary" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </section>

        {/* Combined VIP + contact CTA */}
        <section
          className="rounded-xl p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.14 0.015 50 / 0.45), oklch(0.12 0.008 260))",
            border: "1px solid oklch(0.72 0.18 50 / 0.25)",
          }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Crown className="w-4 h-4 text-primary shrink-0" />
              <h2 className="font-semibold text-foreground">{t("about.vipTitle")}</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              {t("about.vipFeat1")} · {t("about.vipFeat2")} · {t("about.vipFeat3")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link href="/vip">
              <Button size="sm" className="gap-1.5">
                <Crown className="w-3.5 h-3.5" />
                {t("about.ctaVip")}
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="sm" variant="outline">
                {t("about.getInTouch")}
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
