"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { catIcon, catSlot } from "@/lib/images";
import { fmtDate, inr } from "@/lib/format";
import { useRequireUser } from "@/lib/hooks";
import SmartImg from "@/components/SmartImg";
import BookingTimeline from "@/components/BookingTimeline";
import { Empty, Modal, PageHeader, Skeleton, Spinner, StarPicker, StatusBadge } from "@/components/ui";
import { useToast } from "@/components/Providers";

const TABS = [
  ["ALL", "All", "fa-list"], ["PENDING", "Pending", "fa-hourglass-half"], ["APPROVED", "Awaiting payment", "fa-credit-card"],
  ["CONFIRMED", "Confirmed", "fa-circle-check"], ["ACTIVE", "In use", "fa-play"], ["COMPLETED", "Completed", "fa-flag-checkered"], ["CLOSED", "Cancelled", "fa-xmark"],
];

function loadRzp() {
  return new Promise((res, rej) => {
    if (window.Razorpay) return res();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = res; s.onerror = () => rej(new Error("Could not load Razorpay checkout"));
    document.body.appendChild(s);
  });
}

export default function MyBookings() {
  const user = useRequireUser("FARMER");
  const toast = useToast();
  const [list, setList] = useState(null);
  const [tab, setTab] = useState("ALL");
  const [busy, setBusy] = useState(null);
  const [rv, setRv] = useState(null); // booking being reviewed
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [demo, setDemo] = useState(null); // { booking, order }

  const load = useCallback(() => api("/bookings/").then(setList).catch((e) => { toast(e.message, "error"); setList([]); }), [toast]);
  useEffect(() => { if (user) load(); }, [user, load]);

  const counts = useMemo(() => {
    const c = { ALL: list?.length || 0 };
    (list || []).forEach((b) => { const k = b.booking_status === "REJECTED" || b.booking_status === "CANCELLED" ? "CLOSED" : b.booking_status; c[k] = (c[k] || 0) + 1; });
    return c;
  }, [list]);
  const shown = (list || []).filter((b) => tab === "ALL" || (tab === "CLOSED" ? ["REJECTED", "CANCELLED"].includes(b.booking_status) : b.booking_status === tab));

  async function pay(b) {
    setBusy(b.id);
    try {
      const o = await api("/payments/create/" + b.id + "/", { method: "POST" });
      if (o.demo) { setDemo({ b, o }); setBusy(null); return; }
      await loadRzp();
      new window.Razorpay({
        key: o.key, amount: o.amount, currency: "INR", order_id: o.order_id, name: "AgriRent", description: b.equipment_name,
        theme: { color: "#34d399" },
        handler: async (r) => {
          try { await api("/payments/verify/", { method: "POST", body: r }); toast("Payment received – booking confirmed!"); load(); }
          catch (x) { toast(x.message, "error"); }
        },
      }).open();
    } catch (x) { toast(x.message, "error"); }
    setBusy(null);
  }

  async function confirmDemo() {
    setBusy("demo");
    try {
      await api("/payments/verify/", { method: "POST", body: { razorpay_order_id: demo.o.order_id, demo: true } });
      toast("Demo payment successful – booking confirmed!");
      setDemo(null); load();
    } catch (x) { toast(x.message, "error"); }
    setBusy(null);
  }

  async function cancel(b) {
    if (!confirm(`Cancel booking ${b.booking_code}?`)) return;
    setBusy(b.id);
    try { await api(`/bookings/${b.id}/cancel/`, { method: "POST", body: {} }); toast("Booking cancelled", "info"); load(); }
    catch (x) { toast(x.message, "error"); }
    setBusy(null);
  }

  async function submitReview() {
    if (!rating) return toast("Please pick a star rating", "error");
    setBusy("rv");
    try {
      await api("/reviews/", { method: "POST", body: { booking: rv.id, rating, comment } });
      toast("Thanks for your review!"); setRv(null); setRating(0); setComment(""); load();
    } catch (x) { toast(x.message, "error"); }
    setBusy(null);
  }

  if (!user) return null;

  return (
    <div>
      <PageHeader icon="fa-calendar-check" title="My bookings" subtitle="Track every request from approval to return.">
        <Link href="/equipment" className="btn"><i className="fa-solid fa-plus" />New booking</Link>
      </PageHeader>

      <div className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-2">
        {TABS.map(([k, label, ic]) => (
          <button key={k} onClick={() => setTab(k)} className={`chip shrink-0 !px-4 !py-2 text-sm transition ${tab === k ? "!border-lime-300 !bg-lime-300 !text-emerald-950" : "hover:bg-white/20"}`}>
            <i className={`fa-solid ${ic}`} />{label}<span className="rounded-full bg-black/20 px-1.5 text-[11px]">{counts[k] || 0}</span>
          </button>
        ))}
      </div>

      {list === null && <div className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-44 w-full !rounded-3xl" />)}</div>}
      {list && shown.length === 0 && (
        <Empty icon="fa-calendar-xmark" title="Nothing here yet" text={tab === "ALL" ? "Pick a machine and request your first booking." : "No bookings in this stage."}>
          <Link href="/equipment" className="btn">Browse equipment</Link>
        </Empty>
      )}

      <div className="space-y-5">
        {shown.map((b) => {
          const m = { icon: catIcon(b.equipment_category) };
          const canCancel = ["PENDING", "APPROVED", "CONFIRMED"].includes(b.booking_status);
          return (
            <article key={b.id} className="glass overflow-hidden p-4 sm:p-5">
              <div className="flex flex-col gap-5 md:flex-row">
                <SmartImg src={b.equipment_image} fallbackSlot={catSlot(b.equipment_category)} icon={m.icon} alt="" className="h-40 w-full shrink-0 rounded-2xl object-cover md:h-auto md:w-56" />
                <div className="flex-1 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link href={"/equipment/" + b.equipment} className="font-display text-xl font-bold hover:text-lime-200">{b.equipment_name}</Link>
                      <p className="mt-1 text-sm text-emerald-100/70"><i className="fa-solid fa-hashtag mr-1" />{b.booking_code}</p>
                    </div>
                    <StatusBadge status={b.booking_status} />
                  </div>
                  <div className="grid gap-3 text-sm sm:grid-cols-3">
                    <p><i className="fa-solid fa-calendar-days mr-2 text-lime-300" />{fmtDate(b.start_date)} → {fmtDate(b.end_date)}</p>
                    <p><i className="fa-solid fa-clock mr-2 text-lime-300" />{Number(b.total_units)} day{Number(b.total_units) > 1 ? "s" : ""}</p>
                    <p><i className="fa-solid fa-indian-rupee-sign mr-2 text-lime-300" /><b>{inr(b.total_amount)}</b> <span className="text-emerald-100/60">incl. deposit</span></p>
                  </div>
                  <BookingTimeline status={b.booking_status} />
                  <div className="flex flex-wrap gap-2">
                    {b.booking_status === "APPROVED" && <button className="btn" disabled={busy === b.id} onClick={() => pay(b)}>{busy === b.id ? <Spinner /> : <i className="fa-solid fa-credit-card" />}Pay {inr(b.total_amount)}</button>}
                    {b.booking_status === "COMPLETED" && !b.reviewed && <button className="btn" onClick={() => { setRv(b); setRating(0); setComment(""); }}><i className="fa-solid fa-star" />Rate this machine</button>}
                    {b.booking_status === "COMPLETED" && b.reviewed && <span className="chip"><i className="fa-solid fa-check text-lime-300" />Reviewed</span>}
                    {canCancel && <button className="btn-danger" disabled={busy === b.id} onClick={() => cancel(b)}><i className="fa-solid fa-xmark" />Cancel</button>}
                    <button className="btn-glass no-print" onClick={() => window.print()}><i className="fa-solid fa-print" />Print</button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* review modal */}
      <Modal open={!!rv} onClose={() => setRv(null)} title="Rate this machine">
        <p className="mb-4 text-sm text-emerald-100/70">{rv?.equipment_name}</p>
        <StarPicker value={rating} onChange={setRating} />
        <textarea className="inp mt-5 h-28" placeholder="Tell other farmers how it went (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
        <button className="btn mt-5 w-full" onClick={submitReview} disabled={busy === "rv"}>{busy === "rv" ? <Spinner /> : <i className="fa-solid fa-paper-plane" />}Submit review</button>
      </Modal>

      {/* demo payment modal (only when backend runs without real Razorpay keys) */}
      <Modal open={!!demo} onClose={() => setDemo(null)} title="Demo payment">
        <div className="space-y-4 text-sm">
          <p className="rounded-xl border border-amber-300/30 bg-amber-400/15 p-3 text-amber-100"><i className="fa-solid fa-flask mr-2" />Razorpay keys are not configured, so this is a demo checkout. No money moves.</p>
          <div className="glass-soft flex justify-between p-4"><span>{demo?.b.equipment_name}</span><b className="text-lime-200">{inr(demo?.b.total_amount)}</b></div>
          <button className="btn w-full" onClick={confirmDemo} disabled={busy === "demo"}>{busy === "demo" ? <Spinner /> : <i className="fa-solid fa-lock" />}Confirm demo payment</button>
        </div>
      </Modal>
    </div>
  );
}
