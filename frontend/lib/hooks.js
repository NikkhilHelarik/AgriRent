"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "./api";

/** undefined = still checking, null = signed out, object = signed in */
export function useUser() {
  const [u, setU] = useState(undefined);
  useEffect(() => { setU(getUser()); }, []);
  return u;
}

/** Redirects to /login (or home for the wrong role). Returns the user once allowed. */
export function useRequireUser(role) {
  const u = useUser();
  const router = useRouter();
  useEffect(() => {
    if (u === undefined) return;
    if (!u) router.replace("/login");
    else if (role && u.role !== role) router.replace("/");
  }, [u, role, router]);
  return u && (!role || u.role === role) ? u : null;
}

export function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}
