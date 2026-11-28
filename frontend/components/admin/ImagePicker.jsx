"use client";
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/api";
import { resolveImg } from "@/lib/images";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/Providers";

/** Preview + "Upload from computer" + "paste a link". value/onChange work with a plain string. */
export default function ImagePicker({ value, onChange, height = "h-36" }) {
  const toast = useToast();
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);

  async function pick(e) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    try { const r = await uploadImage(f); onChange(r.url); toast("Image uploaded"); }
    catch (x) { toast(x.message, "error"); }
    setBusy(false);
  }

  return (
    <div className="space-y-3">
      <div className={`glass-soft relative grid ${height} place-items-center overflow-hidden`}>
        {value ? <img src={resolveImg(value)} alt="" className="h-full w-full object-cover" /> : <span className="text-sm text-emerald-100/60"><i className="fa-regular fa-image mr-2" />No image</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={pick} />
        <button type="button" className="btn btn-sm" onClick={() => ref.current.click()} disabled={busy}>
          {busy ? <Spinner /> : <i className="fa-solid fa-cloud-arrow-up" />}Upload from computer
        </button>
        {value && <button type="button" className="btn-glass btn-sm" onClick={() => onChange("")}><i className="fa-solid fa-xmark" />Remove</button>}
      </div>
      <input className="inp" placeholder="…or paste an image link (https://…)" value={value || ""} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
