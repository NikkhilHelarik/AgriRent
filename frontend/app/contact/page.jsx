"use client";
import { useState } from "react";
import { PageHeader } from "@/components/ui";

// Replace with your real support address.
const SUPPORT_EMAIL = "admin@agrirent.com";

export default function Contact() {
  const [f, setF] = useState({ name: "", email: "", subject: "", message: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  // No mail server is involved: this opens the visitor's own email app with the message filled in.
  const send = (e) => {
    e.preventDefault();
    const body = `${f.message}\n\n— ${f.name} (${f.email})`;
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(f.subject || "AgriRent enquiry")}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader icon="fa-envelope" title="Contact us" subtitle="Questions about a booking or listing a machine? Write to us." />
      <div className="grid gap-6 md:grid-cols-5">
        <div className="space-y-4 md:col-span-2">
          {[
            ["fa-envelope", "Email", SUPPORT_EMAIL],
            ["fa-clock", "Support hours", "Mon – Sat, 9:00 – 18:00 IST"],
            ["fa-location-dot", "Service area", "Solapur & Sangli districts, Maharashtra"],
          ].map(([ic, t, v]) => (
            <div key={t} className="glass flex items-center gap-4 p-5">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-lime-300"><i className={`fa-solid ${ic}`} /></span>
              <div><p className="text-xs uppercase tracking-wide text-emerald-100/60">{t}</p><p className="font-semibold">{v}</p></div>
            </div>
          ))}
        </div>
        <form onSubmit={send} className="glass space-y-4 p-6 sm:p-8 md:col-span-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Your name</label><input className="inp" required value={f.name} onChange={set("name")} /></div>
            <div><label className="label">Your email</label><input className="inp" type="email" required value={f.email} onChange={set("email")} /></div>
          </div>
          <div><label className="label">Subject</label><input className="inp" value={f.subject} onChange={set("subject")} /></div>
          <div><label className="label">Message</label><textarea className="inp h-36" required value={f.message} onChange={set("message")} /></div>
          <button className="btn w-full !py-3"><i className="fa-solid fa-paper-plane" />Open in my email app</button>
        </form>
      </div>
    </div>
  );
}
