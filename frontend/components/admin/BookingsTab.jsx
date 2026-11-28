"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { fmtDate, inr } from "@/lib/format";
import { Empty, Skeleton, Spinner, StatusBadge } from "@/components/ui";
import { useToast } from "@/components/Providers";

const NEXT = {
  PENDING: [["approve", "fa-check", "btn"], ["reject", "fa-ban", "btn-danger"]],
  CONFIRMED: [["start", "fa-play", "btn"]],
  ACTIVE: [["complete", "fa-flag-checkered", "btn"]],
};
const FILTERS = ["ALL", "PENDING", "APPROVED", "CONFIRMED", "ACTIVE", "COMPLETED", "REJECTED", "CANCELLED"];

export default function BookingsTab() {
  const toast = useToast();
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => api("/bookings/").then(setList).catch((e) => { toast(e.message, "error"); setList([]); }), [toast]);
  useEffect(() => { load(); }, [load]);

  async function act(b, a) {
    setBusy(b.id + a);
    try { await api(`/bookings/${b.id}/${a}/`, { method: "POST" }); toast(`Booking ${b.booking_code}: ${a} done`); await load(); }
    catch (x) { toast(x.message, "error"); }
    setBusy(null);
  }

  if (!list) return <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 !rounded-2xl" />)}</div>;
  const shown = list.filter((b) => (filter === "ALL" || b.booking_status === filter) && (`${b.equipment_name} ${b.farmer_name} ${b.booking_code}`).toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-[14rem] flex-1">
          <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-emerald-100/60" />
          <input className="inp pl-11" placeholder="Search by machine, farmer or code" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="inp w-48" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {FILTERS.map((f) => <option key={f} value={f}>{f === "ALL" ? "All statuses" : f.charAt(0) + f.slice(1).toLowerCase()}</option>)}
        </select>
      </div>
      {shown.length === 0 && <Empty icon="fa-calendar-xmark" title="No bookings found" />}
      <div className="space-y-3">
        {shown.map((b) => (
          <div key={b.id} className="glass flex flex-wrap items-center gap-4 p-4">
            <div className="min-w-[14rem] flex-1">
              <p className="font-display text-lg font-bold">{b.equipment_name}</p>
              <p className="text-sm text-emerald-100/70"><i className="fa-solid fa-user mr-1" />{b.farmer_name} · <span className="font-mono text-xs">{b.booking_code}</span></p>
            </div>
            <p className="text-sm"><i className="fa-solid fa-calendar-days mr-2 text-lime-300" />{fmtDate(b.start_date)} → {fmtDate(b.end_date)}</p>
            <p className="text-sm font-bold text-lime-200">{inr(b.total_amount)}</p>
            <StatusBadge status={b.booking_status} />
            <div className="flex gap-2">
              {(NEXT[b.booking_status] || []).map(([a, ic, cls]) => (
                <button key={a} className={`${cls} btn-sm capitalize`} disabled={busy === b.id + a} onClick={() => act(b, a)}>
                  {busy === b.id + a ? <Spinner /> : <i className={`fa-solid ${ic}`} />}{a}
                </button>
              ))}
              {b.booking_status === "APPROVED" && <span className="chip"><i className="fa-solid fa-hourglass-half" />Waiting for payment</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
