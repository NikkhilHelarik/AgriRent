import { useSyncExternalStore } from "react";

// Remote photos come from Unsplash by default. Admin -> Assets lets you replace any of them with an
// uploaded file or another link; those overrides are stored by the API and applied here at runtime.
export const unsplash = (id, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

const API_ORIGIN = (process.env.NEXT_PUBLIC_API || "http://localhost:8000/api").replace(/\/api\/?$/, "");
/** Uploaded files are stored as /media/...; point them at the API server. */
export const resolveImg = (u) => (u && u.startsWith("/media/") ? API_ORIGIN + u : u || "");

export const DEFAULTS = {
  hero_bg: unsplash("1500382017468-9049fed747ef", 2000),
  hero_img: unsplash("1592982537447-7440770cbfc9", 1200),
  cta_img: unsplash("1464226184884-fa280b87c399", 1600),
  auth_img: unsplash("1471193945509-9ad0617afabf", 1200),
  about_img: unsplash("1574323347407-f5e1ad6d020b", 1400),
  "cat_Tractor": unsplash("1592982537447-7440770cbfc9"),
  "cat_Harvester": unsplash("1530267981375-f0de937f5f13"),
  "cat_Rotavator": unsplash("1500382017468-9049fed747ef"),
  "cat_Sprayer": unsplash("1625246333195-78d9c38ad449"),
  "cat_Seed Drill": unsplash("1416879595882-3373a0480b5b"),
  "cat_Water Pump": unsplash("1523348837708-15d4a09cfac2"),
  "cat_Trolley": unsplash("1595508064774-5ff825520bef"),
};

/** Every replaceable site image: [key, label, where it appears] */
export const SLOTS = [
  ["hero_bg", "Page background", "Full-screen photo behind every page"],
  ["hero_img", "Home page main photo", "Big photo next to the headline on the home page"],
  ["cta_img", "Home page bottom banner", "Background of the 'Ready to put a machine to work?' banner"],
  ["auth_img", "Login & Register photo", "Side image on the sign-in and register screens"],
  ["about_img", "About page photo", "Photo at the top of the About page"],
  ["cat_Tractor", "Category: Tractor", "Home tiles + fallback for tractors without a photo"],
  ["cat_Harvester", "Category: Harvester", "Home tiles + fallback for harvesters without a photo"],
  ["cat_Rotavator", "Category: Rotavator", "Home tiles + fallback for rotavators without a photo"],
  ["cat_Sprayer", "Category: Sprayer", "Home tiles + fallback for sprayers without a photo"],
  ["cat_Seed Drill", "Category: Seed Drill", "Home tiles + fallback for seed drills without a photo"],
  ["cat_Water Pump", "Category: Water Pump", "Home tiles + fallback for water pumps without a photo"],
  ["cat_Trolley", "Category: Trolley", "Home tiles + fallback for trolleys without a photo"],
];

let overrides = {};
let version = 0;
const subs = new Set();

export function setSiteImages(o) {
  overrides = o || {};
  version++;
  subs.forEach((f) => f());
}
export const getOverrides = () => overrides;
export const getImg = (key) => resolveImg(overrides[key] || DEFAULTS[key] || "");

/** Call inside a component so it re-renders when site images change. */
export function useSiteImages() {
  return useSyncExternalStore(
    (cb) => { subs.add(cb); return () => subs.delete(cb); },
    () => version,
    () => 0
  );
}

export const CATEGORY_ICONS = {
  Tractor: "fa-tractor", Harvester: "fa-wheat-awn", Rotavator: "fa-gears", Sprayer: "fa-spray-can-sparkles",
  "Seed Drill": "fa-seedling", "Water Pump": "fa-droplet", Trolley: "fa-trailer",
};
export const catIcon = (name) => CATEGORY_ICONS[name] || "fa-screwdriver-wrench";
export const catSlot = (name) => "cat_" + name;
export const catMeta = (name) => ({ icon: catIcon(name), img: getImg(catSlot(name)) });
