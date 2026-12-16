"use client";
import { useCallback, useEffect, useState } from "react";
import { bingSetup, bingStatus, type BingSetupResult } from "@/app/admin/bing-actions";
import type { BingState, IndexNowState } from "@/lib/seo/engines";
import { fmtWhen } from "@/lib/seo/report";

/**
 * Bloque «Bing, ChatGPT y Copilot» de /admin › SEO y Google: botón «Configurar Bing automáticamente» y
 * tres líneas de estado (verificación, sitemap y páginas, IndexNow). `onCode` avisa al editor del código
 * msvalidate.01 que se guardó, para que una publicación posterior no lo borre.
 */
export function BingPanel({ onCode }: { onCode: (code: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<BingSetupResult | null>(null);
  const [bing, setBing] = useState<BingState | null>(null);
  const [inow, setInow] = useState<IndexNowState | null>(null);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    try {
      const s = await bingStatus();
      if (!s.ok) return setErr(s.error ?? "No se pudo leer el estado.");
      setErr("");
      setBing(s.bing ?? null);
      setInow(s.indexnow ?? null);
    } catch {
      setErr("No se pudo leer el estado.");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const run = async () => {
    setBusy(true);
    try {
      const r = await bingSetup();
      setRes(r);
      if (r.code) onCode(r.code);
      if (r.state) setBing(r.state);
      await load();
    } catch {
      setRes({ ok: false, steps: [], error: "No se pudo completar. Intenta de nuevo." });
    }
    setBusy(false);
  };

  const verified = bing?.verified === true;
  const lines = [
    {
      ok: verified,
      label: "Sitio verificado en Bing",
      detail: verified
        ? bing?.verifiedAt ? `desde el ${fmtWhen(bing.verifiedAt)}` : "sí"
        : bing?.waitingMeta ? "esperando que la web muestre el código; toca el botón otra vez" : "todavía no; toca «Configurar Bing automáticamente»",
    },
    {
      ok: Boolean(bing?.sitemapAt && bing?.urlsAt),
      label: "Sitemap y páginas enviados",
      detail: bing?.sitemapAt || bing?.urlsAt
        ? [bing?.sitemapAt ? `sitemap el ${fmtWhen(bing.sitemapAt)}` : "sitemap pendiente", bing?.urlsAt ? `${bing.urlsSent ?? 0} páginas el ${fmtWhen(bing.urlsAt)}` : "páginas pendientes"].join(" · ")
        : "todavía no (se envían cuando el sitio está verificado)",
    },
    {
      ok: Boolean(inow?.lastSentAt) && !inow?.error,
      label: "IndexNow avisando cambios",
      detail: inow?.error
        ? `error: ${inow.error}${inow.checkedAt ? ` (${fmtWhen(inow.checkedAt)})` : ""}`
        : inow?.lastSentAt
          ? `último envío el ${fmtWhen(inow.lastSentAt)} (${inow.sent ?? 0} páginas)${inow.checkedAt && inow.checkedAt !== inow.lastSentAt ? ` · revisado ${fmtWhen(inow.checkedAt)}` : ""}`
          : "todavía no corre (revisa cada hora)",
    },
  ];

  return (
    <div className="adm-sec">
      <h2>Bing, ChatGPT y Copilot</h2>
      <p className="adm-help">ChatGPT y Copilot buscan en la web con el índice de Bing, así que estar en Bing ayuda a que te recomienden.</p>
      {err ? <p className="adm-msg err">{err}</p> : null}
      <div className="adm-gsteps">
        {lines.map((l) => (
          <p key={l.label} className={`adm-gstep ${l.ok ? "ok" : "bad"}`}>
            <b>{l.ok ? "✓" : "✗"} {l.label}</b> · {l.detail}
          </p>
        ))}
      </div>
      <div>
        <button type="button" className="btn btn-primary" onClick={run} disabled={busy}>{busy ? "Configurando…" : "Configurar Bing automáticamente"}</button>
      </div>
      {res ? (
        // Arriba está el estado; aquí solo lo que falló en este toque, o una línea si todo salió bien.
        <div className="adm-gsteps">
          {res.error ? <p className="adm-gstep bad">{res.error}</p> : null}
          {res.ok ? (
            <p className="adm-gstep ok"><b>✓ Listo.</b> {res.steps.at(-1)?.detail ?? ""}</p>
          ) : (
            res.steps.filter((s) => !s.ok).map((s) => (
              <p key={s.label} className="adm-gstep bad">
                <b>✗ {s.label}</b>{s.detail ? ` · ${s.detail}` : ""}
              </p>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
