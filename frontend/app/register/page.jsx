"use client";
import { useState } from "react";
import Link from "next/link";
import { api, saveAuth } from "@/lib/api";
import SmartImg from "@/components/SmartImg";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/Providers";

export default function Register() {
  const toast = useToast();
  const [f, setF] = useState({ full_name: "", farm_name: "", email: "", mobile: "", address: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [locBusy, setLocBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  function loc() {
    if (!navigator.geolocation) return toast("Location is not supported in this browser", "error");
    setLocBusy(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setF((s) => ({ ...s, latitude: p.coords.latitude.toFixed(6), longitude: p.coords.longitude.toFixed(6) })); setLocBusy(false); toast("Location saved"); },
      () => { setLocBusy(false); toast("Could not read your location", "error"); }
    );
  }

  async function go(e) {
    e.preventDefault();
    setBusy(true);
    try {
      saveAuth(await api("/auth/register/", { method: "POST", body: f }));
      location.href = "/equipment";
    } catch (x) { toast(x.message, "error"); setBusy(false); }
  }

  const strength = Math.min(4, (f.password.length >= 8) + /[A-Z]/.test(f.password) + /\d/.test(f.password) + /[^A-Za-z0-9]/.test(f.password));

  return (
    <div className="glass mx-auto my-6 grid max-w-5xl overflow-hidden !p-0 md:grid-cols-5">
      <div className="relative hidden md:col-span-2 md:block">
        <SmartImg slot="auth_img" icon="fa-seedling" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/40 to-emerald-900/30" />
        <div className="absolute inset-x-8 bottom-8 space-y-3">
          <h2 className="font-display text-2xl font-extrabold">Join the farming community</h2>
          {["Rent machines near your farm", "Pay online, securely", "Track every booking live"].map((t) => (
            <p key={t} className="flex items-center gap-3 text-sm"><i className="fa-solid fa-circle-check text-lime-300" />{t}</p>
          ))}
        </div>
      </div>

      <form onSubmit={go} className="space-y-4 p-8 sm:p-10 md:col-span-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Create your account</h1>
          <p className="mt-1 text-emerald-100/70">It takes less than a minute.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Full name</label><input className="inp" required placeholder="Ramesh Patil" onChange={set("full_name")} /></div>
          <div><label className="label">Farm name</label><input className="inp" placeholder="Patil Farms" onChange={set("farm_name")} /></div>
          <div><label className="label">Email</label><input className="inp" type="email" required placeholder="you@example.com" onChange={set("email")} /></div>
          <div><label className="label">Mobile</label><input className="inp" inputMode="tel" placeholder="98765 00000" onChange={set("mobile")} /></div>
        </div>
        <div><label className="label">Farm address</label><input className="inp" placeholder="Village, taluka, district" onChange={set("address")} /></div>
        <div>
          <label className="label">Password</label>
          <input className="inp" type="password" required minLength={8} placeholder="At least 8 characters" onChange={set("password")} />
          <div className="mt-2 flex gap-1.5">
            {[1, 2, 3, 4].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full transition ${strength >= n ? ["", "bg-rose-400", "bg-amber-400", "bg-lime-300", "bg-emerald-400"][strength] : "bg-white/15"}`} />)}
          </div>
        </div>
        <button type="button" onClick={loc} className="btn-glass w-full">
          {locBusy ? <Spinner /> : <i className="fa-solid fa-location-crosshairs" />}
          {f.latitude ? `Location saved (${f.latitude}, ${f.longitude})` : "Use my location for nearby results"}
        </button>
        <button className="btn w-full !py-3" disabled={busy}>{busy ? <Spinner /> : <i className="fa-solid fa-user-plus" />}Create account</button>
        <p className="text-center text-sm text-emerald-100/70">Already registered? <Link href="/login" className="font-semibold text-lime-200 hover:underline">Sign in</Link></p>
      </form>
    </div>
  );
}
