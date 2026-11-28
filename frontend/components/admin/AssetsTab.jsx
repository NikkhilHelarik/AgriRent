"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, uploadImage } from "@/lib/api";
import { DEFAULTS, SLOTS, getOverrides, resolveImg, setSiteImages, useSiteImages } from "@/lib/images";
import { Empty, Spinner } from "@/components/ui";
import { useToast } from "@/components/Providers";

function Slot({ k, label, hint, onSaved }) {
  const toast = useToast();
  useSiteImages();
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState("");
  const custom = getOverrides()[k];
  const current = resolveImg(custom || DEFAULTS[k]);

  async function save(value) {
    const d = await api("/admin/site-images/", { method: "PUT", body: { [k]: value } });
    setSiteImages(d);
    onSaved?.();
  }
  async function upload(e) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    try { const r = await uploadImage(f); await save(r.url); toast(`${label} updated`); } catch (x) { toast(x.message, "error"); }
    setBusy(false);
  }
  async function useLink() {
    if (!link.trim()) return;
    setBusy(true);
    try { await save(link.trim()); setLink(""); toast(`${label} updated`); } catch (x) { toast(x.message, "error"); }
    setBusy(false);
  }
  async function reset() {
    setBusy(true);
    try { await save(""); toast("Back to the default image", "info"); } catch (x) { toast(x.message, "error"); }
    setBusy(false);
  }

  return (
    <div className="glass p-4">
      <div className="relative mb-3 h-40 overflow-hidden rounded-2xl bg-white/5">
        <img src={current} alt={label} className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.opacity = 0.15; }} />
        <span className={`chip absolute left-2 top-2 !bg-emerald-950/70 ${custom ? "!text-lime-200" : ""}`}>{custom ? "Custom" : "Default"}</span>
      </div>
      <h4 className="font-display font-bold">{label}</h4>
      <p className="mb-3 text-xs text-emerald-100/60">{hint}</p>
      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={upload} />
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-sm" disabled={busy} onClick={() => fileRef.current.click()}>{busy ? <Spinner /> : <i className="fa-solid fa-cloud-arrow-up" />}Upload</button>
        {custom && <button className="btn-glass btn-sm" disabled={busy} onClick={reset}><i className="fa-solid fa-rotate-left" />Reset</button>}
      </div>
      <div className="mt-3 flex gap-2">
        <input className="inp !py-2 text-xs" placeholder="or paste image link" value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => e.key === "Enter" && useLink()} />
        <button className="btn-glass btn-sm" onClick={useLink} disabled={busy || !link.trim()} aria-label="Use link"><i className="fa-solid fa-check" /></button>
      </div>
    </div>
  );
}

export default function AssetsTab() {
  const toast = useToast();
  const [files, setFiles] = useState(null);
  const upRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const loadFiles = useCallback(() => api("/admin/upload/").then(setFiles).catch((e) => { toast(e.message, "error"); setFiles([]); }), [toast]);
  useEffect(() => { api("/admin/site-images/").then(setSiteImages).catch(() => {}); loadFiles(); }, [loadFiles]);

  async function add(e) {
    const list = [...(e.target.files || [])];
    e.target.value = "";
    if (!list.length) return;
    setBusy(true);
    for (const f of list) { try { await uploadImage(f); } catch (x) { toast(`${f.name}: ${x.message}`, "error"); } }
    setBusy(false); loadFiles();
  }
  async function remove(f) {
    if (!confirm("Delete this file? Anything still using it will show the default image instead.")) return;
    try { await api("/admin/upload/" + f.name + "/", { method: "DELETE" }); loadFiles(); } catch (x) { toast(x.message, "error"); }
  }
  const copy = async (url) => { try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { toast(url, "info"); } };

  return (
    <div className="space-y-10">
      <section className="glass p-6">
        <h3 className="mb-4 font-display text-xl font-bold"><i className="fa-solid fa-circle-info mr-2 text-lime-300" />How it works</h3>
        <ul className="grid gap-3 text-sm text-emerald-100/85 md:grid-cols-2">
          {[
            ["fa-folder-open", <>Uploaded pictures are saved in <code className="rounded bg-white/10 px-1.5 py-0.5">backend/media/uploads/</code>.</>],
            ["fa-file-code", <>Your choices for the website images are saved in <code className="rounded bg-white/10 px-1.5 py-0.5">backend/media/site_images.json</code>.</>],
            ["fa-rotate", <>You don&apos;t need to rebuild the database. Just replace the project files and restart the server.</>],
            ["fa-shield-halved", <>Back up the <code className="rounded bg-white/10 px-1.5 py-0.5">backend/media</code> folder together with <code className="rounded bg-white/10 px-1.5 py-0.5">db.sqlite3</code>.</>],
          ].map(([ic, text], i) => (
            <li key={i} className="glass-soft flex items-start gap-3 p-4"><i className={`fa-solid ${ic} mt-0.5 text-lime-300`} /><span>{text}</span></li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-1 font-display text-2xl font-bold"><i className="fa-solid fa-panorama mr-2 text-lime-300" />Website images</h3>
        <p className="mb-5 text-sm text-emerald-100/70">Change the pictures used across the site – login screen, home page, backgrounds and categories. Changes apply instantly for every visitor.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SLOTS.map(([k, label, hint]) => <Slot key={k} k={k} label={label} hint={hint} />)}
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-2xl font-bold"><i className="fa-solid fa-images mr-2 text-lime-300" />Media library</h3>
            <p className="text-sm text-emerald-100/70">Every uploaded file. For machine photos use <b>Equipment → Edit → Upload from computer</b>.</p>
          </div>
          <div>
            <input ref={upRef} type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={add} />
            <button className="btn" onClick={() => upRef.current.click()} disabled={busy}>{busy ? <Spinner /> : <i className="fa-solid fa-cloud-arrow-up" />}Upload images</button>
          </div>
        </div>
        {files && files.length === 0 && <Empty icon="fa-images" title="No uploads yet" text="JPG, PNG, WEBP or GIF up to 5 MB each." />}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
          {files?.map((f) => (
            <div key={f.name} className="glass group overflow-hidden !p-2">
              <img src={resolveImg(f.url)} alt="" className="h-32 w-full rounded-xl object-cover" />
              <div className="flex items-center justify-between px-1 pt-2 text-xs text-emerald-100/70">
                <span>{Math.round(f.size / 1024)} KB</span>
                <span className="flex gap-1">
                  <button className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15" onClick={() => copy(f.url)} aria-label="Copy link"><i className="fa-solid fa-link" /></button>
                  <button className="grid h-8 w-8 place-items-center rounded-lg text-rose-200 hover:bg-rose-500/25" onClick={() => remove(f)} aria-label="Delete"><i className="fa-solid fa-trash" /></button>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
