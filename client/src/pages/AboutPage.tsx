/**
 * About — compact vertical rhythm, full Home container width.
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
    .slice(0, 6) as { id: number; coverUrl: string; slug?: string }[];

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

      {/* Header — full container like Home sections */}
      <section className="border-b border-border/50">
        <div className="container py-10 md:py-12">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-4">
            <Link href="/" className="hover:text-foreground transition-colors">
              {t("common.home", "Trang chủ")}
            </Link>
            <span className="text-border">/</span>
            <span className="text-foreground">{t("about.pageTitle")}</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-2xl">
              <h1
                className="text-3xl md:text-5xl font-bold text-foreground mb-3"
                style={{ ...displayFont, letterSpacing: "-0.03em" }}
              >
                {t("about.heroTitle1")}{" "}
                <span
                  style={{
                    background: "linear-gradient(135deg, oklch(0.90 0.12 80), oklch(0.72 0.18 50))",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {t("about.heroTitle2")}
                </span>
              </h1>
              <p className="text-muted-foreground leading-relaxed text-base md:text-lg">
                {t("about.heroDesc")}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <Link href="/gallery">
                <Button size="lg" className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90">
                  {t("about.browseGallery")}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/vip">
                <Button size="lg" variant="outline" className="gap-1.5">
                  <Crown className="w-4 h-4" />
                  {t("about.ctaVip")}
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm border-t border-border/50 pt-6">
            {siteStats ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <ImageIcon className="w-4 h-4 text-primary" />
                  <strong className="text-foreground font-semibold text-base">
                    {formatCount(siteStats.totalPhotos)}
                  </strong>
                  {t("about.statPhotos")}
                </span>
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Star className="w-4 h-4 text-primary" />
                  <strong className="text-foreground font-semibold text-base">
                    {formatCount(siteStats.totalAlbums)}
                  </strong>
                  {t("about.statAlbums")}
                </span>
                {(siteStats.totalUsers ?? 0) >= 100 && (
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <Users className="w-4 h-4 text-primary" />
                    <strong className="text-foreground font-semibold text-base">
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
        </div>
      </section>

      {/* Story + covers — full width grid */}
      <section className="py-10 md:py-12 border-b border-border/50">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div>
              <h2
                className="text-2xl md:text-3xl font-bold text-foreground mb-3"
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
              <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2">
                {covers.map((album) => (
                  <Link
                    key={album.id}
                    href={album.slug ? `/album/${album.slug}` : "/gallery"}
                    className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-secondary"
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
        </div>
      </section>

      {/* Offers */}
      <section className="py-10 md:py-12 border-b border-border/50">
        <div className="container">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2
                className="text-2xl md:text-3xl font-bold text-foreground"
                style={displayFont}
              >
                {t("about.offerTitle")}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">{t("about.offerSubtitle")}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-8">
            {offers.map((o, i) => (
              <div key={o.title}>
                <p className="text-xs font-semibold text-primary tabular-nums mb-2">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="font-semibold text-foreground text-lg mb-1.5">{o.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{o.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="py-10 md:py-12 border-b border-border/50">
        <div className="container">
          <div className="mb-6">
            <h2
              className="text-2xl md:text-3xl font-bold text-foreground"
              style={displayFont}
            >
              {t("about.principleTitle")}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">{t("about.principleSubtitle")}</p>
          </div>

          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {principles.map((label) => (
              <li
                key={label}
                className="flex items-start gap-2.5 text-sm text-foreground/90"
              >
                <span className="mt-0.5 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-primary" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* VIP strip — same pattern as Home VIP banner */}
      <section className="py-10 md:py-12">
        <div className="container">
          <div
            className="relative overflow-hidden rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.14 0.015 50) 0%, oklch(0.12 0.008 260) 50%, oklch(0.14 0.015 50) 100%)",
              border: "1px solid oklch(0.72 0.18 50 / 0.3)",
            }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse 60% 80% at 100% 50%, oklch(0.72 0.18 50 / 0.08), transparent)",
              }}
            />
            <div className="relative min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-4 h-4 text-primary shrink-0" />
                <span className="text-sm font-semibold text-primary uppercase tracking-wider">
                  {t("about.vipLabel")}
                </span>
              </div>
              <h2
                className="text-xl md:text-2xl font-bold text-foreground mb-1"
                style={displayFont}
              >
                {t("about.vipTitle")}
              </h2>
              <p className="text-sm text-muted-foreground">
                {t("about.vipFeat1")} · {t("about.vipFeat2")} · {t("about.vipFeat3")}
              </p>
            </div>
            <div className="relative flex flex-wrap gap-2 shrink-0">
              <Link href="/vip">
                <Button className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90">
                  <Crown className="w-4 h-4" />
                  {t("about.ctaVip")}
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline">{t("about.getInTouch")}</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
