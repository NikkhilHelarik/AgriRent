"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, } from "@/lib/api";
import { catIcon } from "@/lib/images";
import { inr, todayISO } from "@/lib/format";
import { useDebounced } from "@/lib/hooks";
import EquipmentCard from "@/components/EquipmentCard";
import { CardSkeleton, Empty, PageHeader } from "@/components/ui";
import { useToast } from "@/components/Providers";

function Catalog() {
  const sp = useSearchParams();
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [cats, setCats] = useState([]);
  const [f, setF] = useState({
    q: sp.get("q") || "", category: sp.get("category") || "", start: "", end: "",
    max_price: "", condition: "", sort: "",
  });
  const [pos, setPos] = useState(null);
  const [view, setView] = useState("grid");
  const [maxCap, setMaxCap] = useState(10000);
  const dq = useDebounced(f.q);
  const dmax = useDebounced(f.max_price);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => { api("/categories/").then(setCats).catch(() => {}); }, []);

  useEffect(() => {
    const params = { ...f, q: dq, max_price: dmax };
    const p = new URLSearchParams({
      ...Object.fromEntries(Object.entries(params).filter(([, v]) => v)),
      ...(pos || {}),
    });
    setItems(null);
    api("/equipment/?" + p)
      .then((d) => {
        setItems(d);
        const m = Math.max(...d.map((x) => Number(x.rental_price_per_day)), 0);
        if (m > maxCap) setMaxCap(Math.ceil(m / 500) * 500);
      })
      .catch((e) => { setItems([]); toast(e.message, "error"); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq, dmax, f.category, f.start, f.end, f.condition, f.sort, pos]);

  const near = () => {
    if (pos) return setPos(null);
    if (!navigator.geolocation) return toast("Location is not supported in this browser", "error");
    navigator.geolocation.getCurrentPosition(
      (p) => { setPos({ lat: p.coords.latitude, lng: p.coords.longitude }); setF((s) => ({ ...s, sort: "" })); },
      () => toast("Allow location access to sort by distance", "error")
    );
  };
  const reset = () => { setF({ q: "", category: "", start: "", end: "", max_price: "", condition: "", sort: "" }); setPos(null); };
  const filtered = f.q || f.category || f.start || f.end || f.max_price || f.condition || f.sort || pos;

  return (
    <div>
      <PageHeader icon="fa-tractor" title="Find your machine" subtitle="Filter by category, dates, price and distance." />

      {/* category pills */}
      <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-2">
        <button onClick={() => setF({ ...f, category: "" })} className={`chip shrink-0 !px-4 !py-2 text-sm transition ${!f.category ? "!border-lime-300 !bg-lime-300 !text-emerald-950" : "hover:bg-white/20"}`}>
          <i className="fa-solid fa-border-all" />All
        </button>
        {cats.map((c) => (
          <button key={c.id} onClick={() => setF({ ...f, category: String(c.id) })} className={`chip shrink-0 !px-4 !py-2 text-sm transition ${String(f.category) === String(c.id) ? "!border-lime-300 !bg-lime-300 !text-emerald-950" : "hover:bg-white/20"}`}>
            <i className={`fa-solid ${catIcon(c.category_name)}`} />{c.category_name}
          </button>
        ))}
      </div>

      {/* filters */}
      <div className="glass mb-6 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label className="label">Search</label>
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-emerald-100/60" />
            <input className="inp pl-11" placeholder="Name, brand or place" value={f.q} onChange={set("q")} />
          </div>
        </div>
        <div><label className="label">From</label><input className="inp" type="date" min={todayISO()} value={f.start} onChange={set("start")} /></div>
        <div><label className="label">To</label><input className="inp" type="date" min={f.start || todayISO()} value={f.end} onChange={set("end")} /></div>
        <div>
          <label className="label">Condition</label>
          <select className="inp" value={f.condition} onChange={set("condition")}>
            <option value="">Any</option><option value="NEW">New</option><option value="GOOD">Good</option><option value="AVERAGE">Average</option>
          </select>
        </div>
        <div>
          <label className="label">Sort by</label>
          <select className="inp" value={f.sort} onChange={set("sort")}>
            <option value="">Recommended</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option>
            <option value="rating">Top rated</option><option value="newest">Newest model</option>
          </select>
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="label flex justify-between"><span>Max price per day</span><span className="normal-case text-lime-200">{f.max_price ? inr(f.max_price) : "Any"}</span></label>
          <input type="range" min="100" max={maxCap} step="100" value={f.max_price || maxCap} onChange={(e) => setF({ ...f, max_price: Number(e.target.value) >= maxCap ? "" : e.target.value })} className="w-full" />
        </div>
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
          <button onClick={near} className={pos ? "btn flex-1" : "btn-glass flex-1"}><i className="fa-solid fa-location-crosshairs" />{pos ? "Sorted by distance" : "Near me"}</button>
          <button onClick={reset} disabled={!filtered} className="btn-glass"><i className="fa-solid fa-rotate-left" />Reset</button>
        </div>
      </div>

      {/* result bar */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-emerald-100/70">{items ? <><b className="text-white">{items.length}</b> machine{items.length === 1 ? "" : "s"} found</> : "Searching…"}</p>
        <div className="glass-soft flex p-1">
          {[["grid", "fa-table-cells-large"], ["list", "fa-list"]].map(([v, ic]) => (
            <button key={v} onClick={() => setView(v)} aria-label={v} className={`grid h-9 w-10 place-items-center rounded-xl transition ${view === v ? "bg-lime-300 text-emerald-950" : "hover:bg-white/10"}`}><i className={`fa-solid ${ic}`} /></button>
          ))}
        </div>
      </div>

      {items === null && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <CardSkeleton key={i} />)}</div>}
      {items?.length === 0 && (
        <Empty icon="fa-magnifying-glass" title="No machines match" text="Try different dates, a wider price range or another category.">
          <button onClick={reset} className="btn"><i className="fa-solid fa-rotate-left" />Clear filters</button>
        </Empty>
      )}
      {items?.length > 0 && (
        <div className={view === "grid" ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3" : "space-y-4"}>
          {items.map((e) => <EquipmentCard key={e.id} e={e} list={view === "list"} />)}
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Catalog /></Suspense>;
}
