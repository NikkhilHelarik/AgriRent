"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { CATEGORY_ICONS, catIcon, catSlot } from "@/lib/images";
import EquipmentCard from "@/components/EquipmentCard";
import SmartImg from "@/components/SmartImg";
import { CardSkeleton, CountUp, Reveal, Stars } from "@/components/ui";
import { initials } from "@/lib/format";

const STEPS = [
  ["fa-magnifying-glass-location", "Find a machine", "Search by category, dates or distance from your farm."],
  ["fa-calendar-check", "Request your dates", "Live availability check stops double bookings before they happen."],
  ["fa-circle-check", "Owner approves", "The owner reviews and approves your request quickly."],
  ["fa-credit-card", "Pay & get to work", "Pay securely online, then your machine is ready on the day."],
];

const FEATURES = [
  ["fa-location-crosshairs", "Near-me search", "Sort every machine by distance from your own farm location."],
  ["fa-shield-halved", "Secure payments", "Razorpay checkout with server-side signature verification."],
  ["fa-calendar-days", "No double bookings", "Overlapping dates are blocked automatically for every machine."],
  ["fa-star", "Real reviews", "Ratings come only from farmers who finished a completed rental."],
  ["fa-screwdriver-wrench", "Maintained machines", "Service records and due dates are tracked for each machine."],
  ["fa-bell", "Instant updates", "Notifications tell you the moment a booking changes status."],
];

const FAQ = [
  ["How do I rent a machine?", "Create a free account, pick a machine, choose your dates and send a request. Once the owner approves it you pay online and the booking is confirmed."],
  ["What is the security deposit?", "A refundable amount held per machine. It is shown in the price breakdown before you request a booking."],
  ["What if I return a machine late?", "A late fee of 25% of the daily rate per extra day is added automatically when the rental is closed."],
  ["Can I cancel a booking?", "Yes. You can cancel any booking that is pending, approved or confirmed from the My bookings page."],
];

export default function Home() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [cats, setCats] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [faq, setFaq] = useState(0);

  useEffect(() => {
    api("/public/stats/").then(setStats).catch(() => {});
    api("/categories/").then(setCats).catch(() => {});
    api("/equipment/?sort=rating&limit=6").then(setFeatured).catch(() => setFeatured([]));
    api("/public/reviews/?limit=3").then(setReviews).catch(() => {});
  }, []);

  const search = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (cat) p.set("category", cat);
    router.push("/equipment" + (p.toString() ? "?" + p : ""));
  };

  return (
    <div className="space-y-24">
      {/* ---------------- hero ---------------- */}
      <section className="grid items-center gap-10 pt-6 lg:grid-cols-2">
        <div className="animate-fade-up">
          <span className="chip mb-5"><i className="fa-solid fa-sparkles text-lime-300" />Smart farm equipment rental</span>
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Rent the farm machine <span className="gradient-text">you need, when you need it.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-emerald-100/80">
            Tractors, harvesters, rotavators and sprayers from farmers near you. Clear daily prices, secure online payment and bookings that never clash.
          </p>

          <form onSubmit={search} className="glass mt-8 flex flex-col gap-2 p-2.5 sm:flex-row">
            <div className="relative flex-1">
              <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-emerald-100/60" />
              <input className="inp !border-transparent !bg-transparent pl-11" placeholder="Search tractor, harvester…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <select className="inp sm:w-44 !border-transparent !bg-white/10" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">All categories</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.category_name}</option>)}
            </select>
            <button className="btn"><i className="fa-solid fa-arrow-right" />Search</button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-emerald-100/70">
            <span><i className="fa-solid fa-check mr-2 text-lime-300" />No hidden fees</span>
            <span><i className="fa-solid fa-check mr-2 text-lime-300" />Verified owners</span>
            <span><i className="fa-solid fa-check mr-2 text-lime-300" />Pay online securely</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl animate-fade-up [animation-delay:150ms]">
          <div className="glass overflow-hidden p-3">
            <SmartImg slot="hero_img" fallbackSlot="cat_Tractor" icon="fa-tractor" alt="Tractor working in a field" className="h-[26rem] w-full rounded-2xl object-cover" />
          </div>
          <div className="glass-strong absolute -left-4 bottom-10 flex animate-float items-center gap-3 px-4 py-3 sm:-left-8">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-lime-300 text-emerald-950"><i className="fa-solid fa-star" /></span>
            <div><p className="font-display text-xl font-extrabold">{stats?.rating || "4.8"} / 5</p><p className="text-xs text-emerald-100/70">Average rating</p></div>
          </div>
          <div className="glass-strong absolute -right-2 top-8 flex animate-float-slow items-center gap-3 px-4 py-3 sm:-right-6">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-400 text-emerald-950"><i className="fa-solid fa-location-dot" /></span>
            <div><p className="text-sm font-bold">Machines near you</p><p className="text-xs text-emerald-100/70">Sorted by distance</p></div>
          </div>
        </div>
      </section>

      {/* ---------------- live stats ---------------- */}
      <Reveal>
        <section className="glass grid grid-cols-2 gap-6 p-8 md:grid-cols-4">
          {[
            ["fa-tractor", stats?.machines, "Machines listed", ""],
            ["fa-users", stats?.farmers, "Farmers on board", ""],
            ["fa-handshake", stats?.rentals, "Rentals completed", ""],
            ["fa-map-location-dot", stats?.districts, "Districts covered", ""],
          ].map(([ic, v, l]) => (
            <div key={l} className="text-center">
              <i className={`fa-solid ${ic} mb-2 text-xl text-lime-300`} />
              <p className="font-display text-4xl font-extrabold">{v != null ? <CountUp to={v} /> : "–"}</p>
              <p className="text-sm text-emerald-100/70">{l}</p>
            </div>
          ))}
        </section>
      </Reveal>

      {/* ---------------- categories ---------------- */}
      <section>
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div><p className="mb-2 text-sm font-semibold uppercase tracking-widest text-lime-300">Browse</p><h2 className="h-section">Equipment for every job</h2></div>
          <Link href="/equipment" className="btn-glass">View all <i className="fa-solid fa-arrow-right" /></Link>
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {(cats.length ? cats : Object.keys(CATEGORY_ICONS).map((n, i) => ({ id: "", category_name: n, key: i }))).map((c, i) => {
            const m = { icon: catIcon(c.category_name) };
            return (
              <Reveal key={c.category_name} delay={i * 60}>
                <Link href={c.id ? `/equipment?category=${c.id}` : "/equipment"} className="glass glass-hover group relative block h-48 overflow-hidden !p-0">
                  <SmartImg slot={catSlot(c.category_name)} icon={m.icon} alt={c.category_name} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 flex items-center gap-3 p-4">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/20 backdrop-blur"><i className={`fa-solid ${m.icon} text-lime-200`} /></span>
                    <span className="font-display font-bold">{c.category_name}</span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ---------------- featured ---------------- */}
      <section>
        <Reveal className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-lime-300">Top rated</p>
          <h2 className="h-section">Farmers&apos; favourite machines</h2>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured === null && [0, 1, 2].map((i) => <CardSkeleton key={i} />)}
          {featured?.map((e, i) => <Reveal key={e.id} delay={i * 70}><EquipmentCard e={e} /></Reveal>)}
        </div>
        {featured?.length === 0 && <p className="glass p-8 text-center text-emerald-100/70">Could not load machines. Make sure the Django API is running.</p>}
      </section>

      {/* ---------------- how it works ---------------- */}
      <section>
        <Reveal className="mb-10 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-lime-300">Simple process</p>
          <h2 className="h-section">From search to harvest in four steps</h2>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-4">
          {STEPS.map(([ic, t, d], i) => (
            <Reveal key={t} delay={i * 90}>
              <div className="glass glass-hover relative h-full p-6">
                <span className="absolute right-5 top-4 font-display text-5xl font-extrabold text-white/10">{i + 1}</span>
                <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-lime-300 text-xl text-emerald-950"><i className={`fa-solid ${ic}`} /></span>
                <h3 className="font-display text-lg font-bold">{t}</h3>
                <p className="mt-2 text-sm text-emerald-100/70">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- features ---------------- */}
      <section>
        <Reveal className="mb-10 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-lime-300">Why AgriRent</p>
          <h2 className="h-section">Built around how farms really work</h2>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([ic, t, d], i) => (
            <Reveal key={t} delay={i * 60}>
              <div className="glass-soft flex h-full gap-4 p-5 transition hover:bg-white/10">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 text-lime-300"><i className={`fa-solid ${ic}`} /></span>
                <div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-emerald-100/70">{d}</p></div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- testimonials ---------------- */}
      {reviews.length > 0 && (
        <section>
          <Reveal className="mb-10 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-lime-300">Reviews</p>
            <h2 className="h-section">What farmers are saying</h2>
          </Reveal>
          <div className="grid gap-5 md:grid-cols-3">
            {reviews.map((r, i) => (
              <Reveal key={r.id} delay={i * 90}>
                <figure className="glass h-full p-6">
                  <i className="fa-solid fa-quote-left text-2xl text-lime-300/70" />
                  <blockquote className="mt-3 text-emerald-50/90">{r.comment || "Great machine and smooth rental."}</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-lime-300 font-bold text-emerald-950">{initials(r.farmer_name)}</span>
                    <div><p className="text-sm font-semibold">{r.farmer_name}</p><p className="text-xs text-emerald-100/60">{r.equipment_name}</p><Stars value={r.rating} size="text-xs" /></div>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ---------------- CTA ---------------- */}
      <Reveal>
        <section className="glass relative overflow-hidden p-10 text-center sm:p-16">
          <SmartImg slot="cta_img" icon="fa-seedling" className="absolute inset-0 h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/80 via-emerald-900/50 to-emerald-950/80" />
          <div className="relative">
            <h2 className="font-display text-3xl font-extrabold sm:text-5xl">Ready to put a machine to work?</h2>
            <p className="mx-auto mt-4 max-w-xl text-emerald-100/80">Join farmers renting smarter. Create your free account in under a minute.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/register" className="btn"><i className="fa-solid fa-user-plus" />Create free account</Link>
              <Link href="/equipment" className="btn-glass"><i className="fa-solid fa-tractor" />Browse machines</Link>
            </div>
          </div>
        </section>
      </Reveal>

      {/* ---------------- FAQ ---------------- */}
      <section className="mx-auto max-w-3xl">
        <Reveal className="mb-8 text-center"><h2 className="h-section">Quick answers</h2></Reveal>
        <div className="space-y-3">
          {FAQ.map(([q2, a], i) => (
            <div key={q2} className="glass-soft overflow-hidden">
              <button onClick={() => setFaq(faq === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold">
                {q2}<i className={`fa-solid fa-chevron-down text-xs text-lime-300 transition ${faq === i ? "rotate-180" : ""}`} />
              </button>
              {faq === i && <p className="animate-fade-in px-5 pb-5 text-sm text-emerald-100/75">{a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
