"use client";
import { useState } from "react";
import { useRequireUser } from "@/lib/hooks";
import { PageHeader } from "@/components/ui";
import OverviewTab from "@/components/admin/OverviewTab";
import BookingsTab from "@/components/admin/BookingsTab";
import EquipmentTab from "@/components/admin/EquipmentTab";
import FarmersTab from "@/components/admin/FarmersTab";
import MaintenanceTab from "@/components/admin/MaintenanceTab";
import ReportsTab from "@/components/admin/ReportsTab";
import AssetsTab from "@/components/admin/AssetsTab";

const TABS = [
  ["overview", "Overview", "fa-chart-pie", OverviewTab],
  ["bookings", "Bookings", "fa-calendar-check", BookingsTab],
  ["equipment", "Equipment", "fa-tractor", EquipmentTab],
  ["farmers", "Farmers", "fa-users", FarmersTab],
  ["maintenance", "Maintenance", "fa-wrench", MaintenanceTab],
  ["reports", "Reports", "fa-file-lines", ReportsTab],
  ["assets", "Assets", "fa-images", AssetsTab],
];

export default function Admin() {
  const user = useRequireUser("ADMIN");
  const [tab, setTab] = useState("overview");
  if (!user) return null;
  const Active = TABS.find(([k]) => k === tab)[3];

  return (
    <div>
      <PageHeader icon="fa-chart-line" title="Admin dashboard" subtitle="Bookings, fleet, farmers and reports in one place." />
      <div className="glass-soft -mx-1 mb-6 flex gap-1 overflow-x-auto p-1.5">
        {TABS.map(([k, label, ic]) => (
          <button key={k} onClick={() => setTab(k)} className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === k ? "bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 shadow-lg" : "text-emerald-100/80 hover:bg-white/10"}`}>
            <i className={`fa-solid ${ic}`} />{label}
          </button>
        ))}
      </div>
      <Active goTo={setTab} />
    </div>
  );
}
