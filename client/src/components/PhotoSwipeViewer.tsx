/**
 * PhotoSwipeViewer — Premium image viewer with 3-tier loading strategy:
 *
 * Tier 1: thumb (400px)   → album grid (fast first paint)
 * Tier 2: medium (≤1200)  → lightbox for everyone
 * Tier 3: original (4K)   → VIP only, current slide after medium paints
 *
 * Free viewers never upgrade to 4K. Legacy medium files at 1920px are downscaled
 * client-side to FREE_VIEW_MAX_EDGE so quality stays consistent across albums.
 */
import PhotoSwipeLightbox from "photoswipe/lightbox";
import "photoswipe/style.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FREE_VIEW_MAX_EDGE } from "@shared/image-quality";

export interface PhotoSwipeItem {
  id: number;
  thumbUrl?: string;
  mediumUrl?: string;
  webpUrl?: string;
  originalUrl?: string;
  displayUrl?: string;
  width?: number;
  height?: number;
  altText?: string;
  freeQuality?: boolean;
  maxDisplayEdge?: number | null;
}

export type SignedPhotoUrls = {
  displayUrl?: string | null;
  originalUrl?: string | null;
  width?: number | null;
  height?: number | null;
  freeQuality?: boolean;
  maxDisplayEdge?: number | null;
};

interface PhotoSwipeViewerProps {
  items: PhotoSwipeItem[];
  initialIndex: number;
  isVip: boolean;
  albumTitle?: string;
  onClose: () => void;
  onDownload?: (index: number) => void;
  resolveUrls?: (photoId: number) => Promise<SignedPhotoUrls | null>;
  onIndexChange?: (index: number) => void;
}

// ---------------------------------------------------------------------------
// Loading overlay — rendered via portal above PhotoSwipe (z-index 100001)
// ---------------------------------------------------------------------------
function OriginalLoadingOverlay({ visible, isVip }: { visible: boolean; isVip?: boolean }) {
  if (!visible) return null;
  return createPortal(
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100001,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        animation: "pswp-overlay-fade-in 0.2s ease",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
          background: "rgba(10,10,10,0.75)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderRadius: "16px",
          padding: "20px 28px",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
        }}
      >
        {/* Spinner ring */}
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            border: "3px solid rgba(255,165,0,0.2)",
            borderTopColor: "rgba(255,165,0,0.9)",
            animation: "pswp-spin 0.7s linear infinite",
          }}
        />
        <span
          style={{
            fontSize: "13px",
            fontFamily: "'Inter', sans-serif",
            color: "rgba(255,255,255,0.75)",
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
          }}
        >
          Đang tải ảnh chất lượng cao…
        </span>
        {isVip ? (
          <span
            style={{
              fontSize: "11px",
              fontFamily: "'Inter', sans-serif",
              color: "rgba(255,165,0,0.85)",
              background: "rgba(255,165,0,0.1)",
              border: "1px solid rgba(255,165,0,0.25)",
              borderRadius: "20px",
              padding: "2px 10px",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            VIP · Original 4K
          </span>
        ) : null}
      </div>
    </div>,
    document.body
  );
}

type PswpSlide = {
  width?: number;
  height?: number;
  data?: { src?: string; width?: number; height?: number };
  content?: { element?: HTMLElement; width?: number; height?: number; slide?: PswpSlide };
  updateContentSize?: (force?: boolean) => void;
};

function photoImg(content?: { element?: HTMLElement } | null): HTMLImageElement | null {
  const el = content?.element;
  if (el instanceof HTMLImageElement) return el;
  const nested = el?.querySelector?.("img.pswp__img:not(.pswp__img--placeholder), img");
  return nested instanceof HTMLImageElement ? nested : null;
}

function slideFromEvent(e: {
  slide?: PswpSlide;
  content?: { element?: HTMLElement; slide?: PswpSlide };
}): PswpSlide | null {
  return e.slide || e.content?.slide || null;
}

function applyNaturalPhotoSize(slide?: PswpSlide | null, maxEdge?: number | null) {
  // Never call pswp.updateSize() here — resizing slides after open blanks later
  // items (PhotoSwipe drops the <img> when width/height jump from medium → 4K).
  if (slide?.width && slide.width > 200) return;
  const img = photoImg(slide?.content);
  if (!img || img.naturalWidth < 2 || img.naturalHeight < 2) return;
  let nw = img.naturalWidth;
  let nh = img.naturalHeight;
  const cap = maxEdge && maxEdge > 0 ? maxEdge : null;
  if (cap) {
    const long = Math.max(nw, nh);
    if (long > cap) {
      const scale = cap / long;
      nw = Math.round(nw * scale);
      nh = Math.round(nh * scale);
    }
  }
  const content = slide?.content;
  if (content) {
    content.width = nw;
    content.height = nh;
  }
  if (slide) {
    slide.width = nw;
    slide.height = nh;
    if (slide.data) {
      slide.data.width = nw;
      slide.data.height = nh;
    }
    slide.updateContentSize?.(true);
  }
}

/** Survives lightbox remounts so next/prev of already-viewed photos reuse the 4K URL. */
const hqReadyIds = new Set<number>();
const hqUrlById = new Map<number, string>();
const prefetchedSrc = new Set<string>();
/** Free-tier downscaled object URLs (legacy 1920 medium → 1200). */
const freeCappedUrlBySrc = new Map<string, string>();

function prefetchSrc(url?: string | null) {
  if (!url || prefetchedSrc.has(url)) return;
  prefetchedSrc.add(url);
  const img = new Image();
  img.decoding = "async";
  img.crossOrigin = "anonymous";
  img.src = url;
}

/**
 * Downscale a display image to the free lightbox cap when legacy mediums are still 1920px.
 * Returns the original URL when already within cap or canvas is unavailable.
 */
function capFreeDisplayUrl(url: string, maxEdge: number = FREE_VIEW_MAX_EDGE): Promise<string> {
  const cached = freeCappedUrlBySrc.get(url);
  if (cached) return Promise.resolve(cached);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const long = Math.max(img.naturalWidth, img.naturalHeight);
      if (long <= maxEdge) {
        freeCappedUrlBySrc.set(url, url);
        resolve(url);
        return;
      }
      try {
        const scale = maxEdge / long;
        const w = Math.round(img.naturalWidth * scale);
        const h = Math.round(img.naturalHeight * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(url);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(url);
              return;
            }
            const objectUrl = URL.createObjectURL(blob);
            freeCappedUrlBySrc.set(url, objectUrl);
            resolve(objectUrl);
          },
          "image/webp",
          0.85
        );
      } catch {
        resolve(url);
      }
    };
    img.onerror = () => resolve(url);
    img.src = url;
  });
}

export default function PhotoSwipeViewer({
  items,
  initialIndex,
  isVip,
  albumTitle,
  onClose,
  resolveUrls,
  onIndexChange,
}: PhotoSwipeViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const originalLoadedRef = useRef<Set<number>>(new Set(hqReadyIds));
  const originalLoadingRef = useRef<Set<number>>(new Set());
  const urlCacheRef = useRef<Map<number, SignedPhotoUrls>>(new Map());
  const onIndexChangeRef = useRef(onIndexChange);
  onIndexChangeRef.current = onIndexChange;
  const [loadingOriginal, setLoadingOriginal] = useState(false);

  const getDataSource = useCallback(() => {
    return items.map((item) => {
      const cached = urlCacheRef.current.get(item.id);
      const hqSrc = isVip ? hqUrlById.get(item.id) : undefined;
      const viewedOriginal =
        isVip &&
        (hqSrc ||
          (originalLoadedRef.current.has(item.id)
            ? cached?.originalUrl || item.originalUrl
            : undefined));
      const src =
        viewedOriginal ||
        cached?.displayUrl ||
        item.displayUrl ||
        item.mediumUrl ||
        item.thumbUrl ||
        "";
      const w = Number(cached?.width || item.width) || 0;
      const h = Number(cached?.height || item.height) || 0;
      if (item.displayUrl || item.originalUrl) {
        urlCacheRef.current.set(item.id, {
          displayUrl: item.displayUrl,
          originalUrl: isVip ? item.originalUrl : null,
          width: item.width,
          height: item.height,
          freeQuality: !isVip,
          maxDisplayEdge: isVip ? null : FREE_VIEW_MAX_EDGE,
        });
      }
      return {
        src,
        msrc: item.thumbUrl || undefined,
        // Free: default slide size to free cap so zoom math is not based on 4K DB dims.
        width: w > 1 && h > 1 ? w : isVip ? 1600 : FREE_VIEW_MAX_EDGE,
        height: w > 1 && h > 1 ? h : isVip ? 1600 : FREE_VIEW_MAX_EDGE,
        alt: item.altText || albumTitle || "",
        // Never seed 4K from webpUrl for free viewers.
        _originalSrc: isVip
          ? hqUrlById.get(item.id) || cached?.originalUrl || item.originalUrl || ""
          : "",
        _id: item.id,
      };
    });
  }, [items, albumTitle, isVip]);

  useEffect(() => {
    const dataSource = getDataSource();
    const freeMaxEdge = FREE_VIEW_MAX_EDGE;

    const lightbox = new PhotoSwipeLightbox({
      dataSource,
      pswpModule: () => import("photoswipe"),
      index: initialIndex,
      // Zoom numbers are relative to original pixels (1 = 1:1). After 4K, a literal
      // 2/4 jumps from "fit" to a tiny crop. Scale from the fitted view instead.
      initialZoomLevel: "fit",
      secondaryZoomLevel: (zoom) => zoom.fit * (isVip ? 2.25 : 1.75),
      // Free stays near the 1200px tier; VIP can push into 4K detail.
      maxZoomLevel: (zoom) => Math.max(1, zoom.fit * (isVip ? 6 : 2.5)),
      wheelToZoom: true,
      pinchToClose: true,
      closeOnVerticalDrag: true,
      bgOpacity: 0.95,
      padding: { top: 20, bottom: 40, left: 0, right: 0 },
      // Keep next/prev slides mounted so already-viewed photos do not refetch.
      preload: [1, 2],
      zoomAnimationDuration: 280,
    });

    let hqTimer: ReturnType<typeof setTimeout> | null = null;
    let hqImg: HTMLImageElement | null = null;

    const persistSlideSrc = (index: number, src: string, urls?: SignedPhotoUrls | null) => {
      const slideData = dataSource[index] as {
        src?: string;
        _originalSrc?: string;
      } | undefined;
      if (!slideData || !src) return;
      slideData.src = src;
      if (urls?.originalUrl) slideData._originalSrc = urls.originalUrl;
    };

    const applySrcToSlide = (index: number, src: string) => {
      const pswp = lightbox.pswp;
      if (!pswp || pswp.currIndex !== index || !src) return;
      const imgEl = pswp.currSlide?.container?.querySelector(
        ".pswp__img:not(.pswp__img--placeholder)"
      ) as HTMLImageElement | null;
      if (imgEl && imgEl.src !== src) imgEl.src = src;
      if (pswp.currSlide?.data) pswp.currSlide.data.src = src;
    };

    const applyDisplayToIndex = async (index: number, urls: SignedPhotoUrls) => {
      const itemId = items[index]?.id;
      const hqSrc = isVip && itemId ? hqUrlById.get(itemId) : undefined;
      let src =
        (isVip &&
          itemId &&
          originalLoadedRef.current.has(itemId) &&
          (hqSrc || urls.originalUrl)) ||
        urls.displayUrl;
      if (!src) return;
      if (!isVip && urls.displayUrl && src === urls.displayUrl) {
        src = await capFreeDisplayUrl(urls.displayUrl, urls.maxDisplayEdge || freeMaxEdge);
      }
      persistSlideSrc(index, src, isVip ? urls : { ...urls, originalUrl: null });
      applySrcToSlide(index, src);
    };

    const cancelHqLoad = () => {
      if (hqTimer) {
        clearTimeout(hqTimer);
        hqTimer = null;
      }
      if (hqImg) {
        hqImg.onload = null;
        hqImg.onerror = null;
        hqImg.src = "";
        hqImg = null;
      }
      originalLoadingRef.current.clear();
    };

    const upgradeToOriginal = (
      slideIndex: number,
      originalUrl: string,
      item: PhotoSwipeItem
    ) => {
      if (originalLoadedRef.current.has(item.id) || originalLoadingRef.current.has(item.id)) return;
      originalLoadingRef.current.add(item.id);
      const img = new Image();
      hqImg = img;
      img.onload = () => {
        if (hqImg !== img) return;
        originalLoadedRef.current.add(item.id);
        hqReadyIds.add(item.id);
        hqUrlById.set(item.id, originalUrl);
        originalLoadingRef.current.delete(item.id);
        setLoadingOriginal(false);
        persistSlideSrc(slideIndex, originalUrl, { originalUrl, displayUrl: originalUrl });
        applySrcToSlide(slideIndex, originalUrl);
      };
      img.onerror = () => {
        if (hqImg !== img) return;
        originalLoadingRef.current.delete(item.id);
        setLoadingOriginal(false);
      };
      img.src = originalUrl;
    };

    const kickHq = (index: number, urls?: SignedPhotoUrls | null) => {
      if (!isVip) return;
      const item = items[index];
      if (!item) return;
      if (lightbox.pswp && lightbox.pswp.currIndex !== index) return;
      if (originalLoadedRef.current.has(item.id)) return;
      const hq = urls?.originalUrl || urlCacheRef.current.get(item.id)?.originalUrl || item.originalUrl;
      if (hq) upgradeToOriginal(index, hq, item);
    };

    const scheduleHq = (index: number, urls?: SignedPhotoUrls | null) => {
      cancelHqLoad();
      hqTimer = setTimeout(() => {
        hqTimer = null;
        kickHq(index, urls);
      }, 400);
    };

    const readUrls = async (index: number): Promise<SignedPhotoUrls | null> => {
      const item = items[index];
      if (!item) return null;
      const cached = urlCacheRef.current.get(item.id);
      if (cached?.displayUrl) return cached;
      if (item.displayUrl) {
        const seeded = {
          displayUrl: item.displayUrl,
          originalUrl: isVip ? item.originalUrl : null,
          width: item.width,
          height: item.height,
          freeQuality: !isVip,
          maxDisplayEdge: isVip ? null : FREE_VIEW_MAX_EDGE,
        };
        urlCacheRef.current.set(item.id, seeded);
        return seeded;
      }
      if (!resolveUrls) return null;
      const urls = await resolveUrls(item.id);
      if (!urls?.displayUrl) return null;
      const normalized = isVip
        ? urls
        : { ...urls, originalUrl: null, freeQuality: true, maxDisplayEdge: urls.maxDisplayEdge ?? FREE_VIEW_MAX_EDGE };
      urlCacheRef.current.set(item.id, normalized);
      return normalized;
    };

    const ensureIndex = async (index: number, opts?: { hq?: boolean }) => {
      const urls = await readUrls(index);
      if (!urls?.displayUrl) return null;
      await applyDisplayToIndex(index, urls);
      if (opts?.hq && isVip) {
        if (!lightbox.pswp || lightbox.pswp.currIndex === index) {
          scheduleHq(index, urls);
        }
      } else {
        prefetchSrc(urls.displayUrl);
      }
      return urls;
    };

    lightbox.on("zoomPanUpdate", () => {
      const pswp = lightbox.pswp;
      if (!pswp) return;
      const item = items[pswp.currIndex];
      if (!item) return;
      const zoom = pswp.currSlide?.currZoomLevel ?? 1;
      if (zoom > 1.5 && originalLoadingRef.current.has(item.id) && !originalLoadedRef.current.has(item.id)) {
        setLoadingOriginal(true);
      }
    });

    const syncSlideSize = (slide?: PswpSlide | null) => {
      applyNaturalPhotoSize(slide, isVip ? null : freeMaxEdge);
    };

    lightbox.on("contentLoad", (e) => {
      const img = photoImg(e.content);
      const slide = slideFromEvent(e) || lightbox.pswp?.currSlide;
      if (!img) return;
      const run = () => syncSlideSize(slide);
      if (img.complete && img.naturalWidth > 1) run();
      else img.addEventListener("load", run, { once: true });
    });
    lightbox.on("loadComplete", (e) => {
      syncSlideSize(slideFromEvent(e) || lightbox.pswp?.currSlide);
    });
    lightbox.on("change", () => {
      cancelHqLoad();
      setLoadingOriginal(false);
      syncSlideSize(lightbox.pswp?.currSlide);
      const i = lightbox.pswp?.currIndex ?? 0;
      onIndexChangeRef.current?.(i);
      void ensureIndex(i, { hq: true });
      void ensureIndex(i + 1);
      void ensureIndex(i + 2);
      void ensureIndex(i - 1);
    });
    lightbox.on("openingAnimationEnd", () => {
      syncSlideSize(lightbox.pswp?.currSlide);
      const i = lightbox.pswp?.currIndex ?? initialIndex;
      onIndexChangeRef.current?.(i);
      void ensureIndex(i, { hq: true });
      void ensureIndex(i + 1);
      void ensureIndex(i + 2);
      void ensureIndex(i - 1);
    });

    lightbox.on("close", () => {
      setLoadingOriginal(false);
      onClose();
    });

    lightbox.init();
    lightbox.loadAndOpen(initialIndex);

    return () => {
      cancelHqLoad();
      lightbox.destroy();
      setLoadingOriginal(false);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div ref={containerRef} />
      <OriginalLoadingOverlay visible={loadingOriginal} isVip={isVip} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Global CSS overrides — injected once per page
// ---------------------------------------------------------------------------
export function PhotoSwipeStyles() {
  return (
    <style>{`
      .pswp {
        --pswp-bg: #0a0a0a;
        --pswp-placeholder-bg: #1a1a1a;
        --pswp-root-z-index: 100000;
        --pswp-preloader-color: rgba(255, 165, 0, 0.8);
        --pswp-preloader-color-secondary: rgba(255, 165, 0, 0.2);
        --pswp-icon-color: #fff;
        --pswp-icon-color-secondary: rgba(255,255,255,0.6);
        --pswp-icon-stroke-color: #0a0a0a;
        --pswp-icon-stroke-width: 1.2px;
        --pswp-error-text-color: #f87171;
      }

      .pswp__button--close,
      .pswp__button--arrow--prev,
      .pswp__button--arrow--next {
        width: 44px;
        height: 44px;
        background: rgba(255,255,255,0.12) !important;
        border-radius: 50%;
        backdrop-filter: blur(8px);
        transition: background 0.15s ease;
      }
      .pswp__button--close:hover,
      .pswp__button--arrow--prev:hover,
      .pswp__button--arrow--next:hover {
        background: rgba(255,255,255,0.22) !important;
      }

      .pswp__counter {
        font-family: 'Inter', sans-serif;
        font-size: 13px;
        color: rgba(255,255,255,0.7);
        padding: 8px 12px;
        background: rgba(0,0,0,0.4);
        border-radius: 20px;
        backdrop-filter: blur(8px);
      }

      .pswp__top-bar {
        background: linear-gradient(to bottom, rgba(0,0,0,0.5), transparent);
        padding-top: 8px;
      }

      .pswp__img {
        border-radius: 4px;
        object-fit: contain !important;
        object-position: center center;
        will-change: opacity;
      }
      .pswp__img--placeholder {
        object-fit: contain !important;
      }

      /* Spinner keyframe */
      @keyframes pswp-spin {
        to { transform: rotate(360deg); }
      }

      /* Overlay entrance */
      @keyframes pswp-overlay-fade-in {
        from { opacity: 0; transform: translateY(6px); }
        to   { opacity: 1; transform: translateY(0); }
      }
    `}</style>
  );
}
