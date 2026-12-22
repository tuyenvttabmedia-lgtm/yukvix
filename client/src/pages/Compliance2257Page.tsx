/**
 * 18 U.S.C. § 2257 / 2257A Record-Keeping Requirements Compliance Statement.
 * Required by adult ad networks (e.g. ExoClick publishing guidelines).
 * Yukvix is an aggregator of third-party / publicly available images.
 */
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import SeoHead from "@/components/SeoHead";

const UPDATED = "December 22, 2026";

export default function Compliance2257Page() {
  const { t } = useTranslation();
  const displayFont = { fontFamily: "'Playfair Display', serif" } as const;
  const h2 = "text-xl font-semibold text-foreground mb-3";

  return (
    <>
      <SeoHead
        title="18 U.S.C. 2257 Compliance Statement — Yukvix"
        description="18 U.S.C. § 2257 and 2257A compliance statement for Yukvix, an aggregator of third-party images. Yukvix does not produce content and has zero tolerance for underage content."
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
          <h1 className="text-3xl md:text-4xl font-bold text-foreground" style={displayFont}>
            18 U.S.C. 2257 Compliance Statement
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Record-Keeping Requirements Compliance Statement · Last updated: {UPDATED}
          </p>
        </div>
      </section>

      <section className="container py-10 md:py-12">
        <div className="max-w-3xl space-y-8 text-sm md:text-base leading-relaxed text-muted-foreground">
          <div>
            <h2 className={h2} style={displayFont}>1. Statement</h2>
            <p>
              This statement is made in accordance with 18 U.S.C. § 2257, 18 U.S.C. § 2257A, and
              28 C.F.R. Part 75. Yukvix (&quot;the Website&quot;, &quot;we&quot;, &quot;us&quot;) is an
              online gallery that curates cosplay, costume and fashion photography. Yukvix is
              committed to publishing only content depicting persons who are at least eighteen (18)
              years of age, and has a zero-tolerance policy toward any content that depicts, or appears
              to depict, a minor.
            </p>
          </div>

          <div>
            <h2 className={h2} style={displayFont}>2. Nature of the content and sources</h2>
            <p>
              Yukvix does not photograph, film, or otherwise create any of the images displayed on
              the Website. Images are collected from publicly available sources on the internet and
              from third-party photographers, cosplayers, and content providers, and are organised
              and presented as albums for browsing. Yukvix is not the primary producer (as defined
              in 18 U.S.C. § 2257 and 28 C.F.R. § 75.1) of any content on the Website, and has no
              direct contact with, and no control over, the persons depicted.
            </p>
            <p className="mt-3">
              The Website is intended for cosplay and costume photography and does not knowingly
              publish visual depictions of actual sexually explicit conduct as defined in
              18 U.S.C. § 2256(2)(A). Where such material is not present, the record-keeping
              requirements of 18 U.S.C. § 2257 and § 2257A do not apply to it. If any content is
              found to fall within that definition, it will be removed unless the required records
              are available.
            </p>
          </div>

          <div>
            <h2 className={h2} style={displayFont}>3. Age and identity records</h2>
            <p>
              Because content is collected from third-party and public sources, Yukvix does not
              itself hold age or identity records for the persons depicted, and cannot independently
              verify them. Any records required by law are, where they exist, held by the original
              producers of the content. For inquiries about the origin of a specific album, or to
              request information about the original producer, please use the{" "}
              <Link href="/contact" className="text-primary hover:underline">Contact page</Link> and
              include the full album URL.
            </p>
          </div>

          <div>
            <h2 className={h2} style={displayFont}>4. Zero tolerance for underage content</h2>
            <p>
              Yukvix prohibits any content depicting or appearing to depict a person under 18 years
              of age. If you believe that any image on the Website shows a minor, or that a person
              depicted did not consent to publication, please notify us immediately through the{" "}
              <Link href="/contact" className="text-primary hover:underline">Contact page</Link> or
              the{" "}
              <Link href="/dmca" className="text-primary hover:underline">DMCA / takedown form</Link>.
              We will review and disable access to the reported content promptly, and will report
              suspected child sexual abuse material to the National Center for Missing &amp; Exploited
              Children (NCMEC) and/or the competent authorities as required by law.
            </p>
          </div>

          <div>
            <h2 className={h2} style={displayFont}>5. Copyright and ownership</h2>
            <p>
              All images remain the property of their respective copyright holders. Yukvix does not
              claim ownership of any third-party content, and the inclusion of an image does not imply
              endorsement by, or affiliation with, the persons depicted. Rights holders who wish to
              have content removed or credited may submit a request through the{" "}
              <Link href="/dmca" className="text-primary hover:underline">DMCA page</Link>; valid
              requests are processed promptly.
            </p>
          </div>

          <div>
            <h2 className={h2} style={displayFont}>6. Removal requests from persons depicted</h2>
            <p>
              Any person who appears in content on the Website may request its removal at any time,
              without needing to give a reason, by contacting us through the{" "}
              <Link href="/contact" className="text-primary hover:underline">Contact page</Link>. We
              may ask for reasonable proof of identity to protect the person concerned.
            </p>
          </div>

          <div>
            <h2 className={h2} style={displayFont}>7. Adults-only notice and user responsibility</h2>
            <p>
              The Website may contain material intended for adults only (such as swimwear, lingerie
              or suggestive costumes). By accessing the Website you confirm that you are at least 18
              years of age (or the age of majority in your jurisdiction) and that viewing such
              material is lawful where you live. Parents and guardians can restrict access to adult
              material with third-party filtering software. You must not use, copy, redistribute or
              republish content from the Website in violation of applicable law or the rights of the
              copyright holders.
            </p>
          </div>

          <div>
            <h2 className={h2} style={displayFont}>8. Disclaimer</h2>
            <p>
              Content is provided &quot;as is&quot;. To the maximum extent permitted by law, Yukvix
              disclaims liability for the accuracy, legality, or origin of third-party content, while
              remaining committed to acting promptly on every valid report made under this statement.
              This statement may be updated from time to time; the date above shows the latest
              revision.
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
