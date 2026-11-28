"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, getUser, logout } from "@/lib/api";
import { initials } from "@/lib/format";

const LINKS = [
  ["/", "Home", "fa-house"],
  ["/equipment", "Equipment", "fa-tractor"],
  ["/about", "About", "fa-circle-info"],
  ["/contact", "Contact", "fa-envelope"],
];

export default function Nav() {
  const path = usePathname();
  const [u, setU] = useState(null);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  useEffect(() => { setU(getUser()); }, [path]);
  useEffect(() => { setOpen(false); setMenu(false); }, [path]);
  useEffect(() => {
    if (!u) return;
    let alive = true;
    const load = () => api("/notifications/").then((d) => alive && setUnread(d.unread)).catch(() => {});
    load();
    const t = setInterval(load, 60000);
    return () => { alive = false; clearInterval(t); };
  }, [u, path]);
  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setMenu(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const active = (h) => (h === "/" ? path === "/" : path.startsWith(h));

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
      <nav className="glass mx-auto flex max-w-7xl items-center gap-2 !rounded-2xl px-3 py-2.5 sm:px-5">
        <Link href="/" className="mr-auto flex items-center gap-2.5 font-display text-lg font-extrabold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-lime-300 text-emerald-950 shadow-glow">
            <i className="fa-solid fa-tractor" />
          </span>
          <span>Agri<span className="gradient-text">Rent</span></span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map(([h, t, ic]) => (
            <Link key={h} href={h} className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${active(h) ? "bg-white/20 text-white" : "text-emerald-100/80 hover:bg-white/10 hover:text-white"}`}>
              <i className={`fa-solid ${ic} text-xs`} />{t}
            </Link>
          ))}
          {u?.role === "FARMER" && (
            <Link href="/bookings" className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${active("/bookings") ? "bg-white/20 text-white" : "text-emerald-100/80 hover:bg-white/10 hover:text-white"}`}>
              <i className="fa-solid fa-calendar-check text-xs" />My bookings
            </Link>
          )}
          {u?.role === "ADMIN" && (
            <Link href="/admin" className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${active("/admin") ? "bg-white/20 text-white" : "text-emerald-100/80 hover:bg-white/10 hover:text-white"}`}>
              <i className="fa-solid fa-chart-line text-xs" />Admin
            </Link>
          )}
        </div>

        {u ? (
          <div className="flex items-center gap-2" ref={ref}>
            <Link href="/notifications" className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/20 bg-white/10 transition hover:bg-white/20" aria-label="Notifications">
              <i className="fa-solid fa-bell" />
              {unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold">{unread}</span>}
            </Link>
            <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 py-1.5 pl-1.5 pr-3 transition hover:bg-white/20">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-emerald-400 to-lime-300 text-xs font-bold text-emerald-950">{initials(u.name || u.email)}</span>
              <span className="hidden max-w-[7rem] truncate text-sm font-medium sm:block">{u.name || u.email}</span>
              <i className="fa-solid fa-chevron-down text-[10px] opacity-70" />
            </button>
            {menu && (
              <div className="glass-strong absolute right-6 top-[4.6rem] w-56 animate-pop p-2 text-sm">
                <p className="px-3 py-2 text-xs uppercase tracking-wide text-emerald-100/60">{u.role}</p>
                {u.role === "FARMER" && <Link className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/10" href="/bookings"><i className="fa-solid fa-calendar-check w-4" />My bookings</Link>}
                {u.role === "ADMIN" && <Link className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/10" href="/admin"><i className="fa-solid fa-chart-line w-4" />Dashboard</Link>}
                <Link className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/10" href="/profile"><i className="fa-solid fa-user w-4" />Profile</Link>
                <Link className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/10" href="/notifications"><i className="fa-solid fa-bell w-4" />Notifications</Link>
                <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-rose-200 hover:bg-rose-500/20"><i className="fa-solid fa-right-from-bracket w-4" />Sign out</button>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden items-center gap-2 sm:flex">
            <Link href="/login" className="btn-glass btn-sm !py-2">Sign in</Link>
            <Link href="/register" className="btn btn-sm !py-2">Get started</Link>
          </div>
        )}

        <button onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center rounded-xl border border-white/20 bg-white/10 md:hidden" aria-label="Menu">
          <i className={`fa-solid ${open ? "fa-xmark" : "fa-bars"}`} />
        </button>
      </nav>

      {open && (
        <div className="glass-strong mx-auto mt-2 max-w-7xl animate-pop space-y-1 p-3 md:hidden">
          {LINKS.map(([h, t, ic]) => (
            <Link key={h} href={h} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${active(h) ? "bg-white/15" : "hover:bg-white/10"}`}><i className={`fa-solid ${ic} w-4`} />{t}</Link>
          ))}
          {u?.role === "FARMER" && <Link href="/bookings" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium hover:bg-white/10"><i className="fa-solid fa-calendar-check w-4" />My bookings</Link>}
          {u?.role === "ADMIN" && <Link href="/admin" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium hover:bg-white/10"><i className="fa-solid fa-chart-line w-4" />Admin</Link>}
          {!u && (
            <div className="flex gap-2 pt-2">
              <Link href="/login" className="btn-glass flex-1">Sign in</Link>
              <Link href="/register" className="btn flex-1">Get started</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
