/**
 * 18 U.S.C. § 2257 / 2257A Record-Keeping Requirements Compliance Statement.
 * Required by adult ad networks (e.g. ExoClick publishing guidelines).
 */
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import SeoHead from "@/components/SeoHead";

export default function Compliance2257Page() {
  const { t } = useTranslation();
  const displayFont = { fontFamily: "'Playfair Display', serif" } as const;

  return (
    <>
      <SeoHead
        title="18 U.S.C. 2257 Compliance Statement — Yukvix"
        description="18 U.S.C. § 2257 and 2257A record-keeping compliance statement for Yukvix. All models depicted are 18 years of age or older."
        canonical="/2257"
      />

      <section className="border-b border-border/50">
        <div className="container py-10 md:py-12">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-4">
            <Link href="/" className="hover:text-foreground transition-colors">
              {t("common.home", "Trang chủ")}
            </Link>
            <span className="text-border">/</span>
            <span className="text-foreground">18 U.S.C. 2257</span>
          </nav>
          <h1
            className="text-3xl md:text-4xl font-bold text-foreground"
            style={displayFont}
          >
            18 U.S.C. 2257 Compliance Statement
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Record-Keeping Requirements Compliance Statement
          </p>
        </div>
      </section>

      <section className="container py-10 md:py-12">
        <div className="max-w-3xl space-y-8 text-sm md:text-base leading-relaxed text-muted-foreground">
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-3" style={displayFont}>
              Statement
            </h2>
            <p>
              In accordance with 18 U.S.C. § 2257, 18 U.S.C. § 2257A, and 28 C.F.R. Part 75,
              Yukvix (&quot;the Website&quot;, &quot;we&quot;, &quot;us&quot;) states that all models,
              performers, and other persons appearing in any visual depiction on this Website were
              at least eighteen (18) years of age at the time the depiction was created.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-3" style={displayFont}>
              Content producers
            </h2>
            <p>
              Yukvix is an online gallery of cosplay and fashion photography. Yukvix is not a primary
              producer (as defined in 18 U.S.C. § 2257 and 28 C.F.R. § 75.1) of any visual content
              displayed on this Website. Content is supplied by or licensed from third-party
              photographers, cosplayers, and content providers, who are responsible for creating and
              maintaining the age and identity records required by law for their own productions.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-3" style={displayFont}>
              Custodian of records
            </h2>
            <p>
              Records required under 18 U.S.C. § 2257 and 2257A for content on this Website are kept
              by the respective primary producers of that content. For inquiries about record-keeping,
              or to request information about the custodian of records for a specific album, please
              contact us through the{" "}
              <Link href="/contact" className="text-primary hover:underline">
                Contact page
              </Link>{" "}
              and reference the album URL.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-3" style={displayFont}>
              Zero tolerance for underage content
            </h2>
            <p>
              Yukvix has a zero-tolerance policy against any content that depicts or appears to depict
              a person under the age of 18. If you believe any content on this Website violates this
              policy, please notify us immediately via the{" "}
              <Link href="/contact" className="text-primary hover:underline">
                Contact page
              </Link>{" "}
              or the{" "}
              <Link href="/dmca" className="text-primary hover:underline">
                DMCA / takedown form
              </Link>
              . Reported content will be reviewed and removed promptly, and reported to the
              appropriate authorities where required by law.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-3" style={displayFont}>
              Adult content notice
            </h2>
            <p>
              This Website may contain material intended for adults only. By accessing the Website you
              confirm that you are at least 18 years of age (or the age of majority in your
              jurisdiction) and that viewing such material is legal where you live.
            </p>
          </div>

          <div className="pt-6 border-t border-border/50 flex flex-wrap gap-4 text-sm">
            <Link href="/privacy" className="hover:text-primary transition-colors">
              {t("footer.privacyPolicy", "Privacy Policy")}
            </Link>
            <Link href="/terms" className="hover:text-primary transition-colors">
              {t("footer.termsOfService", "Terms of Service")}
            </Link>
            <Link href="/dmca" className="hover:text-primary transition-colors">
              {t("footer.dmca", "DMCA")}
            </Link>
            <Link href="/contact" className="hover:text-primary transition-colors">
              {t("footer.contact", "Contact")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
