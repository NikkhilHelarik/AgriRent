import Link from "next/link";
import SmartImg from "./SmartImg";
import { Stars, StatusBadge } from "./ui";
import { catIcon, catSlot } from "@/lib/images";
import { inr } from "@/lib/format";

export default function EquipmentCard({ e, list = false }) {
  const meta = { icon: catIcon(e.category_name) };
  return (
    <Link
      href={"/equipment/" + e.id}
      className={`glass glass-hover group flex overflow-hidden p-3 ${list ? "flex-col sm:flex-row sm:items-stretch" : "flex-col"}`}
    >
      <div className={`relative overflow-hidden rounded-2xl ${list ? "h-48 sm:h-auto sm:w-72 sm:shrink-0" : "h-48"}`}>
        <SmartImg
          src={e.image_url}
          fallbackSlot={catSlot(e.category_name)}
          icon={meta.icon}
          alt={e.equipment_name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/70 via-transparent to-transparent" />
        <span className="chip absolute left-3 top-3 !bg-emerald-950/50"><i className={`fa-solid ${meta.icon} text-dark`} />{e.category_name}</span>
        <span className="absolute right-3 top-3"><StatusBadge status={e.availability_status} /></span>
        {e.distance_km != null && (
          <span className="chip absolute bottom-3 left-3 !bg-emerald-950/60"><i className="fa-solid fa-location-dot text-lime-300" />{e.distance_km} km away</span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-bold leading-snug">{e.equipment_name}</h3>
          <div className="shrink-0 text-right">
            <Stars value={e.rating} size="text-xs" />
            <p className="text-[11px] text-emerald-100/60">{e.review_count ? `${e.rating} · ${e.review_count} reviews` : "New listing"}</p>
          </div>
        </div>
        <p className="mt-1 flex items-center gap-2 text-sm text-emerald-100/70">
          <i className="fa-solid fa-location-dot text-xs text-lime-300" />{e.location_address || "Location on request"}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {e.brand && <span className="chip"><i className="fa-solid fa-industry" />{e.brand}</span>}
          {e.manufacturing_year && <span className="chip"><i className="fa-solid fa-calendar" />{e.manufacturing_year}</span>}
          <span className="chip"><i className="fa-solid fa-shield-halved" />{e.condition_type}</span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <p className="font-display text-2xl font-extrabold text-lime-200">{inr(e.rental_price_per_day)}<span className="text-xs font-medium text-emerald-100/60"> / day</span></p>
            <p className="text-xs text-emerald-100/60">{inr(e.rental_price_per_hour)} / hour</p>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 transition group-hover:bg-lime-300 group-hover:text-emerald-950"><i className="fa-solid fa-arrow-right" /></span>
        </div>
      </div>
    </Link>
  );
}
