/**
 * Renders admin-configured ad HTML (ExoClick / other networks) for non-VIP viewers.
 * Paste zone tags in Admin → Appearance → Ads. Empty html = nothing rendered.
 */
import { useEffect, useRef } from "react";

interface AdSlotProps {
  html?: string | null;
  className?: string;
}

export default function AdSlot({ html, className }: AdSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const snippet = (html || "").trim();

  useEffect(() => {
    const el = ref.current;
    if (!el || !snippet) return;
    el.innerHTML = snippet;
    // Re-execute inline/external scripts that browsers skip for innerHTML.
    const scripts = el.querySelectorAll("script");
    scripts.forEach((old) => {
      const s = document.createElement("script");
      for (const attr of old.attributes) s.setAttribute(attr.name, attr.value);
      if (old.textContent) s.textContent = old.textContent;
      old.replaceWith(s);
    });
    return () => {
      el.innerHTML = "";
    };
  }, [snippet]);

  if (!snippet) return null;

  return (
    <div
      ref={ref}
      className={`ad-slot flex justify-center overflow-hidden ${className || ""}`}
      data-ad-slot
    />
  );
}
