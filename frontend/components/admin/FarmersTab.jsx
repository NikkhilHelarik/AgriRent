"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { initials } from "@/lib/format";
import { Empty, Skeleton } from "@/components/ui";
import { useToast } from "@/components/Providers";

export default function FarmersTab() {
  const toast = useToast();
  const [list, setList] = useState(null);
  const [q, setQ] = useState("");
  useEffect(() => { api("/admin/farmers/").then(setList).catch((e) => { toast(e.message, "error"); setList([]); }); }, [toast]);

  if (!list) return <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-40 !rounded-3xl" />)}</div>;
  const shown = list.filter((f) => `${f.name} ${f.email} ${f.district} ${f.farm_name}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="relative mb-5 max-w-md">
        <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-emerald-100/60" />
        <input className="inp pl-11" placeholder="Search farmers" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {shown.length === 0 && <Empty icon="fa-users" title="No farmers found" />}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((f) => (
          <div key={f.id} className="glass glass-hover p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-lime-300 font-bold text-emerald-950">{initials(f.name)}</span>
              <div className="min-w-0 flex-1"><p className="truncate font-display font-bold">{f.name || "Unnamed"}</p><p className="truncate text-xs text-emerald-100/60">{f.email}</p></div>
              <span className={`chip ${f.status === 1 ? "" : "!border-rose-300/40 !text-rose-200"}`}>{f.status === 1 ? "Active" : "Inactive"}</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="glass-soft p-2"><p className="font-display text-lg font-bold">{f.bookings}</p>Bookings</div>
              <div className="glass-soft p-2"><p className="font-display text-lg font-bold">{f.acres}</p>Acres</div>
              <div className="glass-soft p-2"><p className="truncate font-display text-lg font-bold">{f.district || "–"}</p>District</div>
            </div>
            <p className="mt-3 text-sm text-emerald-100/70"><i className="fa-solid fa-wheat-awn mr-2 text-lime-300" />{f.farm_name || "No farm name"}</p>
            {f.mobile && <p className="text-sm text-emerald-100/70"><i className="fa-solid fa-phone mr-2 text-lime-300" />{f.mobile}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
