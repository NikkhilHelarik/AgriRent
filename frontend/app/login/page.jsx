"use client";
import { useState } from "react";
import Link from "next/link";
import { api, saveAuth } from "@/lib/api";
import SmartImg from "@/components/SmartImg";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/Providers";

export default function Login() {
  const toast = useToast();
  const [f, setF] = useState({ identifier: "", password: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  async function go(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const d = await api("/auth/login/", { method: "POST", body: f });
      saveAuth(d);
      location.href = d.user.role === "ADMIN" ? "/admin" : "/equipment";
    } catch (x) { toast(x.message, "error"); setBusy(false); }
  }

  return (
    <div className="glass mx-auto my-6 grid max-w-5xl overflow-hidden !p-0 md:grid-cols-2">
      <form onSubmit={go} className="space-y-5 p-8 sm:p-12">
        <div>
          <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-lime-300 text-xl text-emerald-950"><i className="fa-solid fa-right-to-bracket" /></span>
          <h1 className="font-display text-3xl font-extrabold">Welcome back</h1>
          <p className="mt-1 text-emerald-100/70">Sign in to manage your bookings.</p>
        </div>
        <div>
          <label className="label">Email or phone</label>
          <div className="relative"><i className="fa-solid fa-user absolute left-4 top-1/2 -translate-y-1/2 text-emerald-100/50" /><input className="inp pl-11" required autoComplete="username" placeholder="you@example.com" value={f.identifier} onChange={(e) => setF({ ...f, identifier: e.target.value })} /></div>
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <i className="fa-solid fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-emerald-100/50" />
            <input className="inp px-11" required autoComplete="current-password" type={show ? "text" : "password"} placeholder="••••••••" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-100/60 hover:text-white" aria-label="Show password"><i className={`fa-solid ${show ? "fa-eye-slash" : "fa-eye"}`} /></button>
          </div>
        </div>
        <button className="btn w-full !py-3" disabled={busy}>{busy ? <Spinner /> : <i className="fa-solid fa-arrow-right" />}Sign in</button>

        <div className="glass-soft p-4 text-xs text-emerald-100/70">
          
 
        </div>
        <p className="text-center text-sm text-emerald-100/70">New here? <Link href="/register" className="font-semibold text-lime-200 hover:underline">Create an account</Link></p>
      </form>
      <div className="relative hidden md:block">
        <SmartImg slot="auth_img" icon="fa-wheat-awn" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/30 to-emerald-900/20" />
        <div className="glass-strong absolute bottom-8 left-8 right-8 p-6">
          <i className="fa-solid fa-quote-left text-lime-300" />
          <p className="mt-2 font-medium">Booked a harvester for the weekend in two minutes. The owner approved the same day.</p>
          <p className="mt-3 text-sm text-emerald-100/70">— A farmer using AgriRent</p>
        </div>
      </div>
    </div>
  );
}
