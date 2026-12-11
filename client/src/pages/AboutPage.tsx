/**
 * About — editorial layout aligned with Home.
 * Real stats + album covers from homeBootstrap. Shell from PublicLayout.
 */
import { useTranslation } from "react-i18next";
import { trpc } from "@/lib/trpc";
import SeoHead from "@/components/SeoHead";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  ArrowRight,
  Crown,
  ImageIcon,
  Shield,
  Sparkles,
  Star,
  Users,
  Zap,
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
  const mosaic = (
    home?.featured?.items ?? home?.newest?.items ?? []
  )
    .filter((a: { coverUrl?: string | null }) => !!a.coverUrl)
    .slice(0, 6) as { id: number; coverUrl: string; title?: string; slug?: string }[];

  const principles = [
    {
      n: "01",
      title: t("about.principle1Title"),
      desc: t("about.principle1Desc"),
    },
    {
      n: "02",
      title: t("about.principle2Title"),
      desc: t("about.principle2Desc"),
    },
    {
      n: "03",
      title: t("about.principle3Title"),
      desc: t("about.principle3Desc"),
    },
    {
      n: "04",
      title: t("about.principle4Title"),
      desc: t("about.principle4Desc"),
    },
  ];

  const offers = [
    {
      icon: ImageIcon,
      title: t("about.offer1Title"),
      desc: t("about.offer1Desc"),
    },
    {
      icon: Users,
      title: t("about.offer2Title"),
      desc: t("about.offer2Desc"),
    },
    {
      icon: Crown,
      title: t("about.offer3Title"),
      desc: t("about.offer3Desc"),
    },
  ];

  return (
    <>
      <SeoHead
        title={`${t("about.pageTitle")} — Yukvix`}
        description={t("about.pageDesc")}
        canonical="/about"
      />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-border/50">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 50% 0%, oklch(0.72 0.18 50 / 0.16), transparent 70%)",
          }}
        />
        <div className="container relative py-16 md:py-24">
          <div className="max-w-3xl mx-auto text-center about-fade-up">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 text-sm text-primary mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              {t("about.badge")}
            </div>

            <h1
              className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-[1.08]"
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

            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto leading-relaxed">
              {t("about.heroDesc")}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
              <Link href="/gallery">
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                  {t("about.browseGallery")}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/vip">
                <Button size="lg" variant="outline" className="gap-2">
                  <Crown className="w-4 h-4" />
                  {t("about.ctaVip")}
                </Button>
              </Link>
            </div>

            {/* Live stats */}
            <div className="flex items-center justify-center gap-8 md:gap-12 pt-8 border-t border-border/50 min-h-[4.5rem]">
              {siteStats ? (
                <>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1.5 text-primary mb-1">
                      <ImageIcon className="w-4 h-4" />
                      <span className="text-xl font-bold text-foreground">
                        {formatCount(siteStats.totalPhotos)}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">{t("about.statPhotos")}</span>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1.5 text-primary mb-1">
                      <Star className="w-4 h-4" />
                      <span className="text-xl font-bold text-foreground">
                        {formatCount(siteStats.totalAlbums)}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">{t("about.statAlbums")}</span>
                  </div>
                  {(siteStats.totalUsers ?? 0) >= 100 && (
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1.5 text-primary mb-1">
                        <Users className="w-4 h-4" />
                        <span className="text-xl font-bold text-foreground">
                          {formatCount(siteStats.totalUsers)}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">{t("about.statMembers")}</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="h-10 w-20 skeleton rounded" />
                  <div className="h-10 w-20 skeleton rounded" />
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Story + mosaic ───────────────────────────────────────────────── */}
      <section className="py-12 md:py-16 border-b border-border/50">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <div>
              <p className="text-sm font-medium text-primary mb-3 tracking-wide uppercase">
                {t("about.missionEyebrow")}
              </p>
              <h2
                className="text-2xl md:text-3xl font-bold text-foreground mb-5"
                style={displayFont}
              >
                {t("about.missionTitle")}
              </h2>
              <p className="text-foreground/90 leading-relaxed mb-4 text-base md:text-lg">
                {t("about.missionLead")}
              </p>
              <p className="text-muted-foreground leading-relaxed mb-8">
                {t("about.missionBody")}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/creators">
                  <Button variant="outline" className="gap-2">
                    {t("about.exploreCreators")}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                    {t("about.getInTouch")}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Real cover mosaic — visual anchor */}
            <div className="relative">
              {mosaic.length >= 4 ? (
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {mosaic.map((album, i) => (
                    <Link
                      key={album.id}
                      href={album.slug ? `/album/${album.slug}` : "/gallery"}
                      className={`group relative overflow-hidden rounded-xl bg-secondary ${
                        i === 0 || i === 5 ? "aspect-[3/4]" : "aspect-[3/4]"
                      } ${i === 1 || i === 4 ? "translate-y-4 sm:translate-y-6" : ""}`}
                    >
                      <img
                        src={album.coverUrl}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div
                  className="aspect-[4/5] rounded-2xl border border-border/50 flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(145deg, oklch(0.16 0.02 50 / 0.5), oklch(0.12 0.008 260))",
                  }}
                >
                  <Crown className="w-16 h-16 text-primary/40" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── What you get ─────────────────────────────────────────────────── */}
      <section className="py-12 md:py-16 border-b border-border/50">
        <div className="container">
          <div className="mb-8 max-w-2xl">
            <h2
              className="text-2xl md:text-3xl font-bold text-foreground"
              style={displayFont}
            >
              {t("about.offerTitle")}
            </h2>
            <p className="text-sm text-muted-foreground mt-2">{t("about.offerSubtitle")}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-10">
            {offers.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="group">
                <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-4 transition-colors group-hover:bg-primary/15">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground text-lg mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Principles ───────────────────────────────────────────────────── */}
      <section className="py-12 md:py-16 border-b border-border/50 bg-card/20">
        <div className="container">
          <div className="mb-8 max-w-2xl">
            <h2
              className="text-2xl md:text-3xl font-bold text-foreground"
              style={displayFont}
            >
              {t("about.principleTitle")}
            </h2>
            <p className="text-sm text-muted-foreground mt-2">{t("about.principleSubtitle")}</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-x-10 gap-y-0">
            {principles.map((p) => (
              <div
                key={p.n}
                className="flex gap-4 py-6 border-t border-border/50 first:border-t-0 sm:[&:nth-child(2)]:border-t-0"
              >
                <span className="text-sm font-semibold text-primary tabular-nums shrink-0 pt-0.5">
                  {p.n}
                </span>
                <div>
                  <h3 className="font-semibold text-foreground mb-1.5">{p.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── VIP strip ────────────────────────────────────────────────────── */}
      <section className="py-12">
        <div className="container">
          <div
            className="relative overflow-hidden rounded-2xl p-8 md:p-10"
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
            <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Crown className="w-5 h-5 text-primary" />
                  <span className="text-sm font-semibold text-primary uppercase tracking-wider">
                    {t("about.vipLabel")}
                  </span>
                </div>
                <h2
                  className="text-2xl md:text-3xl font-bold text-foreground mb-2"
                  style={displayFont}
                >
                  {t("about.vipTitle")}
                </h2>
                <p className="text-muted-foreground max-w-md mb-4">{t("about.vipDesc")}</p>
                <div className="flex flex-wrap gap-3">
                  {[t("about.vipFeat1"), t("about.vipFeat2"), t("about.vipFeat3")].map((f) => (
                    <span key={f} className="flex items-center gap-1.5 text-xs text-foreground/80">
                      <Zap className="w-3 h-3 text-primary" />
                      {f}
                    </span>
                  ))}
                </div>
              </div>
              <Link href="/vip" className="shrink-0">
                <Button
                  size="lg"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                  style={{ boxShadow: "0 0 30px oklch(0.72 0.18 50 / 0.3)" }}
                >
                  <Crown className="w-4 h-4" />
                  {t("about.ctaVip")}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Closing CTA ──────────────────────────────────────────────────── */}
      <section className="pb-16 pt-4">
        <div className="container text-center">
          <div className="max-w-lg mx-auto">
            <Shield className="w-8 h-8 text-primary/70 mx-auto mb-4" />
            <h2
              className="text-2xl md:text-3xl font-bold text-foreground mb-3"
              style={displayFont}
            >
              {t("about.ctaTitle")}
            </h2>
            <p className="text-muted-foreground mb-8">{t("about.ctaDesc")}</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/gallery">
                <Button size="lg" className="gap-2">
                  {t("about.browseGallery")}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline">
                  {t("about.getInTouch")}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes about-fade-up {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .about-fade-up {
          animation: about-fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .about-fade-up { animation: none; }
        }
      `}</style>
    </>
  );
}
