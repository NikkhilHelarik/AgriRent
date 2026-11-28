export const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export const fmtDate = (s) => {
  if (!s) return "–";
  const d = new Date(s);
  return isNaN(d) ? String(s) : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

export const daysBetween = (a, b) => {
  if (!a || !b) return 0;
  const n = Math.round((new Date(b) - new Date(a)) / 86400000) + 1;
  return n > 0 ? n : 0;
};

export const timeAgo = (s) => {
  const sec = Math.max(1, Math.round((Date.now() - new Date(s).getTime()) / 1000));
  const t = [[31536000, "y"], [2592000, "mo"], [86400, "d"], [3600, "h"], [60, "m"]];
  for (const [n, u] of t) if (sec >= n) return Math.floor(sec / n) + u + " ago";
  return "just now";
};

export const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "U";
