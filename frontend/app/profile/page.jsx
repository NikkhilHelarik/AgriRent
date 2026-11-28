"use client";
import { useEffect, useState } from "react";
import { api, getUser } from "@/lib/api";
import { fmtDate, initials } from "@/lib/format";
import { useRequireUser } from "@/lib/hooks";
import { PageHeader, Skeleton, Spinner } from "@/components/ui";
import { useToast } from "@/components/Providers";

export default function Profile() {
  const user = useRequireUser();
  const toast = useToast();
  const [p, setP] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });

  useEffect(() => { if (user) api("/profile/").then(setP).catch((e) => toast(e.message, "error")); }, [user, toast]);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const d = await api("/profile/", { method: "PUT", body: p });
      setP(d);
      const u = getUser();
      localStorage.setItem("user", JSON.stringify({ ...u, name: d.name }));
      toast("Profile updated");
    } catch (x) { toast(x.message, "error"); }
    setBusy(false);
  }

  function loc() {
    if (!navigator.geolocation) return toast("Location is not supported in this browser", "error");
    navigator.geolocation.getCurrentPosition(
      (g) => { setP((s) => ({ ...s, latitude: g.coords.latitude.toFixed(6), longitude: g.coords.longitude.toFixed(6) })); toast("Location captured – press Save"); },
      () => toast("Could not read your location", "error")
    );
  }

  if (!user) return null;
  if (!p) return <div className="mx-auto max-w-4xl space-y-4"><Skeleton className="h-40 w-full !rounded-3xl" /><Skeleton className="h-96 w-full !rounded-3xl" /></div>;
  const farmer = p.role === "FARMER";

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader icon="fa-user" title="My profile" subtitle="Keep your details and farm location up to date." />
      <div className="glass mb-6 flex flex-wrap items-center gap-6 p-6">
        <span className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-emerald-400 to-lime-300 font-display text-3xl font-extrabold text-emerald-950 shadow-glow">{initials(p.name || p.email)}</span>
        <div className="flex-1">
          <h2 className="font-display text-2xl font-bold">{p.name || "Unnamed user"}</h2>
          <p className="text-emerald-100/70">{p.email}</p>
          <div className="mt-2 flex flex-wrap gap-2"><span className="chip"><i className="fa-solid fa-id-badge" />{p.farmer_code || p.code}</span><span className="chip"><i className="fa-solid fa-calendar" />Joined {fmtDate(p.joined)}</span></div>
        </div>
        {farmer && <div className="glass-soft px-6 py-4 text-center"><p className="font-display text-3xl font-extrabold text-lime-200">{p.bookings}</p><p className="text-xs text-emerald-100/70">Bookings</p></div>}
      </div>

      <form onSubmit={save} className="glass space-y-6 p-6 sm:p-8">
        <h3 className="font-display text-xl font-bold"><i className="fa-solid fa-address-card mr-2 text-lime-300" />Account</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Full name</label><input className="inp" value={p.name || ""} onChange={(e) => setP({ ...p, name: e.target.value, full_name: e.target.value })} /></div>
          <div><label className="label">Mobile</label><input className="inp" value={p.mobile || ""} onChange={set("mobile")} /></div>
          <div className="sm:col-span-2"><label className="label">Email (cannot be changed)</label><input className="inp opacity-60" disabled value={p.email} /></div>
        </div>
        {farmer && (
          <>
            <h3 className="font-display text-xl font-bold"><i className="fa-solid fa-wheat-awn mr-2 text-lime-300" />Farm</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Farm name</label><input className="inp" value={p.farm_name || ""} onChange={set("farm_name")} /></div>
              <div><label className="label">Land holding (acres)</label><input className="inp" type="number" step="0.01" min="0" value={p.land_holding_acres ?? ""} onChange={set("land_holding_acres")} /></div>
              <div className="sm:col-span-2"><label className="label">Address</label><input className="inp" value={p.address || ""} onChange={set("address")} /></div>
              <div><label className="label">District</label><input className="inp" value={p.district || ""} onChange={set("district")} /></div>
              <div><label className="label">State</label><input className="inp" value={p.state || ""} onChange={set("state")} /></div>
              <div><label className="label">Pincode</label><input className="inp" value={p.pincode || ""} onChange={set("pincode")} /></div>
              <div className="flex items-end"><button type="button" onClick={loc} className="btn-glass w-full"><i className="fa-solid fa-location-crosshairs" />{p.latitude ? `${p.latitude}, ${p.longitude}` : "Capture my location"}</button></div>
            </div>
          </>
        )}
        <button className="btn !px-8 !py-3" disabled={busy}>{busy ? <Spinner /> : <i className="fa-solid fa-floppy-disk" />}Save changes</button>
      </form>
    </div>
  );
}
