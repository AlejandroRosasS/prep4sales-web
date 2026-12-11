"use client";
import { useEffect, useState } from "react";

type T = { id: number; text: string; ok: boolean };

/** Aviso flotante y discreto abajo al centro. Se llama desde cualquier parte del panel. */
export function toast(text: string, ok = true) {
  window.dispatchEvent(new CustomEvent<Omit<T, "id">>("adm-toast", { detail: { text, ok } }));
}

export function Toaster() {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    const on = (e: Event) => {
      const { text, ok } = (e as CustomEvent<Omit<T, "id">>).detail;
      const id = Date.now() + Math.random();
      setItems((xs) => [...xs.slice(-2), { id, text, ok }]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), ok ? 3500 : 7000);
    };
    window.addEventListener("adm-toast", on);
    return () => window.removeEventListener("adm-toast", on);
  }, []);
  return (
    <div className="adm-toasts" role="status" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={`adm-toast${t.ok ? "" : " err"}`}>
          <span aria-hidden="true">{t.ok ? "✓" : "!"}</span>
          {t.text}
          <button aria-label="Cerrar aviso" onClick={() => setItems((xs) => xs.filter((x) => x.id !== t.id))}>×</button>
        </div>
      ))}
    </div>
  );
}
