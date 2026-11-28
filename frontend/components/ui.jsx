"use client";
import { useEffect, useRef, useState } from "react";

/* ---------- status badge ---------- */
const STATUS = {
  PENDING: ["bg-amber-400/20 text-amber-200 border-amber-300/30", "fa-hourglass-half", "Pending"],
  APPROVED: ["bg-sky-400/20 text-sky-200 border-sky-300/30", "fa-thumbs-up", "Awaiting payment"],
  CONFIRMED: ["bg-emerald-400/20 text-emerald-200 border-emerald-300/30", "fa-circle-check", "Confirmed"],
  ACTIVE: ["bg-lime-400/25 text-lime-200 border-lime-300/30", "fa-play", "In use"],
  COMPLETED: ["bg-teal-400/20 text-teal-200 border-teal-300/30", "fa-flag-checkered", "Completed"],
  REJECTED: ["bg-rose-400/20 text-rose-200 border-rose-300/30", "fa-ban", "Rejected"],
  CANCELLED: ["bg-slate-400/20 text-slate-200 border-slate-300/30", "fa-xmark", "Cancelled"],
  AVAILABLE: ["bg-lime-400/25 text-lime-200 border-lime-300/30", "fa-circle-check", "Available"],
  BOOKED: ["bg-amber-400/20 text-amber-200 border-amber-300/30", "fa-calendar", "Booked"],
  RENTED: ["bg-sky-400/20 text-sky-200 border-sky-300/30", "fa-key", "On rent"],
  MAINTENANCE: ["bg-orange-400/20 text-orange-200 border-orange-300/30", "fa-wrench", "Maintenance"],
  INACTIVE: ["bg-slate-400/20 text-slate-200 border-slate-300/30", "fa-eye-slash", "Inactive"],
  SUCCESS: ["bg-emerald-400/20 text-emerald-200 border-emerald-300/30", "fa-circle-check", "Success"],
  FAILED: ["bg-rose-400/20 text-rose-200 border-rose-300/30", "fa-circle-xmark", "Failed"],
  SCHEDULED: ["bg-sky-400/20 text-sky-200 border-sky-300/30", "fa-calendar-day", "Scheduled"],
  DONE: ["bg-emerald-400/20 text-emerald-200 border-emerald-300/30", "fa-check", "Done"],
};

export function StatusBadge({ status, label }) {
  const [cls, icon, text] = STATUS[status] || ["bg-white/10 text-white border-white/20", "fa-circle", status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${cls}`}>
      <i className={`fa-solid ${icon} text-[10px]`} />{label || text}
    </span>
  );
}

/* ---------- stars ---------- */
export function Stars({ value = 0, size = "text-sm" }) {
  return (
    <span className={`inline-flex gap-0.5 text-amber-300 ${size}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={value >= n - 0.25 ? "fa-solid fa-star" : value >= n - 0.75 ? "fa-solid fa-star-half-stroke" : "fa-regular fa-star"} />
      ))}
    </span>
  );
}

export function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1 text-3xl text-amber-300">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} onClick={() => onChange(n)} className="transition hover:scale-125" aria-label={`${n} stars`}>
          <i className={`${(hover || value) >= n ? "fa-solid" : "fa-regular"} fa-star`} />
        </button>
      ))}
    </div>
  );
}

/* ---------- skeleton / empty / spinner ---------- */
export const Skeleton = ({ className = "h-4 w-full" }) => <div className={`skeleton ${className}`} />;

export function CardSkeleton() {
  return (
    <div className="glass p-3">
      <Skeleton className="h-44 w-full !rounded-2xl" />
      <div className="space-y-3 p-3">
        <Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-6 w-1/3" />
      </div>
    </div>
  );
}

export function Empty({ icon = "fa-box-open", title, text, children }) {
  return (
    <div className="glass flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-white/10 text-2xl text-lime-200"><i className={`fa-solid ${icon}`} /></span>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-emerald-100/70">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export const Spinner = () => <i className="fa-solid fa-circle-notch animate-spin" />;

/* ---------- modal ---------- */
export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm animate-fade-in" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`glass-strong w-full animate-pop p-6 ${wide ? "max-w-2xl" : "max-w-md"}`}>
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-xl font-bold">{title}</h3>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 hover:bg-white/20" aria-label="Close"><i className="fa-solid fa-xmark" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- reveal on scroll ---------- */
export function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setShow(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ animationDelay: `${delay}ms` }} className={`${show ? "animate-fade-up" : "opacity-0"} ${className}`}>
      {children}
    </div>
  );
}

/* ---------- count-up number ---------- */
export function CountUp({ to = 0, suffix = "", decimals = 0 }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const target = Number(to) || 0;
    let raf, start;
    const step = (t) => {
      start = start ?? t;
      const p = Math.min(1, (t - start) / 1200);
      setN(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n.toFixed(decimals)}{suffix}</>;
}

/* ---------- page header ---------- */
export function PageHeader({ icon, title, subtitle, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
      <div className="flex items-center gap-4">
        {icon && <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-lime-300 text-xl text-emerald-950 shadow-glow"><i className={`fa-solid ${icon}`} /></span>}
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-1 text-emerald-100/70">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}
