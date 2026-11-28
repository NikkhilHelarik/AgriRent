"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { setSiteImages } from "@/lib/images";

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

const STYLE = {
  success: ["fa-circle-check", "text-lime-300"],
  error: ["fa-circle-exclamation", "text-rose-300"],
  info: ["fa-circle-info", "text-sky-300"],
};

export default function Providers({ children }) {
  const [list, setList] = useState([]);
  useEffect(() => { api("/public/site-images/").then(setSiteImages).catch(() => {}); }, []);
  const toast = useCallback((message, type = "success") => {
    const id = Math.random().toString(36).slice(2);
    setList((l) => [...l, { id, message, type }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 4200);
  }, []);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,22rem)] flex-col gap-2">
        {list.map((t) => {
          const [icon, color] = STYLE[t.type] || STYLE.info;
          return (
            <div key={t.id} className="glass-strong pointer-events-auto flex animate-pop items-start gap-3 px-4 py-3 text-sm">
              <i className={`fa-solid ${icon} mt-0.5 ${color}`} />
              <p className="flex-1">{t.message}</p>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}
