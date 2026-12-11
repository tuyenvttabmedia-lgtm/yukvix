/**
 * Admin CMS — Appearance Management
 * Manages: logo, mobile logo, favicon, homepage banners, footer text, social links
 * Uploads branding images through the server (private Wasabi bucket).
 */
import { trpc } from "@/lib/trpc";
import { SettingsPage } from "@/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useEffect, useRef, useState } from "react";
import { Image, Link2, Loader2, Palette, Plus, Save, Trash2, Upload } from "lucide-react";
import { cmsDisplayUrl, CMS_MAX_UPLOAD_BYTES, fileToBase64 } from "@/lib/cms-media";
import AdminLayout from "../AdminLayout";

// -- Types ---------------------------------------------------------------------
interface Banner {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  linkUrl: string;
  linkLabel: string;
  sortOrder?: number;
}

interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

// -- Helpers -------------------------------------------------------------------
function parseBanners(raw: string | null | undefined): Banner[] {
  try { return JSON.parse(raw || "[]"); } catch { return []; }
}
function parseSocials(raw: string | null | undefined): SocialLink[] {
  try { return JSON.parse(raw || "[]"); } catch { return []; }
}
function uid() { return Math.random().toString(36).slice(2, 9); }

function extractAdZoneId(html: string): string | null {
  const m = html.match(/data-zoneid=["']?(\d+)/i);
  return m?.[1] ?? null;
}

function AdCodeField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const zoneId = extractAdZoneId(value);
  const filled = value.trim().length > 0;
  return (
    <div className="space-y-1.5 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <Label className="truncate">{label}</Label>
        {filled ? (
          <span className="shrink-0 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-medium">
            {zoneId ? `Zone ${zoneId}` : "Đã gắn"}
          </span>
        ) : (
          <span className="shrink-0 text-[10px] text-muted-foreground">Trống</span>
        )}
      </div>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        spellCheck={false}
        className="font-mono text-[11px] leading-relaxed min-h-[4.5rem] max-h-28 h-28 overflow-y-auto resize-none break-all [field-sizing:fixed] whitespace-pre-wrap"
      />
    </div>
  );
}

// -- Media upload helper -------------------------------------------------------
function MediaUpload({
  label,
  currentUrl,
  folder,
  onUploaded,
  accept = "image/*",
}: {
  label: string;
  currentUrl?: string | null;
  folder: string;
  onUploaded: (url: string, key: string) => void;
  accept?: string;
}) {
  const [uploading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [broken, setBroken] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadAsset = trpc.cms.uploadAsset.useMutation();
  const previewUrl = cmsDisplayUrl(currentUrl);

  const handleFile = async (file: File) => {
    setError(null);
    setBroken(false);
    if (file.size > CMS_MAX_UPLOAD_BYTES) {
      const msg = "File quá lớn (tối đa 2MB)";
      setError(msg);
      toast.error(`${label}: ${msg}`);
      return;
    }
    setLoading(true);
    try {
      const fileBase64 = await fileToBase64(file);
      const { publicUrl, key } = await uploadAsset.mutateAsync({
        filename: file.name,
        contentType: file.type || undefined,
        folder,
        fileBase64,
      });
      if (!publicUrl) throw new Error("Server không trả URL ảnh");
      onUploaded(publicUrl, key);
      toast.success(`Đã tải ${label}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Không upload được";
      setError(msg);
      toast.error(`${label}: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {previewUrl && (
        <div className="relative w-32 h-16 rounded-lg overflow-hidden border border-border bg-secondary">
          <img
            src={previewUrl}
            alt={label}
            className="w-full h-full object-contain p-1"
            onError={() => setBroken(true)}
            onLoad={() => setBroken(false)}
          />
        </div>
      )}
      {(error || broken) && (
        <p className="text-xs text-destructive">
          {error || "Ảnh không hiển thị. Upload lại hoặc kiểm tra cấu hình Wasabi."}
        </p>
      )}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
          {currentUrl ? "Replace" : "Upload"}
        </Button>
        <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
        {previewUrl && <span className="text-xs text-muted-foreground truncate max-w-[200px]">{previewUrl}</span>}
      </div>
    </div>
  );
}

// -- Main Component ------------------------------------------------------------
export default function AdminAppearance() {
  const { data: settings, isLoading, refetch } = trpc.cms.getSettings.useQuery();
  const updateSettings = trpc.cms.updateSettings.useMutation({
    onSuccess: () => { toast.success("Đã lưu cài đặt"); refetch(); },
    onError: () => toast.error("Failed to save settings"),
  });

  // Logo / favicon state
  const [logoUrl, setLogoUrl] = useState("");
  const [logoMobileUrl, setLogoMobileUrl] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [siteName, setSiteName] = useState("");
  const [tagline, setTagline] = useState("");

  // Footer
  const [footerText, setFooterText] = useState("");

  // Album defaults
  const [defaultFreePreview, setDefaultFreePreview] = useState(5);

  // Ads (ExoClick / etc.) — shown to non-VIP only; desktop vs mobile zones separate
  const [adsEnabled, setAdsEnabled] = useState(false);
  const [adsTopDesktop, setAdsTopDesktop] = useState("");
  const [adsTopMobile, setAdsTopMobile] = useState("");
  const [adsBottomDesktop, setAdsBottomDesktop] = useState("");
  const [adsBottomMobile, setAdsBottomMobile] = useState("");
  const [exoVerifyName, setExoVerifyName] = useState("");
  const [exoVerifyContent, setExoVerifyContent] = useState("");

  // Banners
  const [banners, setBanners] = useState<Banner[]>([]);

  // Social links
  const [socials, setSocials] = useState<SocialLink[]>([]);

  useEffect(() => {
    if (!settings) return;
    setLogoUrl(settings["logo_url"] || "");
    setLogoMobileUrl(settings["logo_mobile_url"] || "");
    setFaviconUrl(settings["favicon_url"] || "");
    setSiteName(settings["site_name"] || "Yukvix");
    setTagline(settings["site_tagline"] || "");
    setFooterText(settings["footer_text"] || "");
    setBanners(parseBanners(settings["homepage_banners"]));
    setSocials(parseSocials(settings["social_links"]));
    setDefaultFreePreview(Number(settings["default_free_preview_count"]) || 5);
    setAdsEnabled(settings["ads_enabled"] === "true");
    setAdsTopDesktop(
      settings["ads_album_top_desktop_html"] || settings["ads_album_top_html"] || ""
    );
    setAdsTopMobile(settings["ads_album_top_mobile_html"] || "");
    setAdsBottomDesktop(settings["ads_album_bottom_desktop_html"] || "");
    setAdsBottomMobile(
      settings["ads_album_bottom_mobile_html"] || settings["ads_album_bottom_html"] || ""
    );
    setExoVerifyName(settings["exoclick_verification_name"] || "");
    setExoVerifyContent(settings["exoclick_verification_content"] || "");
  }, [settings]);

  const handleSave = () => {
    updateSettings.mutate({
      settings: {
        logo_url: logoUrl,
        logo_mobile_url: logoMobileUrl,
        favicon_url: faviconUrl,
        site_name: siteName,
        site_tagline: tagline,
        footer_text: footerText,
        homepage_banners: JSON.stringify(banners),
        social_links: JSON.stringify(socials),
        default_free_preview_count: String(defaultFreePreview),
        ads_enabled: adsEnabled ? "true" : "false",
        ads_album_top_desktop_html: adsTopDesktop,
        ads_album_top_mobile_html: adsTopMobile,
        ads_album_bottom_desktop_html: adsBottomDesktop,
        ads_album_bottom_mobile_html: adsBottomMobile,
        // Legacy keys kept in sync for older clients
        ads_album_top_html: adsTopDesktop,
        ads_album_bottom_html: adsBottomMobile,
        exoclick_verification_name: exoVerifyName.trim() || null,
        exoclick_verification_content: exoVerifyContent.trim() || null,
      },
    });
  };

  // Banner helpers
  const addBanner = () =>
    setBanners((b) => [...b, { id: uid(), imageUrl: "", title: "", subtitle: "", linkUrl: "", linkLabel: "", sortOrder: b.length }]);
  const removeBanner = (id: string) => setBanners((b) => b.filter((x) => x.id !== id));
  const updateBanner = (id: string, field: keyof Banner, value: string | number) =>
    setBanners((b) => b.map((x) => (x.id === id ? { ...x, [field]: value } : x)));

  // Social helpers
  const addSocial = () => setSocials((s) => [...s, { id: uid(), platform: "", url: "" }]);
  const removeSocial = (id: string) => setSocials((s) => s.filter((x) => x.id !== id));
  const updateSocial = (id: string, field: keyof SocialLink, value: string) =>
    setSocials((s) => s.map((x) => (x.id === id ? { ...x, [field]: value } : x)));

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <SettingsPage
        header={{ icon: Palette, title: "Giao diện", subtitle: "Logo, favicon, banners, footer và social links" }}
        onSave={handleSave}
        isSaving={updateSettings.isPending}
        sections={[{ id: "main", title: "Giao diện trang", content: (
      <div className="space-y-6">
        <section className="bg-card border border-border rounded-xl p-5 mb-5">
          <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Image className="w-4 h-4 text-primary" /> Branding
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label htmlFor="site-name">Site Name</Label>
              <Input id="site-name" value={siteName} onChange={(e) => setSiteName(e.target.value)} placeholder="Yukvix" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tagline">Tagline</Label>
              <Input id="tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Premium Cosplay Gallery" />
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <MediaUpload label="Logo (Desktop)" currentUrl={logoUrl} folder="cms/logos" onUploaded={(url) => setLogoUrl(url)} />
            <MediaUpload label="Logo (Mobile)" currentUrl={logoMobileUrl} folder="cms/logos" onUploaded={(url) => setLogoMobileUrl(url)} />
            <MediaUpload label="Favicon" currentUrl={faviconUrl} folder="cms/favicon" onUploaded={(url) => setFaviconUrl(url)} accept="image/x-icon,image/png,image/svg+xml" />
          </div>
        </section>

        {/* -- Homepage Banners ------------------------------------------------ */}
        <section className="bg-card border border-border rounded-xl p-5 mb-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Image className="w-4 h-4 text-primary" /> Homepage Banners
            </h2>
            <Button type="button" variant="outline" size="sm" onClick={addBanner}>
              <Plus className="w-4 h-4 mr-1" /> Add Banner
            </Button>
          </div>
          {banners.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">Chưa có ảnh bìas yet. Add one above.</p>
          )}
          <div className="space-y-4">
            {banners.map((banner, idx) => (
              <div key={banner.id} className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Banner {idx + 1}</span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeBanner(banner.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
                <MediaUpload
                  label="Banner Image"
                  currentUrl={banner.imageUrl}
                  folder="cms/banners"
                  onUploaded={(url) => updateBanner(banner.id, "imageUrl", url)}
                />
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Tiêu đề</Label>
                    <Input value={banner.title} onChange={(e) => updateBanner(banner.id, "title", e.target.value)} placeholder="Banner title" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Subtitle</Label>
                    <Input value={banner.subtitle} onChange={(e) => updateBanner(banner.id, "subtitle", e.target.value)} placeholder="Subtitle text" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Link URL</Label>
                    <Input value={banner.linkUrl} onChange={(e) => updateBanner(banner.id, "linkUrl", e.target.value)} placeholder="/gallery" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Link Label</Label>
                    <Input value={banner.linkLabel} onChange={(e) => updateBanner(banner.id, "linkLabel", e.target.value)} placeholder="Explore" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Display Order</Label>
                    <Input
                      type="number"
                      min={0}
                      value={banner.sortOrder ?? idx}
                      onChange={(e) => updateBanner(banner.id, "sortOrder", parseInt(e.target.value) || 0)}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* -- Album Defaults ------------------------------------------------- */}
        <section className="bg-card border border-border rounded-xl p-5 mb-5">
          <h2 className="text-sm font-semibold text-foreground mb-1">Album Defaults</h2>
          <p className="text-xs text-muted-foreground mb-4">Default values when creating a new VIP album</p>
          <div className="space-y-2 max-w-xs">
            <Label htmlFor="default-free-preview">Default Free Preview (legacy)</Label>
            <input
              id="default-free-preview"
              type="number"
              min={0}
              max={50}
              value={defaultFreePreview}
              onChange={(e) => setDefaultFreePreview(Math.max(0, Math.min(50, Number(e.target.value))))}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            <p className="text-xs text-muted-foreground">Legacy field — albums are now fully viewable; VIP = no ads + 4K.</p>
          </div>
        </section>

        {/* -- Ads ------------------------------------------------------------ */}
        <section className="bg-card border border-border rounded-xl p-5 mb-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Quảng cáo (non-VIP)</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Dán zone tag ExoClick / mạng adult khác. VIP không thấy ads. Bật CSP đã cho phép domain ExoClick.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAdsEnabled((v) => !v)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                adsEnabled ? "bg-primary" : "bg-secondary border border-border"
              }`}
              aria-label="Toggle ads"
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  adsEnabled ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
          <div className="space-y-3">
            <div className="rounded-lg border border-border/60 bg-secondary/20 p-3 space-y-3">
              <div>
                <Label className="text-foreground">Xác minh site ExoClick</Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Meta gắn vào {"<head>"} (không phải zone tag ads). Dán name + content từ email xác minh ExoClick.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="exo-verify-name">Meta name</Label>
                <Input
                  id="exo-verify-name"
                  value={exoVerifyName}
                  onChange={(e) => setExoVerifyName(e.target.value)}
                  placeholder="6a97888e-site-verification"
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="exo-verify-content">Meta content</Label>
                <Input
                  id="exo-verify-content"
                  value={exoVerifyContent}
                  onChange={(e) => setExoVerifyContent(e.target.value)}
                  placeholder="43a57c2a66813e0aa9e0373169179d37"
                  className="font-mono text-xs"
                />
              </div>
              {exoVerifyName.trim() && exoVerifyContent.trim() && (
                <code className="text-xs text-primary break-all block">
                  {`<meta name="${exoVerifyName.trim()}" content="${exoVerifyContent.trim()}" />`}
                </code>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Tách zone Desktop (≥768px, ví dụ 728×90 / 900×250) và Mobile (&lt;768px, ví dụ 300×250).
              Chỉ zone đúng thiết bị được inject — mobile 300×250 sẽ không hiện trên desktop.
            </p>
            <div className="grid gap-3 md:grid-cols-2 min-w-0">
              <AdCodeField
                label="Trên lưới — Desktop (728×90)"
                value={adsTopDesktop}
                onChange={setAdsTopDesktop}
                placeholder="<!-- Banner desktop zone tag -->"
              />
              <AdCodeField
                label="Trên lưới — Mobile (300×250)"
                value={adsTopMobile}
                onChange={setAdsTopMobile}
                placeholder="<!-- Mobile banner zone tag -->"
              />
              <AdCodeField
                label="Dưới lưới — Desktop (728×90)"
                value={adsBottomDesktop}
                onChange={setAdsBottomDesktop}
                placeholder="<!-- Banner desktop zone tag -->"
              />
              <AdCodeField
                label="Dưới lưới — Mobile (300×250)"
                value={adsBottomMobile}
                onChange={setAdsBottomMobile}
                placeholder="<!-- Mobile banner zone tag -->"
              />
            </div>
          </div>
        </section>

        {/* -- Footer --------------------------------------------------------- */}
        <section className="bg-card border border-border rounded-xl p-5 mb-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Footer</h2>
          <div className="space-y-2">
            <Label htmlFor="footer-text">Footer Text / Copyright</Label>
            <Textarea
              id="footer-text"
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              placeholder="© 2026 Yukvix. All rights reserved."
              rows={2}
            />
          </div>
        </section>

        {/* -- Social Links ---------------------------------------------------- */}
        <section className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Link2 className="w-4 h-4 text-primary" /> Social Links
            </h2>
            <Button type="button" variant="outline" size="sm" onClick={addSocial}>
              <Plus className="w-4 h-4 mr-1" /> Add Link
            </Button>
          </div>
          {socials.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No social links yet.</p>
          )}
          <div className="space-y-2">
            {socials.map((s) => (
              <div key={s.id} className="flex items-center gap-2">
                <Input
                  value={s.platform}
                  onChange={(e) => updateSocial(s.id, "platform", e.target.value)}
                  placeholder="Platform (e.g. Twitter)"
                  className="w-36"
                />
                <Input
                  value={s.url}
                  onChange={(e) => updateSocial(s.id, "url", e.target.value)}
                  placeholder="https://..."
                  className="flex-1"
                />
                <Button type="button" variant="ghost" size="sm" onClick={() => removeSocial(s.id)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </section>
      </div>
        )}]}
      />
    </AdminLayout>
  );
}
