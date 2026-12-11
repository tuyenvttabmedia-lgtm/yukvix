/**
 * Renders admin-configured ad HTML (ExoClick / other networks) for non-VIP viewers.
 * Paste zone tags in Admin → Appearance → Ads. Empty html = nothing rendered.
 *
 * External scripts are loaded in order; inline scripts run after each external
 * onload so AdProvider.serve is not pushed before ad-provider.js is ready.
 */
import { useEffect, useRef } from "react";

interface AdSlotProps {
  html?: string | null;
  className?: string;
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

export default function AdSlot({ html, className }: AdSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const snippet = (html || "").trim();

  useEffect(() => {
    const el = ref.current;
    if (!el || !snippet) return;
    let cancelled = false;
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
      className={`ad-slot flex justify-center overflow-visible min-h-[90px] ${className || ""}`}
      data-ad-slot
    />
  );
}
