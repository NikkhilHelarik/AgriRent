"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { fmtDate, inr, todayISO } from "@/lib/format";
import { Empty, Modal, Skeleton, Spinner, StatusBadge } from "@/components/ui";
import { useToast } from "@/components/Providers";

const BLANK = { equipment: "", service_type: "", description: "", cost: "", service_date: todayISO(), next_service_due: "", status: "SCHEDULED" };

export default function MaintenanceTab() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [eq, setEq] = useState([]);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const load = useCallback(() => api("/admin/maintenance/").then(setRows).catch((e) => { toast(e.message, "error"); setRows([]); }), [toast]);
  useEffect(() => { load(); api("/equipment/").then(setEq).catch(() => {}); }, [load]);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try { await api("/admin/maintenance/", { method: "POST", body: form }); toast("Service record added"); setForm(null); load(); }
    catch (x) { toast(x.message, "error"); }
    setBusy(false);
  }

  if (!rows) return <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 !rounded-2xl" />)}</div>;

  return (
    <div>
      <div className="mb-5 flex justify-end"><button className="btn" onClick={() => setForm({ ...BLANK, equipment: eq[0]?.id || "" })}><i className="fa-solid fa-plus" />Add service record</button></div>
      {rows.length === 0 && <Empty icon="fa-wrench" title="No service records yet" />}
      <div className="glass overflow-x-auto !p-0">
        <table className="w-full">
          <thead className="border-b border-white/10"><tr>{["Machine", "Service", "Date", "Next due", "Cost", "Status"].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="td font-semibold">{r.equipment__equipment_name}</td>
                <td className="td">{r.service_type}</td>
                <td className="td">{fmtDate(r.service_date)}</td>
                <td className="td">{fmtDate(r.next_service_due)}</td>
                <td className="td">{inr(r.cost)}</td>
                <td className="td"><StatusBadge status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!form} onClose={() => setForm(null)} title="Add service record">
        {form && (
          <form onSubmit={save} className="space-y-4">
            <div><label className="label">Machine</label><select className="inp" required value={form.equipment} onChange={set("equipment")}>{eq.map((m) => <option key={m.id} value={m.id}>{m.equipment_name}</option>)}</select></div>
            <div><label className="label">Service type</label><input className="inp" required placeholder="Engine oil change" value={form.service_type} onChange={set("service_type")} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label">Service date</label><input className="inp" type="date" required value={form.service_date} onChange={set("service_date")} /></div>
              <div><label className="label">Next due</label><input className="inp" type="date" value={form.next_service_due} onChange={set("next_service_due")} /></div>
              <div><label className="label">Cost (₹)</label><input className="inp" type="number" min="0" value={form.cost} onChange={set("cost")} /></div>
              <div><label className="label">Status</label><select className="inp" value={form.status} onChange={set("status")}><option>SCHEDULED</option><option>DONE</option></select></div>
            </div>
            <div><label className="label">Notes</label><textarea className="inp h-20" value={form.description} onChange={set("description")} /></div>
            <button className="btn w-full" disabled={busy}>{busy ? <Spinner /> : <i className="fa-solid fa-floppy-disk" />}Save record</button>
          </form>
        )}
      </Modal>
    </div>
  );
}
