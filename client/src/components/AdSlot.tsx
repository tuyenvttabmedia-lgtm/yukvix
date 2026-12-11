/**
 * Renders admin-configured ad HTML (ExoClick / other networks) for non-VIP viewers.
 * Supports separate desktop/mobile zone tags so 300×250 never shows on desktop.
 */
import { useEffect, useRef, useState } from "react";

const MOBILE_MQ = "(max-width: 767px)";

interface AdSlotProps {
  /** Legacy single snippet (used if desktop/mobile not set). */
  html?: string | null;
  desktopHtml?: string | null;
  mobileHtml?: string | null;
  className?: string;
}

function pickSnippet(
  isMobile: boolean,
  desktopHtml?: string | null,
  mobileHtml?: string | null,
  html?: string | null
): string {
  const desktop = (desktopHtml || "").trim();
  const mobile = (mobileHtml || "").trim();
  const legacy = (html || "").trim();
  if (isMobile) return mobile || desktop || legacy;
  return desktop || legacy;
}

function runScriptsSequentially(scripts: HTMLScriptElement[]): Promise<void> {
  return scripts.reduce<Promise<void>>((chain, old) => {
    return chain.then(
      () =>
        new Promise<void>((resolve) => {
          const s = document.createElement("script");
          for (const attr of old.attributes) {
            s.setAttribute(attr.name, attr.value);
          }
          const isExternal = Boolean(old.src);
          if (isExternal) {
            s.onload = () => resolve();
            s.onerror = () => resolve();
          } else if (old.textContent) {
            s.textContent = old.textContent;
          }
          old.replaceWith(s);
          if (!isExternal) resolve();
        })
    );
  }, Promise.resolve());
}

function useIsMobile(maxWidthQuery = MOBILE_MQ): boolean {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(maxWidthQuery).matches;
  });

  useEffect(() => {
    const mq = window.matchMedia(maxWidthQuery);
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [maxWidthQuery]);

  return isMobile;
}

export default function AdSlot({
  html,
  desktopHtml,
  mobileHtml,
  className,
}: AdSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const snippet = pickSnippet(isMobile, desktopHtml, mobileHtml, html);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    if (!snippet) {
      el.innerHTML = "";
      return;
    }
    el.innerHTML = snippet;
    const scripts = Array.from(el.querySelectorAll("script"));
    void runScriptsSequentially(scripts).then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
      el.innerHTML = "";
    };
  }, [snippet]);

  if (!snippet) return null;

  return (
    <div
      ref={ref}
      className={`ad-slot flex justify-center overflow-visible ${
        isMobile ? "min-h-[100px]" : "min-h-[90px]"
      } ${className || ""}`}
      data-ad-slot
      data-ad-viewport={isMobile ? "mobile" : "desktop"}
    />
  );
}
