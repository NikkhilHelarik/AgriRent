"use client";
import { useState } from "react";
import { api, downloadFile } from "@/lib/api";
import { Empty, Spinner } from "@/components/ui";
import { useToast } from "@/components/Providers";

const REPORTS = [
  ["customers", "Customers", "fa-users"], ["equipment", "Equipment", "fa-tractor"], ["bookings", "Bookings", "fa-calendar-check"],
  ["active", "Active rentals", "fa-play"], ["returns", "Returns", "fa-rotate-left"], ["payments", "Payments", "fa-credit-card"],
  ["maintenance", "Maintenance", "fa-wrench"], ["penalties", "Penalties", "fa-triangle-exclamation"],
];

const head = (k) => k.replace(/__/g, " · ").replace(/_/g, " ");

export default function ReportsTab() {
  const toast = useToast();
  const [name, setName] = useState("");
  const [rows, setRows] = useState(null);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");

  async function open(n) {
    setName(n); setRows(null); setQ(""); setBusy(true);
    try { setRows(await api("/admin/reports/" + n + "/")); } catch (x) { toast(x.message, "error"); setRows([]); }
    setBusy(false);
  }
  async function csv() {
    try { await downloadFile(`/admin/reports/${name}/?download=csv`, `agrirent_${name}.csv`); } catch (x) { toast(x.message, "error"); }
  }

  const shown = (rows || []).filter((r) => !q || Object.values(r).join(" ").toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {REPORTS.map(([k, label, ic]) => (
          <button key={k} onClick={() => open(k)} className={`glass glass-hover flex items-center gap-3 p-4 text-left ${name === k ? "!border-lime-300/60 !bg-white/20" : ""}`}>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-lime-300"><i className={`fa-solid ${ic}`} /></span>
            <span className="text-sm font-semibold">{label}</span>
          </button>
        ))}
      </div>

      {!name && <Empty icon="fa-file-lines" title="Pick a report" text="Choose any report above to view it as a table and export it to CSV." />}
      {busy && <p className="glass p-8 text-center"><Spinner /> Loading report…</p>}
      {rows && name && (
        <div className="glass overflow-hidden !p-0">
          <div className="flex flex-wrap items-center gap-3 border-b border-white/10 p-4">
            <h3 className="mr-auto font-display text-lg font-bold capitalize">{name} report <span className="text-sm font-normal text-emerald-100/60">({shown.length} rows)</span></h3>
            <input className="inp !w-56" placeholder="Filter rows" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="btn btn-sm" onClick={csv} disabled={!rows.length}><i className="fa-solid fa-file-csv" />Export CSV</button>
          </div>
          {rows.length === 0 ? <p className="p-8 text-center text-emerald-100/70">No data for this report yet.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-white/10"><tr>{Object.keys(rows[0]).map((k) => <th key={k} className="th">{head(k)}</th>)}</tr></thead>
                <tbody>
                  {shown.map((r, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/5">{Object.values(r).map((v, j) => <td key={j} className="td">{String(v ?? "–")}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
