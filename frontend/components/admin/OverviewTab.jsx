"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { inr } from "@/lib/format";
import { CountUp, Skeleton } from "@/components/ui";
import { useToast } from "@/components/Providers";

const STATUS_COLORS = {
  PENDING: "#fbbf24", APPROVED: "#38bdf8", CONFIRMED: "#34d399", ACTIVE: "#bef264",
  COMPLETED: "#5eead4", REJECTED: "#fb7185", CANCELLED: "#94a3b8",
};

export default function OverviewTab({ goTo }) {
  const toast = useToast();
  const [s, setS] = useState(null);
  const [o, setO] = useState(null);

  useEffect(() => {
    api("/admin/stats/").then(setS).catch((e) => toast(e.message, "error"));
    api("/admin/overview/").then(setO).catch(() => {});
  }, [toast]);

  if (!s || !o) return <div className="grid gap-4 md:grid-cols-5">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 !rounded-3xl" />)}</div>;

  const cards = [
    ["fa-users", "Farmers", s.farmers, false],
    ["fa-tractor", "Equipment", s.equipment, false],
    ["fa-hourglass-half", "Pending requests", s.pending, false],
    ["fa-play", "Active rentals", s.active, false],
    ["fa-indian-rupee-sign", "Revenue", s.revenue, true],
  ];
  const maxRev = Math.max(...o.revenue_by_month.map((m) => m.amount), 1);
  const total = Object.values(o.status_counts).reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  const stops = Object.entries(o.status_counts).filter(([, v]) => v > 0).map(([k, v]) => {
    const from = (acc / total) * 100; acc += v; return `${STATUS_COLORS[k]} ${from}% ${(acc / total) * 100}%`;
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards.map(([ic, k, v, money]) => (
          <div key={k} className="glass glass-hover p-5">
            <span className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-lime-300"><i className={`fa-solid ${ic}`} /></span>
            <p className="text-xs uppercase tracking-wide text-emerald-100/60">{k}</p>
            <p className="font-display text-3xl font-extrabold">{money ? inr(v) : <CountUp to={v} />}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="glass p-6 lg:col-span-2">
          <h3 className="mb-6 font-display text-xl font-bold"><i className="fa-solid fa-chart-column mr-2 text-lime-300" />Revenue – last 6 months</h3>
          <div className="flex h-56 items-end gap-3">
            {o.revenue_by_month.map((m) => (
              <div key={m.label} className="group flex flex-1 flex-col items-center gap-2">
                <span className="text-xs opacity-0 transition group-hover:opacity-100">{inr(m.amount)}</span>
                <div className="flex w-full flex-1 items-end">
                  <div className="w-full rounded-t-xl bg-gradient-to-t from-emerald-500 to-lime-300 transition-all duration-700 group-hover:brightness-125" style={{ height: `${Math.max(4, (m.amount / maxRev) * 100)}%` }} />
                </div>
                <span className="text-[11px] text-emerald-100/60">{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass p-6">
          <h3 className="mb-6 font-display text-xl font-bold"><i className="fa-solid fa-chart-pie mr-2 text-lime-300" />Bookings by status</h3>
          <div className="mx-auto mb-5 grid h-40 w-40 place-items-center rounded-full" style={{ background: `conic-gradient(${stops.join(",") || "#ffffff22 0 100%"})` }}>
            <div className="grid h-24 w-24 place-items-center rounded-full bg-emerald-950/90 text-center"><div><p className="font-display text-2xl font-extrabold">{Object.values(o.status_counts).reduce((a, b) => a + b, 0)}</p><p className="text-[10px] uppercase text-emerald-100/60">total</p></div></div>
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
            {Object.entries(o.status_counts).map(([k, v]) => (
              <li key={k} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLORS[k] }} />{k.charAt(0) + k.slice(1).toLowerCase()}<b className="ml-auto">{v}</b></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="glass p-6 lg:col-span-2">
          <h3 className="mb-4 font-display text-xl font-bold"><i className="fa-solid fa-trophy mr-2 text-lime-300" />Most booked machines</h3>
          <ul className="space-y-3">
            {o.top_equipment.map((e, i) => (
              <li key={e.name} className="glass-soft flex items-center gap-4 p-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 font-display font-bold">{i + 1}</span>
                <div className="flex-1"><p className="font-semibold">{e.name}</p><p className="text-xs text-emerald-100/60">{e.category}</p></div>
                <span className="chip">{e.bookings} booking{e.bookings === 1 ? "" : "s"}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          <button onClick={() => goTo("bookings")} className="glass glass-hover flex w-full items-center gap-4 p-5 text-left">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-amber-400/20 text-amber-300"><i className="fa-solid fa-hourglass-half" /></span>
            <div><p className="font-display text-2xl font-extrabold">{s.pending}</p><p className="text-sm text-emerald-100/70">Requests waiting for approval</p></div>
          </button>
          <button onClick={() => goTo("maintenance")} className="glass glass-hover flex w-full items-center gap-4 p-5 text-left">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-orange-400/20 text-orange-300"><i className="fa-solid fa-wrench" /></span>
            <div><p className="font-display text-2xl font-extrabold">{o.maintenance_due}</p><p className="text-sm text-emerald-100/70">Services scheduled</p></div>
          </button>
          <div className="glass flex items-center gap-4 p-5">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-rose-400/20 text-rose-300"><i className="fa-solid fa-triangle-exclamation" /></span>
            <div><p className="font-display text-2xl font-extrabold">{inr(o.pending_penalties)}</p><p className="text-sm text-emerald-100/70">Unpaid late penalties</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}
