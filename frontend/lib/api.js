const API = process.env.NEXT_PUBLIC_API || "http://localhost:8000/api";

export const getUser = () => {
  try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
};
export function saveAuth(d) {
  localStorage.setItem("token", d.access);
  localStorage.setItem("user", JSON.stringify(d.user));
}
export function logout() {
  localStorage.clear();
  location.href = "/";
}

const token = () => (typeof window !== "undefined" ? localStorage.getItem("token") : null);

export async function api(path, { method = "GET", body } = {}) {
  const t = token();
  let res;
  try {
    res = await fetch(API + path, {
      method,
      headers: { "Content-Type": "application/json", ...(t ? { Authorization: "Bearer " + t } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the Django API running on port 8000?");
  }
  const data = res.status === 204 ? null : await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && t) { localStorage.clear(); }
    const msg = data?.error || data?.detail || (data && typeof data === "object" ? firstFieldError(data) : "") || "Request failed";
    throw new Error(msg);
  }
  return data;
}

function firstFieldError(d) {
  const k = Object.keys(d)[0];
  if (!k) return "";
  const v = Array.isArray(d[k]) ? d[k][0] : d[k];
  return `${k.replace(/_/g, " ")}: ${v}`;
}

export async function downloadFile(path, filename) {
  const res = await fetch(API + path, { headers: token() ? { Authorization: "Bearer " + token() } : {} });
  if (!res.ok) throw new Error("Download failed");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export { inr } from "./format";

/** Upload an image file (admin only). Returns { url, name, size } where url looks like /media/uploads/xyz.jpg */
export async function uploadImage(file) {
  const fd = new FormData();
  fd.append("file", file);
  let res;
  try {
    res = await fetch(API + "/admin/upload/", { method: "POST", headers: { Authorization: "Bearer " + token() }, body: fd });
  } catch {
    throw new Error("Cannot reach the server. Is the Django API running on port 8000?");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || data?.detail || "Upload failed");
  return data;
}
