"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { useRequireUser } from "@/lib/hooks";
import { Empty, PageHeader, Skeleton } from "@/components/ui";
import { useToast } from "@/components/Providers";

const icon = (t = "") => {
  t = t.toLowerCase();
  if (t.includes("approved")) return ["fa-thumbs-up", "text-sky-300"];
  if (t.includes("confirmed")) return ["fa-circle-check", "text-lime-300"];
  if (t.includes("active")) return ["fa-play", "text-lime-300"];
  if (t.includes("completed")) return ["fa-flag-checkered", "text-teal-300"];
  if (t.includes("rejected")) return ["fa-ban", "text-rose-300"];
  if (t.includes("cancel")) return ["fa-xmark", "text-slate-300"];
  return ["fa-bell", "text-amber-300"];
};

export default function Notifications() {
  const user = useRequireUser();
  const toast = useToast();
  const [data, setData] = useState(null);
  const load = useCallback(() => api("/notifications/").then(setData).catch((e) => { toast(e.message, "error"); setData({ unread: 0, items: [] }); }), [toast]);
  useEffect(() => { if (user) load(); }, [user, load]);

  const mark = async (id) => { await api("/notifications/", { method: "POST", body: id ? { id } : {} }).catch(() => {}); load(); };
  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader icon="fa-bell" title="Notifications" subtitle={data ? `${data.unread} unread` : "Loading…"}>
        {data?.unread > 0 && <button className="btn-glass" onClick={() => mark()}><i className="fa-solid fa-check-double" />Mark all read</button>}
      </PageHeader>
      {!data && <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full !rounded-2xl" />)}</div>}
      {data?.items.length === 0 && <Empty icon="fa-bell-slash" title="You're all caught up" text="Booking updates will show up here." />}
      <div className="space-y-3">
        {data?.items.map((n) => {
          const [ic, color] = icon(n.title);
          return (
            <button key={n.id} onClick={() => !n.is_read && mark(n.id)} className={`glass-soft flex w-full items-center gap-4 p-4 text-left transition hover:bg-white/10 ${n.is_read ? "opacity-70" : "!border-lime-300/40 !bg-white/10"}`}>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10"><i className={`fa-solid ${ic} ${color}`} /></span>
              <div className="flex-1">
                <p className="font-semibold">{n.title}</p>
                <p className="text-sm text-emerald-100/70">Booking {n.message}</p>
              </div>
              <div className="text-right text-xs text-emerald-100/60">{timeAgo(n.createdon)}{!n.is_read && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-lime-300" />}</div>
            </button>
          );
        })}
      </div>
      <div className="mt-6 text-center"><Link href="/bookings" className="btn-glass">Go to my bookings</Link></div>
    </div>
  );
}
