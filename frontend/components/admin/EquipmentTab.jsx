"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { catIcon, catSlot } from "@/lib/images";
import { inr } from "@/lib/format";
import SmartImg from "@/components/SmartImg";
import ImagePicker from "@/components/admin/ImagePicker";
import { Empty, Modal, Skeleton, Spinner, StatusBadge } from "@/components/ui";
import { useToast } from "@/components/Providers";

const BLANK = {
  equipment_name: "", category: "", brand: "", model: "", manufacturing_year: "", image_url: "", description: "",
  condition_type: "GOOD", availability_status: "AVAILABLE", rental_price_per_hour: "", rental_price_per_day: "",
  security_deposit: "", location_address: "", latitude: "", longitude: "",
};

export default function EquipmentTab() {
  const toast = useToast();
  const [list, setList] = useState(null);
  const [cats, setCats] = useState([]);
  const [q, setQ] = useState("");
  const [form, setForm] = useState(null); // null | object (with id when editing)
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // admin sees INACTIVE machines too, so list via the public endpoint plus a flag-free reload
  const load = useCallback(() => api("/equipment/").then(setList).catch((e) => { toast(e.message, "error"); setList([]); }), [toast]);
  useEffect(() => { load(); api("/categories/").then(setCats).catch(() => {}); }, [load]);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === "" ? null : v]));
    ["description", "brand", "model", "image_url", "location_address"].forEach((k) => { if (body[k] == null) body[k] = ""; });
    if (body.rental_price_per_hour == null) body.rental_price_per_hour = 0;
    if (body.security_deposit == null) body.security_deposit = 0;
    try {
      if (form.id) await api(`/equipment/${form.id}/`, { method: "PUT", body });
      else await api("/equipment/", { method: "POST", body });
      toast(form.id ? "Machine updated" : "Machine added");
      setForm(null); load();
    } catch (x) { toast(x.message, "error"); }
    setBusy(false);
  }

  async function remove(m) {
    if (!confirm(`Delete "${m.equipment_name}"? This also removes its bookings and reviews.`)) return;
    try { await api(`/equipment/${m.id}/`, { method: "DELETE" }); toast("Machine deleted", "info"); load(); }
    catch (x) { toast(x.message, "error"); }
  }

  async function toggle(m) {
    const next = m.availability_status === "INACTIVE" ? "AVAILABLE" : "INACTIVE";
    try { await api(`/equipment/${m.id}/`, { method: "PUT", body: { availability_status: next } }); load(); }
    catch (x) { toast(x.message, "error"); }
  }

  if (!list) return <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 !rounded-2xl" />)}</div>;
  const shown = list.filter((m) => `${m.equipment_name} ${m.brand} ${m.category_name}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-[14rem] flex-1">
          <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-emerald-100/60" />
          <input className="inp pl-11" placeholder="Search equipment" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button className="btn" onClick={() => setForm({ ...BLANK, category: cats[0]?.id || "" })}><i className="fa-solid fa-plus" />Add machine</button>
      </div>

      {shown.length === 0 && <Empty icon="fa-tractor" title="No equipment" />}
      <div className="glass overflow-x-auto !p-0">
        <table className="w-full">
          <thead className="border-b border-white/10"><tr>{["Machine", "Category", "Price / day", "Deposit", "Status", ""].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
          <tbody>
            {shown.map((m) => (
              <tr key={m.id} className="border-b border-white/5 transition hover:bg-white/5">
                <td className="td">
                  <div className="flex items-center gap-3">
                    <SmartImg src={m.image_url} fallbackSlot={catSlot(m.category_name)} icon={catIcon(m.category_name)} className="h-12 w-16 rounded-lg object-cover" />
                    <div><p className="font-semibold">{m.equipment_name}</p><p className="text-xs text-emerald-100/60">{m.equipment_code}</p></div>
                  </div>
                </td>
                <td className="td">{m.category_name}</td>
                <td className="td font-semibold text-lime-200">{inr(m.rental_price_per_day)}</td>
                <td className="td">{inr(m.security_deposit)}</td>
                <td className="td"><StatusBadge status={m.availability_status} /></td>
                <td className="td">
                  <div className="flex gap-2">
                    <button className="btn-glass btn-sm" onClick={() => setForm({ ...BLANK, ...Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v ?? ""])) })} aria-label="Edit"><i className="fa-solid fa-pen" /></button>
                    <button className="btn-glass btn-sm" onClick={() => toggle(m)} aria-label="Toggle visibility"><i className={`fa-solid ${m.availability_status === "INACTIVE" ? "fa-eye" : "fa-eye-slash"}`} /></button>
                    <button className="btn-danger btn-sm" onClick={() => remove(m)} aria-label="Delete"><i className="fa-solid fa-trash" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!form} onClose={() => setForm(null)} wide title={form?.id ? "Edit machine" : "Add machine"}>
        {form && (
          <form onSubmit={save} className="grid max-h-[70vh] gap-4 overflow-y-auto pr-1 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label">Name *</label><input className="inp" required value={form.equipment_name} onChange={set("equipment_name")} /></div>
            <div><label className="label">Category *</label><select className="inp" required value={form.category} onChange={set("category")}>{cats.map((c) => <option key={c.id} value={c.id}>{c.category_name}</option>)}</select></div>
            <div><label className="label">Status</label><select className="inp" value={form.availability_status} onChange={set("availability_status")}>{["AVAILABLE", "BOOKED", "RENTED", "MAINTENANCE", "INACTIVE"].map((s) => <option key={s}>{s}</option>)}</select></div>
            <div><label className="label">Brand</label><input className="inp" value={form.brand} onChange={set("brand")} /></div>
            <div><label className="label">Model</label><input className="inp" value={form.model} onChange={set("model")} /></div>
            <div><label className="label">Year</label><input className="inp" type="number" min="1980" max="2100" value={form.manufacturing_year} onChange={set("manufacturing_year")} /></div>
            <div><label className="label">Condition</label><select className="inp" value={form.condition_type} onChange={set("condition_type")}>{["NEW", "GOOD", "AVERAGE", "NEEDS_REPAIR"].map((s) => <option key={s}>{s}</option>)}</select></div>
            <div><label className="label">Price / day (₹) *</label><input className="inp" type="number" min="0" step="0.01" required value={form.rental_price_per_day} onChange={set("rental_price_per_day")} /></div>
            <div><label className="label">Price / hour (₹)</label><input className="inp" type="number" min="0" step="0.01" value={form.rental_price_per_hour} onChange={set("rental_price_per_hour")} /></div>
            <div><label className="label">Security deposit (₹)</label><input className="inp" type="number" min="0" step="0.01" value={form.security_deposit} onChange={set("security_deposit")} /></div>
            <div><label className="label">Location</label><input className="inp" value={form.location_address} onChange={set("location_address")} /></div>
            <div><label className="label">Latitude</label><input className="inp" type="number" step="0.000001" value={form.latitude} onChange={set("latitude")} /></div>
            <div><label className="label">Longitude</label><input className="inp" type="number" step="0.000001" value={form.longitude} onChange={set("longitude")} /></div>
            <div className="sm:col-span-2"><label className="label">Machine photo</label><ImagePicker value={form.image_url} onChange={(v) => setForm((f) => ({ ...f, image_url: v }))} /></div>
            <div className="sm:col-span-2"><label className="label">Description</label><textarea className="inp h-24" value={form.description} onChange={set("description")} /></div>
            <button className="btn sm:col-span-2 !py-3" disabled={busy}>{busy ? <Spinner /> : <i className="fa-solid fa-floppy-disk" />}Save machine</button>
          </form>
        )}
      </Modal>
    </div>
  );
}
