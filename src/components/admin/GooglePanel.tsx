"use client";
import { useState } from "react";
import { googleSetup, type GoogleSetupResult } from "@/app/admin/google-actions";

/** Botón «Configurar Google»: misma cuenta de servicio que Shopin. Usa el ID publicado (G-…). */
export function GooglePanel({ tagId, dirty }: { tagId: string; dirty: boolean }) {
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<GoogleSetupResult | null>(null);
  const run = async () => {
    setBusy(true);
    try {
      setRes(await googleSetup(tagId));
    } catch {
      setRes({ ok: false, email: null, steps: [], error: "No se pudo completar. Intenta de nuevo." });
    }
    setBusy(false);
  };
  return (
    <div className="adm-sec">
      <h2>Configurar Google</h2>
      <p className="adm-help">
        Con la misma cuenta de servicio de Shopin: busca la propiedad de Analytics de tu etiqueta, marca <b>generate_lead</b> (Contacto y «Quiero mi tienda») como evento clave, deja la retención en 14 meses y envía el sitemap a Search Console. Se puede repetir sin riesgo.
      </p>
      {dirty ? <p className="adm-help">Publica primero los cambios de esta pestaña.</p> : null}
      <div>
        <button type="button" className="btn btn-primary" onClick={run} disabled={busy}>{busy ? "Configurando…" : "Configurar Google"}</button>
      </div>
      {res ? (
        <div className="adm-gsteps">
          {res.error ? <p className="adm-gstep bad">{res.error}</p> : null}
          {res.steps.map((s) => (
            <p key={s.label} className={`adm-gstep ${s.ok ? "ok" : "bad"}`}>
              <b>{s.ok ? "✓" : "✗"} {s.label}</b>{s.detail ? ` · ${s.detail}` : ""}
            </p>
          ))}
          {res.email ? <p className="adm-help">Cuenta de servicio: <code>{res.email}</code></p> : null}
          {res.steps.some((s) => s.label === "Evento clave generate_lead" && s.ok) ? (
            <p className="adm-help">
              Para Google Ads: en Ads › Objetivos › Conversiones › Nueva acción › Importar › Google Analytics 4, elige <b>generate_lead</b>. Google no deja hacer este paso por API.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
