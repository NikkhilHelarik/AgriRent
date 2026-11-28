"use client";
import { useState } from "react";
import { getImg, resolveImg, useSiteImages } from "@/lib/images";

/**
 * <img> with fallbacks: src -> fallback -> gradient + FontAwesome icon.
 * Use `slot` / `fallbackSlot` (keys from lib/images.js) for images the admin can replace in Admin -> Assets.
 */
export default function SmartImg({ src, slot, fallbackSrc, fallbackSlot, icon = "fa-tractor", alt = "", className = "" }) {
  useSiteImages();
  const [failed, setFailed] = useState({});
  const a = slot ? getImg(slot) : resolveImg(src);
  const b = fallbackSlot ? getImg(fallbackSlot) : resolveImg(fallbackSrc);
  const cur = [a, b].find((u) => u && !failed[u]);

  if (!cur) {
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-emerald-700/70 to-lime-500/30 text-lime-200 ${className}`}>
        <i className={`fa-solid ${icon} text-4xl opacity-80`} />
      </div>
    );
  }
  return (
    <img
      key={cur}
      src={cur}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed((f) => ({ ...f, [cur]: true }))}
    />
  );
}
