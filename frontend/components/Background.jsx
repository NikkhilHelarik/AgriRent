"use client";
import { getImg, useSiteImages } from "@/lib/images";

/** Fixed full-screen backdrop: photo (editable in Admin -> Assets) + green tint + drifting blurred blobs. */
export default function Background() {
  useSiteImages();
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden bg-emerald-950">
      <div className="absolute inset-0 scale-105 bg-cover bg-center opacity-50" style={{ backgroundImage: `url("${getImg("hero_bg")}")` }} />
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/90 via-emerald-900/75 to-slate-950/90" />
      <div className="absolute -left-24 top-10 h-96 w-96 animate-blob rounded-full bg-lime-400/25 blur-3xl" />
      <div className="absolute right-0 top-1/3 h-[28rem] w-[28rem] animate-blob rounded-full bg-emerald-400/25 blur-3xl [animation-delay:-6s]" />
      <div className="absolute bottom-0 left-1/3 h-96 w-96 animate-blob rounded-full bg-teal-400/20 blur-3xl [animation-delay:-12s]" />
    </div>
  );
}
