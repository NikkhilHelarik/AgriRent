"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api, getUser } from "@/lib/api";
import { catIcon, catSlot } from "@/lib/images";
import { daysBetween, fmtDate, inr, initials, todayISO } from "@/lib/format";
import SmartImg from "@/components/SmartImg";
import EquipmentCard from "@/components/EquipmentCard";
import { Skeleton, Spinner, Stars, StatusBadge } from "@/components/ui";
import { useToast } from "@/components/Providers";

export default function Detail() {
  const { id } = useParams();
  const router = useRouter();
  const toast = useToast();
  const [e, setE] = useState(undefined);
  const [similar, setSimilar] = useState([]);
  const [d, setD] = useState({ start_date: "", end_date: "", delivery_address: "" });
  const [avail, setAvail] = useState(null); // null | "checking" | true | false
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setE(undefined);
    api("/equipment/" + id + "/").then(setE).catch(() => setE(null));
  }, [id]);

  useEffect(() => {
    if (!e) return;
    api(`/equipment/?category=${e.category}&limit=4`).then((l) => setSimilar(l.filter((x) => x.id !== e.id).slice(0, 3))).catch(() => {});
  }, [e]);

  const days = daysBetween(d.start_date, d.end_date);
  const price = useMemo(() => {
    if (!e || !days) return null;
    const base = Number(e.rental_price_per_day) * days;
    const tax = Math.round(base * 5) / 100;
    const dep = Number(e.security_deposit);
    return { base, tax, dep, total: base + tax + dep };
  }, [e, days]);

  // live availability check whenever both dates are valid
  useEffect(() => {
    if (!days) { setAvail(null); return; }
    setAvail("checking");
    let alive = true;
    api(`/equipment/${id}/availability/?start=${d.start_date}&end=${d.end_date}`)
      .then((a) => alive && setAvail(a.available))
      .catch(() => alive && setAvail(null));
    return () => { alive = false; };
  }, [d.start_date, d.end_date, days, id]);

  async function book() {
    const u = getUser();
    if (!u) { toast("Please sign in to request a booking", "info"); return router.push("/login"); }
    if (u.role !== "FARMER") return toast("Only farmer accounts can book machines", "error");
    if (!days) return toast("Choose your first and last day", "error");
    setBusy(true);
    try {
      await api("/bookings/", { method: "POST", body: { ...d, equipment: id } });
      toast("Request sent! You will be notified when the owner approves.");
      router.push("/bookings");
    } catch (x) { toast(x.message, "error"); }
    setBusy(false);
  }

  if (e === undefined) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2"><Skeleton className="h-96 w-full !rounded-3xl" /><Skeleton className="h-8 w-2/3" /><Skeleton className="h-24 w-full" /></div>
        <Skeleton className="h-96 w-full !rounded-3xl" />
      </div>
    );
  }
  if (e === null) {
    return (
      <div className="glass mx-auto max-w-lg p-10 text-center">
        <i className="fa-solid fa-triangle-exclamation mb-4 text-3xl text-amber-300" />
        <h1 className="font-display text-2xl font-bold">Machine not found</h1>
        <Link href="/equipment" className="btn mt-6">Back to equipment</Link>
      </div>
    );
  }

  const meta = { icon: catIcon(e.category_name) };
  const dist = [1, 2, 3, 4, 5].map((n) => ({ n, c: e.reviews.filter((r) => r.rating === n).length }));
  const specs = [
    ["fa-industry", "Brand", e.brand || "–"], ["fa-gear", "Model", e.model || "–"],
    ["fa-calendar", "Year", e.manufacturing_year || "–"], ["fa-shield-halved", "Condition", e.condition_type],
    ["fa-clock", "Hourly rate", inr(e.rental_price_per_hour)], ["fa-vault", "Deposit", inr(e.security_deposit)],
    ["fa-barcode", "Code", e.equipment_code], ["fa-user-tie", "Owner", e.owner_name || "AgriRent"],
  ];

  return (
    <div>
      <nav className="mb-5 flex items-center gap-2 text-sm text-emerald-100/70">
        <Link href="/equipment" className="hover:text-white">Equipment</Link><i className="fa-solid fa-chevron-right text-[10px]" />
        <Link href={`/equipment?category=${e.category}`} className="hover:text-white">{e.category_name}</Link><i className="fa-solid fa-chevron-right text-[10px]" />
        <span className="text-white">{e.equipment_name}</span>
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="glass relative overflow-hidden p-3">
            <SmartImg src={e.image_url} fallbackSlot={catSlot(e.category_name)} icon={meta.icon} alt={e.equipment_name} className="h-72 w-full rounded-2xl object-cover sm:h-[26rem]" />
            <div className="absolute left-7 top-7 flex gap-2">
              <span className="chip !bg-emerald-950/60"><i className={`fa-solid ${meta.icon} text-lime-300`} />{e.category_name}</span>
              <StatusBadge status={e.availability_status} />
            </div>
          </div>

          <div className="glass p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-extrabold">{e.equipment_name}</h1>
                <p className="mt-2 flex items-center gap-2 text-emerald-100/70"><i className="fa-solid fa-location-dot text-lime-300" />{e.location_address || "Location on request"}</p>
              </div>
              <div className="text-right"><Stars value={e.rating} size="text-lg" /><p className="text-xs text-emerald-100/60">{e.review_count ? `${e.rating} from ${e.review_count} review${e.review_count > 1 ? "s" : ""}` : "No reviews yet"}</p></div>
            </div>
            <p className="mt-5 leading-relaxed text-emerald-50/85">{e.description || "No description provided."}</p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {specs.map(([ic, k, v]) => (
                <div key={k} className="glass-soft p-4">
                  <i className={`fa-solid ${ic} mb-2 text-lime-300`} />
                  <p className="text-[11px] uppercase tracking-wide text-emerald-100/60">{k}</p>
                  <p className="truncate text-sm font-semibold">{v}</p>
                </div>
              ))}
            </div>
            {e.latitude && e.longitude && (
              <a className="btn-glass mt-6" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${e.latitude},${e.longitude}`}>
                <i className="fa-solid fa-map-location-dot" />Open location in Google Maps
              </a>
            )}
          </div>

          <div className="glass p-6 sm:p-8">
            <h2 className="mb-5 font-display text-2xl font-bold">Reviews</h2>
            {e.reviews.length === 0 ? (
              <p className="text-emerald-100/70">No reviews yet. Reviews appear after a farmer completes a rental.</p>
            ) : (
              <div className="grid gap-8 md:grid-cols-3">
                <div>
                  <p className="font-display text-5xl font-extrabold">{e.rating}</p>
                  <Stars value={e.rating} size="text-lg" />
                  <div className="mt-4 space-y-1.5">
                    {dist.reverse().map(({ n, c }) => (
                      <div key={n} className="flex items-center gap-2 text-xs">
                        <span className="w-3">{n}</span><i className="fa-solid fa-star text-amber-300" />
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-lime-300" style={{ width: `${(c / e.reviews.length) * 100}%` }} /></div>
                        <span className="w-4 text-right text-emerald-100/60">{c}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-3 md:col-span-2">
                  {e.reviews.map((r) => (
                    <div key={r.id} className="glass-soft p-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-lime-300 text-sm font-bold text-emerald-950">{initials(r.farmer_name)}</span>
                        <div className="flex-1"><p className="text-sm font-semibold">{r.farmer_name}</p><p className="text-xs text-emerald-100/60">{fmtDate(r.createdon)}</p></div>
                        <Stars value={r.rating} size="text-xs" />
                      </div>
                      {r.comment && <p className="mt-3 text-sm text-emerald-50/85">{r.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* booking card */}
        <aside className="glass-strong space-y-4 p-6 lg:sticky lg:top-24">
          <p className="font-display text-3xl font-extrabold text-lime-200">{inr(e.rental_price_per_day)}<span className="text-sm font-medium text-emerald-100/60"> / day</span></p>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">First day</label><input type="date" className="inp" min={todayISO()} value={d.start_date} onChange={(x) => setD({ ...d, start_date: x.target.value, end_date: d.end_date && d.end_date < x.target.value ? x.target.value : d.end_date })} /></div>
            <div><label className="label">Last day</label><input type="date" className="inp" min={d.start_date || todayISO()} value={d.end_date} onChange={(x) => setD({ ...d, end_date: x.target.value })} /></div>
          </div>

          {avail === "checking" && <p className="text-sm text-emerald-100/70"><Spinner /> Checking availability…</p>}
          {avail === true && <p className="text-sm text-lime-300"><i className="fa-solid fa-circle-check" /> Available for these dates</p>}
          {avail === false && <p className="text-sm text-rose-300"><i className="fa-solid fa-circle-xmark" /> Not available for these dates – try others</p>}

          <div><label className="label">Delivery address</label><input className="inp" placeholder="Village, taluka, district" value={d.delivery_address} onChange={(x) => setD({ ...d, delivery_address: x.target.value })} /></div>

          {price && (
            <div className="glass-soft space-y-2 p-4 text-sm">
              <div className="flex justify-between"><span className="text-emerald-100/70">{inr(e.rental_price_per_day)} × {days} day{days > 1 ? "s" : ""}</span><span>{inr(price.base)}</span></div>
              <div className="flex justify-between"><span className="text-emerald-100/70">Tax (5%)</span><span>{inr(price.tax)}</span></div>
              <div className="flex justify-between"><span className="text-emerald-100/70">Refundable deposit</span><span>{inr(price.dep)}</span></div>
              <div className="flex justify-between border-t border-white/15 pt-2 font-display text-lg font-bold"><span>Total</span><span className="text-lime-200">{inr(price.total)}</span></div>
            </div>
          )}

          <button className="btn w-full !py-3" onClick={book} disabled={busy || avail === false || avail === "checking"}>
            {busy ? <Spinner /> : <i className="fa-solid fa-paper-plane" />}Request booking
          </button>
          <p className="text-center text-xs text-emerald-100/60"><i className="fa-solid fa-lock mr-1" />You pay only after the owner approves.</p>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="h-section mb-6">Similar machines</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((x) => <EquipmentCard key={x.id} e={x} />)}</div>
        </section>
      )}
    </div>
  );
}
