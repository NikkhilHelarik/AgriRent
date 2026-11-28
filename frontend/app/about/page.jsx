"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import SmartImg from "@/components/SmartImg";
import { CountUp, PageHeader, Reveal } from "@/components/ui";

const VALUES = [
  ["fa-handshake-angle", "Fair for everyone", "Owners earn from idle machines; farmers pay only for the days they work."],
  ["fa-eye", "Transparent pricing", "Daily rate, 5% tax and a refundable deposit are shown before you ask."],
  ["fa-leaf", "Rooted in farming", "Built for seasons, harvests and the realities of small and mid-size farms."],
];

const FAQ = [
  ["Who can list a machine?", "Machines are listed and verified by the AgriRent admin team so every listing has accurate details, pricing and maintenance records."],
  ["How is the total price calculated?", "Daily rate × number of days, plus 5% tax, plus the refundable security deposit for that machine."],
  ["When do I pay?", "After the owner approves your request. You get a notification and a Pay button appears on your booking."],
  ["How are late returns charged?", "25% of the daily rate for each extra day is added as a penalty when the admin closes the rental."],
  ["Is my payment secure?", "Payments run through Razorpay and every payment signature is verified on the server before a booking is confirmed."],
];

export default function About() {
  const [s, setS] = useState(null);
  const [open, setOpen] = useState(0);
  useEffect(() => { api("/public/stats/").then(setS).catch(() => {}); }, []);

  return (
    <div className="space-y-16">
      <PageHeader icon="fa-circle-info" title="About AgriRent" subtitle="Making farm machinery accessible to every farmer." />

      <section className="grid items-center gap-8 lg:grid-cols-2">
        <Reveal>
          <div className="glass p-3"><SmartImg slot="about_img" icon="fa-tractor" alt="Tractor in a field" className="h-80 w-full rounded-2xl object-cover" /></div>
        </Reveal>
        <Reveal delay={120}>
          <h2 className="h-section">Machines should work, <span className="gradient-text">not sit idle.</span></h2>
          <p className="mt-4 text-emerald-100/80">A tractor or harvester is a big investment, and most small farms only need one for a few days each season. AgriRent connects farmers who need machinery with machines that are available, with clear prices and a booking calendar that prevents clashes.</p>
          <p className="mt-3 text-emerald-100/80">From searching by distance to paying securely and rating the machine afterwards, every step happens in one place.</p>
          <div className="mt-6 flex gap-3"><Link href="/equipment" className="btn">Browse machines</Link><Link href="/contact" className="btn-glass">Get in touch</Link></div>
        </Reveal>
      </section>

      <section className="glass grid grid-cols-2 gap-6 p-8 md:grid-cols-4">
        {[["Machines", s?.machines], ["Farmers", s?.farmers], ["Rentals done", s?.rentals], ["Reviews", s?.reviews]].map(([l, v]) => (
          <div key={l} className="text-center"><p className="font-display text-4xl font-extrabold gradient-text">{v != null ? <CountUp to={v} /> : "–"}</p><p className="text-sm text-emerald-100/70">{l}</p></div>
        ))}
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {VALUES.map(([ic, t, d], i) => (
          <Reveal key={t} delay={i * 90}>
            <div className="glass glass-hover h-full p-7">
              <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-lime-300 text-xl text-emerald-950"><i className={`fa-solid ${ic}`} /></span>
              <h3 className="font-display text-xl font-bold">{t}</h3><p className="mt-2 text-sm text-emerald-100/75">{d}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <section className="mx-auto max-w-3xl">
        <h2 className="h-section mb-6 text-center">Frequently asked questions</h2>
        <div className="space-y-3">
          {FAQ.map(([q, a], i) => (
            <div key={q} className="glass-soft overflow-hidden">
              <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold">{q}<i className={`fa-solid fa-chevron-down text-xs text-lime-300 transition ${open === i ? "rotate-180" : ""}`} /></button>
              {open === i && <p className="animate-fade-in px-5 pb-5 text-sm text-emerald-100/75">{a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
