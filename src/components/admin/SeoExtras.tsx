"use client";
import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { seoLinksNow, seoSpeedNow } from "@/app/admin/seo-actions";
import { fmtInt, fmtWhen, pagePath } from "@/lib/seo/report";
import { GRADE_LABEL, fmtCls, fmtMs, fmtSec, gradeCls, gradeInp, gradeLcp, gradeScore, gradeTbt, speedSort, speedTip, type Grade, type SpeedRow } from "@/lib/seo/speed";
import { offSiteSteps, type LinkRow } from "@/lib/seo/links";
import { COVERAGE_LABEL, MODE_LABEL, coverageText, presenceOf } from "@/lib/presence";
import { toast } from "@/components/admin/Toast";

/**
 * Google por producto · Velocidad, Enlaces y Presencia comercial (adaptado de la Inteligencia SEO de Shopin).
 * Las tablas web_seo_speed y web_seo_links se leen directo con RLS (is_web_editor); medir corre en el servidor.
 */

const SITE = "https://www.prep4sales.com";
const landingOf = (product: string) => `${SITE}/${product}`;

function G({ g, children }: { g: Grade | null; children: React.ReactNode }) {
  return <span className={g ? `seo-g seo-g-${g}` : "seo-g"}>{children}</span>;
}

const missingTable = (m: string) => /does not exist|Could not find|schema cache/i.test(m);

export function SpeedView({ sb, product }: { sb: SupabaseClient; product: string }) {
  const [rows, setRows] = useState<SpeedRow[] | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const { data, error } = await sb.from("web_seo_speed").select("*").eq("product", product).eq("strategy", "mobile");
    if (error) return setErr(missingTable(error.message) ? "Falta aplicar la migración supabase/web_seo_speed_links.sql en la base." : error.message);
    setErr("");
    setRows(speedSort((data ?? []) as SpeedRow[], landingOf(product)));
  }, [sb, product]);
  useEffect(() => {
    load();
  }, [load]);
  const run = async () => {
    setBusy(true);
    try {
      const r = await seoSpeedNow(product);
      toast(r.ok ? `Listo: ${r.line?.measured ?? 0} páginas medidas.` : r.error ?? "No se pudo medir.", r.ok);
    } catch {
      toast("No se pudo medir. Intenta de nuevo.", false);
    }
    setBusy(false);
    load();
  };
  const last = rows?.reduce<string | null>((m, r) => (!m || r.checked_at > m ? r.checked_at : m), null) ?? null;
  return (
    <>
      <div className="adm-sec">
        <div className="seo-head">
          <p className="adm-help">
            Velocidad en celular según PageSpeed Insights de Google: la landing y las 3 páginas del producto con más clics. Se mide sola cada lunes a las 7:00.
            {last ? ` Última medición: ${fmtWhen(last)}.` : ""}
          </p>
          <button className="btn btn-navy btn-sm" onClick={run} disabled={busy}>{busy ? "Midiendo… (hasta 1 minuto)" : "Medir velocidad ahora"}</button>
        </div>
        {err ? <p className="adm-msg err">{err}</p> : null}
        {rows && rows.length === 0 ? <p>Todavía no hay mediciones. Pulsa «Medir velocidad ahora».</p> : null}
      </div>
      {rows?.map((r) => {
        const tip = speedTip(r);
        return (
          <div className="adm-sec" key={r.url}>
            <div className="seo-head">
              <h3 className="seo-cell"><a href={r.url} target="_blank" rel="noreferrer">{pagePath(r.url)}</a></h3>
              {r.score != null ? <G g={gradeScore(r.score)}>{r.score} / 100 · {GRADE_LABEL[gradeScore(r.score)]}</G> : null}
            </div>
            {r.error ? <p className="adm-msg err">La última medición falló ({fmtWhen(r.checked_at)}): {r.error}{r.score != null ? " Se muestran los números anteriores." : ""}</p> : null}
            <div className="seo-kpis">
              <SpeedKpi label="Carga de lo principal (LCP)" value={fmtSec(r.lcp_ms)} g={r.lcp_ms == null ? null : gradeLcp(r.lcp_ms)} help="Bien: hasta 2,5 s" />
              <SpeedKpi label="Saltos al cargar (CLS)" value={fmtCls(r.cls)} g={r.cls == null ? null : gradeCls(Number(r.cls))} help="Bien: hasta 0,1" />
              <SpeedKpi label="Bloqueo del celular (TBT)" value={fmtMs(r.tbt_ms)} g={r.tbt_ms == null ? null : gradeTbt(r.tbt_ms)} help="Bien: hasta 200 ms" />
              <SpeedKpi label="Primer contenido (FCP)" value={fmtSec(r.fcp_ms)} g={null} help="Laboratorio de Google" />
            </div>
            {r.field_lcp_ms != null || r.field_inp_ms != null ? (
              <p className="adm-help">
                Visitas reales (Chrome, últimos 28 días): LCP <G g={r.field_lcp_ms == null ? null : gradeLcp(r.field_lcp_ms)}>{fmtSec(r.field_lcp_ms)}</G>
                {" · "}respuesta al tocar (INP) <G g={r.field_inp_ms == null ? null : gradeInp(r.field_inp_ms)}>{fmtMs(r.field_inp_ms)}</G>
                {r.field_cls != null ? <> · CLS {fmtCls(r.field_cls)}</> : null}
              </p>
            ) : <p className="adm-help">Todavía no hay datos de visitas reales de Chrome para esta página (Google los da cuando hay tráfico suficiente).</p>}
            {tip ? <p><b>Qué arreglar primero:</b> {tip}</p> : null}
          </div>
        );
      })}
      <div className="adm-sec">
        <p className="adm-help">Usa la llave PAGESPEED_API_KEY de Vercel si existe (25.000 mediciones al día); sin ella Google limita mucho las mediciones y pueden fallar.</p>
      </div>
    </>
  );
}

function SpeedKpi({ label, value, g, help }: { label: string; value: string; g: Grade | null; help: string }) {
  return (
    <div className="seo-kpi">
      <span className="l">{label}</span>
      <span className="v">{value}</span>
      <span className="seo-kpi-sub">{g ? <G g={g}>{GRADE_LABEL[g]}</G> : null}{g ? " · " : null}{help}</span>
    </div>
  );
}

export function LinksView({ sb, product, name, recos, reload }: { sb: SupabaseClient; product: string; name: string; recos: Record<string, "done" | "dismissed">; reload: () => void }) {
  const [rows, setRows] = useState<LinkRow[] | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const { data, error } = await sb.from("web_seo_links").select("*").eq("product", product).order("checked_at", { ascending: false }).limit(12);
    if (error) return setErr(missingTable(error.message) ? "Falta aplicar la migración supabase/web_seo_speed_links.sql en la base." : error.message);
    setErr("");
    setRows((data ?? []) as LinkRow[]);
  }, [sb, product]);
  useEffect(() => {
    load();
  }, [load]);
  const run = async () => {
    setBusy(true);
    try {
      const r = await seoLinksNow(product);
      toast(r.ok ? `Bing: ${r.line?.result}` : r.error ?? "No se pudo medir.", r.ok);
    } catch {
      toast("No se pudo medir. Intenta de nuevo.", false);
    }
    setBusy(false);
    load();
  };
  const mark = async (key: string, done: boolean) => {
    const { error } = done
      ? await sb.from("web_seo_recos").upsert({ product, key, state: "done", updated_at: new Date().toISOString() })
      : await sb.from("web_seo_recos").delete().eq("product", product).eq("key", key);
    if (error) toast(error.message, false);
    reload();
  };
  const ok = (rows ?? []).filter((r) => !r.error);
  const cur = ok[0];
  const prev = ok[1];
  const lastErr = rows?.[0]?.error ? rows[0] : null;
  const steps = offSiteSteps(product, name, landingOf(product));
  const doneCount = steps.filter((s) => recos[`off:${s.id}`] === "done").length;
  const diff = (a: number | null | undefined, b: number | null | undefined) => (a == null || b == null || a === b ? null : a > b ? `+${fmtInt(a - b)}` : `−${fmtInt(b - a)}`);
  return (
    <>
      <div className="adm-sec">
        <div className="seo-head">
          <p className="adm-help">Enlaces de otras webs hacia las páginas de {name}, según Bing Webmaster Tools (gratis). Bing ve menos enlaces que Google: sirve para ver la tendencia. Se mide solo cada lunes.</p>
          <button className="btn btn-navy btn-sm" onClick={run} disabled={busy}>{busy ? "Midiendo…" : "Medir enlaces ahora"}</button>
        </div>
        {err ? <p className="adm-msg err">{err}</p> : null}
        {lastErr ? <p className="adm-msg err">La última medición falló ({fmtWhen(lastErr.checked_at)}): {lastErr.error}</p> : null}
        {cur ? (
          <div className="seo-kpis">
            <div className="seo-kpi"><span className="l">Enlaces hacia {name}</span><span className="v">{fmtInt(cur.backlinks ?? 0)}</span><span className="seo-kpi-sub">{diff(cur.backlinks, prev?.backlinks) ? `${diff(cur.backlinks, prev?.backlinks)} desde la medición anterior` : fmtWhen(cur.checked_at)}</span></div>
            <div className="seo-kpi"><span className="l">Webs que enlazan (al menos)</span><span className="v">{fmtInt(cur.referring_domains ?? 0)}</span><span className="seo-kpi-sub">{diff(cur.referring_domains, prev?.referring_domains) ? `${diff(cur.referring_domains, prev?.referring_domains)} desde la medición anterior` : "De las páginas con más enlaces"}</span></div>
          </div>
        ) : !err ? <p>Todavía no hay mediciones. Necesita prep4sales.com en Bing Webmaster Tools y la llave BING_WEBMASTER_API_KEY en Vercel (paso «Bing» de la lista de abajo).</p> : null}
      </div>
      {cur && (cur.top.length || cur.domains.length) ? (
        <div className="adm-sec">
          {cur.top.length ? (
            <>
              <h3>Páginas con más enlaces</h3>
              <ul className="seo-list">{cur.top.map((t) => <li key={t.url}><span className="seo-cell">{pagePath(t.url ?? "")}</span> <b>{fmtInt(t.count ?? 0)}</b></li>)}</ul>
            </>
          ) : null}
          {cur.domains.length ? (
            <>
              <h3>Webs que enlazan</h3>
              <ul className="seo-list">{cur.domains.map((t) => <li key={t.domain}><span className="seo-cell">{t.domain}</span> <b>{fmtInt(t.count ?? 0)}</b></li>)}</ul>
            </>
          ) : null}
        </div>
      ) : null}
      <div className="adm-sec">
        <h3>Fuera de tu web ({doneCount} de {steps.length})</h3>
        <p className="adm-help">Lo que más sube la autoridad de {name} en Google pasa fuera de la web: que otras webs serias hablen del producto y lo enlacen.</p>
        {steps.map((s) => {
          const done = recos[`off:${s.id}`] === "done";
          return (
            <div key={s.id} className={done ? "seo-step done" : "seo-step"}>
              <label className="adm-chk">
                <input type="checkbox" checked={done} onChange={(e) => mark(`off:${s.id}`, e.target.checked)} />
                <b>{s.title}</b>
              </label>
              {!done ? (
                <>
                  <p><b>Por qué:</b> {s.why}</p>
                  <p><b>Cómo:</b> {s.how}{s.href ? <> <a href={s.href} target="_blank" rel="noreferrer">Abrir</a></> : null}</p>
                </>
              ) : null}
            </div>
          );
        })}
      </div>
    </>
  );
}

export function PresenceView({ name, raw, onEdit }: { name: string; raw: unknown; onEdit: () => void }) {
  const p = presenceOf(raw);
  return (
    <div className="adm-sec">
      <h3>Presencia comercial de {name}</h3>
      <p className="adm-help">Le dice a Google cómo vende {name}: decide los datos estructurados de su landing (tipo ProfessionalService de Prep4Sales, sin dirección pública, con la zona que atiende).</p>
      <ul className="seo-list">
        <li><span>Cómo atiende</span> <b>{MODE_LABEL[p.mode]}</b></li>
        <li><span>Cobertura</span> <b>{COVERAGE_LABEL[p.coverage]}: {coverageText(p)}</b></li>
        <li><span>Ciudad base</span> <b>{p.city || "—"}</b></li>
      </ul>
      <p className="adm-help">Se edita en Productos y menú › {name} › Presencia comercial y se publica con el resto del contenido. Para revisar lo que ve Google, prueba la landing en la Prueba de resultados enriquecidos.</p>
      <div className="seo-acts">
        <button className="btn btn-navy btn-sm" onClick={onEdit}>Editar en Productos y menú</button>
        <a className="adm-mini" href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(`${SITE}/${name.toLowerCase()}`)}`} target="_blank" rel="noreferrer">Probar en Google</a>
      </div>
    </div>
  );
}
