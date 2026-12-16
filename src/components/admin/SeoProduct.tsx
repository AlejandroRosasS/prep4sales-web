"use client";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { seoGaProperties, seoSyncNow } from "@/app/admin/seo-actions";
import { INSIGHT_LABEL, seoInsights, type EditTab, type Insight } from "@/lib/seo/insights";
import {
  CHANNEL_LABEL,
  MATCH_LABEL,
  PERIODS,
  PRELIM_DAYS,
  PRIORITY_LABEL,
  ctr,
  delta,
  fmtDay,
  fmtInt,
  fmtPct,
  fmtPos,
  fmtWhen,
  gaReportFrom,
  normPhrase,
  pagePath,
  posDelta,
  reportFrom,
  topBuckets,
  type GaReport,
  type KeywordRow,
  type ProductState,
  type SeoReport,
} from "@/lib/seo/report";
import { toast } from "@/components/admin/Toast";
import { LinksView, PresenceView, SpeedView } from "@/components/admin/SeoExtras";

/**
 * Google por producto (/admin › Google › Qoti | Shopin). Las vistas de la Inteligencia SEO de Shopin
 * (Resumen, Palabras clave, Qué mejorar, Resultados de GA4) más los ajustes de cada producto. Aquí no hay
 * tenant ni planes: se ve todo, como el SuperAdmin de Shopin. Cada producto tiene sus datos, sus palabras
 * clave y su propiedad de GA4.
 */

type View = "resumen" | "kw" | "mejorar" | "ga" | "velocidad" | "enlaces" | "presencia" | "ajustes";
const VIEWS: [View, string][] = [
  ["resumen", "Resumen"], ["kw", "Palabras clave"], ["mejorar", "Qué mejorar"], ["ga", "Visitas y leads (GA4)"],
  ["velocidad", "Velocidad"], ["enlaces", "Enlaces"], ["presencia", "Presencia comercial"], ["ajustes", "Ajustes"],
];
/** Vistas que no dependen del período elegido. */
const NO_PERIOD: View[] = ["ajustes", "kw", "velocidad", "enlaces", "presencia"];

export function SeoProduct({ sb, product, presence, onEdit }: { sb: SupabaseClient; product: string; presence: unknown; onEdit: (tab: "seo" | "lqoti" | "lshopin" | "textos" | "productos") => void }) {
  const [view, setView] = useState<View>("resumen");
  const [days, setDays] = useState(28);
  const [r, setR] = useState<SeoReport | null>(null);
  const [ga, setGa] = useState<GaReport | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [a, b] = await Promise.all([sb.rpc("web_seo_report", { p_product: product, n_days: days }), sb.rpc("web_seo_ga_report", { p_product: product, n_days: days })]);
    setLoading(false);
    if (a.error) return setErr(/does not exist|Could not find/i.test(a.error.message) ? "Falta aplicar la migración supabase/web_seo.sql en la base." : a.error.message);
    setErr("");
    setR(reportFrom(a.data));
    setGa(gaReportFrom(b.data));
  }, [sb, product, days]);

  useEffect(() => {
    load();
  }, [load]);

  const sync = async () => {
    setSyncing(true);
    try {
      const res = await seoSyncNow(product);
      if (res.error) toast(res.error, false);
      else for (const l of res.lines) toast(`Search Console: ${l.gsc} GA4: ${l.ga}`, l.ok);
    } catch {
      toast("No se pudo sincronizar. Intenta de nuevo.", false);
    }
    setSyncing(false);
    load();
  };

  const insights = useMemo(() => (r ? seoInsights(r) : []), [r]);
  const open = insights.filter((i) => !r?.recos[i.key]);
  const edit = (t: EditTab) => {
    if (t === "kw" || t === "resumen") setView(t);
    else onEdit(t);
  };

  const p = r?.product;
  return (
    <div className="seo">
      <div className="adm-sec">
        <div className="seo-head">
          <div>
            <h2>{p?.name ?? product} en Google</h2>
            <p className="adm-help">Solo las páginas de {p?.name ?? product}: {describeRegex(p?.page_regex)}. Se actualiza sola cada mañana; el botón trae lo último ahora.</p>
          </div>
          <button className="btn btn-navy btn-sm" onClick={sync} disabled={syncing}>{syncing ? "Sincronizando… (puede tardar)" : "Sincronizar ahora"}</button>
        </div>
        <nav className="seo-tabs" aria-label="Vistas">
          {VIEWS.map(([k, l]) => (
            <button key={k} aria-pressed={view === k} onClick={() => setView(k)}>
              {l}
              {k === "mejorar" && open.length ? <span className="ct">{open.length}</span> : null}
            </button>
          ))}
        </nav>
        {!NO_PERIOD.includes(view) ? (
          <div className="seo-seg" role="group" aria-label="Período">
            {PERIODS.map((x) => (
              <button key={x.days} aria-pressed={days === x.days} onClick={() => setDays(x.days)}>{x.label}</button>
            ))}
          </div>
        ) : null}
      </div>

      {err ? <p className="adm-msg err">{err}</p> : null}
      {loading && !r ? <p className="muted">Cargando…</p> : null}
      {r && view === "resumen" ? <Summary r={r} onKw={() => setView("kw")} /> : null}
      {r && view === "kw" ? <Keywords sb={sb} r={r} product={product} reload={load} /> : null}
      {r && view === "mejorar" ? <Improve sb={sb} r={r} product={product} insights={insights} reload={load} onEdit={edit} /> : null}
      {view === "ga" ? <GaView ga={ga} p={p ?? null} onSettings={() => setView("ajustes")} /> : null}
      {view === "velocidad" ? <SpeedView sb={sb} product={product} /> : null}
      {r && view === "enlaces" ? <LinksView sb={sb} product={product} name={p?.name ?? product} recos={r.recos} reload={load} /> : null}
      {view === "presencia" ? <PresenceView name={p?.name ?? product} raw={presence} onEdit={() => onEdit("productos")} /> : null}
      {p && view === "ajustes" ? <Settings sb={sb} p={p} reload={load} /> : null}
    </div>
  );
}

function describeRegex(re?: string) {
  if (!re) return "…";
  const m = re.match(/\(([a-z]+)\\\.prep4sales\\\.com\|\(www\\\.\)\?prep4sales\\\.com\/([a-z]+)\)/);
  return m ? `www.prep4sales.com/${m[2]} y ${m[1]}.prep4sales.com` : `las URLs que cumplen ${re}`;
}

function addDays(ymd: string, n: number) {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function Delta({ d }: { d: { text: string; good: boolean | null } | null }) {
  if (!d) return null;
  return <span className={d.good == null ? "seo-d" : d.good ? "seo-d up" : "seo-d down"}>{d.text}</span>;
}

function Kpi({ label, value, d, sub }: { label: string; value: string; d?: { text: string; good: boolean | null } | null; sub?: ReactNode }) {
  return (
    <div className="seo-kpi">
      <span className="l">{label}</span>
      <span className="v">{value}</span>
      {d || sub ? <span className="seo-kpi-sub">{d ? <><Delta d={d} /> vs. período anterior</> : null}{d && sub ? " · " : null}{sub}</span> : null}
    </div>
  );
}

function Status({ p, to }: { p: ProductState | null; to: string }) {
  if (!p || p.status === "pending") return <p className="adm-msg seo-info">Todavía no hay datos de Search Console. Pulsa «Sincronizar ahora» o espera a la sincronización de la mañana: trae hasta 16 meses de historia.</p>;
  if (p.status === "no_access") return <p className="adm-msg err">{p.last_error}</p>;
  return (
    <>
      {p.status === "error" ? <p className="adm-msg err">La última sincronización falló ({fmtWhen(p.last_sync_at)}): {p.last_error}. Lo ya guardado sigue aquí.</p> : null}
      <p className="adm-help">
        Search Console{p.site_url ? ` (${p.site_url.replace(/^sc-domain:/, "")})` : ""} hasta el {fmtDay(p.data_until ?? to, true)} · actualizado {fmtWhen(p.last_sync_at)}. Los últimos {PRELIM_DAYS} días son preliminares: Google los corrige.
        {p.data_from && p.data_until && p.data_from > addDays(p.data_until, -480) ? ` Seguimos cargando la historia (va desde el ${fmtDay(p.data_from, true)}).` : ""}
      </p>
    </>
  );
}

type Pt = { day: string; v: number };
function DailyChart({ label, points, from, to, color, prelimFrom }: { label: string; points: Pt[]; from: string; to: string; color: string; prelimFrom?: string }) {
  const by = new Map(points.map((x) => [x.day, x.v]));
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  const vals = days.map((d) => by.get(d) ?? 0);
  const max = Math.max(1, ...vals);
  const W = 640, H = 140, L = 36, B = 22, T = 8;
  const x = (i: number) => L + (days.length > 1 ? (i / (days.length - 1)) * (W - L - 8) : (W - L) / 2);
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const pf = prelimFrom ?? addDays(to, 1);
  const solid = days.map((d, i) => ({ d, i })).filter(({ d }) => d < pf);
  const pre = days.map((d, i) => ({ d, i })).filter(({ d }) => d >= addDays(pf, -1));
  const path = (pts: { i: number }[]) => pts.map((q, k) => `${k ? "L" : "M"}${x(q.i).toFixed(1)},${y(vals[q.i]).toFixed(1)}`).join(" ");
  const total = vals.reduce((a, b) => a + b, 0);
  return (
    <figure className="seo-chart">
      <figcaption><b>{label} por día</b><span>Total {fmtInt(total)}</span></figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${label} por día del ${fmtDay(from)} al ${fmtDay(to)}: total ${fmtInt(total)}.`}>
        {[0, Math.round(max / 2), max].map((t) => (
          <g key={t}>
            <line x1={L} x2={W - 8} y1={y(t)} y2={y(t)} stroke="#e3e0e0" />
            <text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#4D6A8D">{fmtInt(t)}</text>
          </g>
        ))}
        {solid.length > 1 ? <path d={path(solid)} fill="none" stroke={color} strokeWidth={2} /> : null}
        {pre.length > 1 ? <path d={path(pre)} fill="none" stroke={color} strokeWidth={2} strokeDasharray="4 4" opacity={0.7} /> : null}
        <text x={L} y={H - 4} fontSize={11} fill="#4D6A8D">{fmtDay(from)}</text>
        <text x={W - 8} y={H - 4} fontSize={11} fill="#4D6A8D" textAnchor="end">{fmtDay(to)}</text>
      </svg>
    </figure>
  );
}

function Summary({ r, onKw }: { r: SeoReport; onKw: () => void }) {
  const t = r.totals;
  const k = topBuckets(r.keywords);
  const newQ = r.queries.filter((q) => q.first_day && q.first_day >= r.from);
  const b = r.brand;
  const prelimFrom = addDays(r.to, -(PRELIM_DAYS - 1));
  const hasData = t.impressions > 0 || r.series.length > 0;
  return (
    <>
      <div className="adm-sec">
        <Status p={r.product} to={r.to} />
        <p className="adm-help">Del {fmtDay(r.from, true)} al {fmtDay(r.to, true)}, comparado con el {fmtDay(r.prev_from)} al {fmtDay(r.prev_to, true)}.{r.history_from && r.history_from > r.from ? ` Solo hay datos desde el ${fmtDay(r.history_from, true)}.` : ""}</p>
        {!hasData ? <p>Google todavía no registra búsquedas que muestren estas páginas en el período. Con páginas nuevas es normal: suele tomar semanas.</p> : (
          <div className="seo-kpis">
            <Kpi label="Veces que Google lo mostró" value={fmtInt(t.impressions)} d={delta(t.impressions, t.prev_impressions)} />
            <Kpi label="Visitas desde Google (clics)" value={fmtInt(t.clicks)} d={delta(t.clicks, t.prev_clicks)} />
            <Kpi label="CTR (clics / veces mostrado)" value={fmtPct(ctr(t.clicks, t.impressions))} sub={t.prev_impressions ? `antes ${fmtPct(ctr(t.prev_clicks, t.prev_impressions))}` : undefined} />
            <Kpi label="Posición media" value={fmtPos(t.position)} d={posDelta(t.position, t.prev_position)} sub="más bajo es mejor" />
            <Kpi label="Búsquedas distintas" value={fmtInt(r.query_count)} sub={newQ.length ? `${newQ.length} nuevas en el período` : undefined} />
            <Kpi label="Palabras clave con datos" value={`${k.withImpr} de ${k.active}`} sub={k.active ? `Top 3: ${k.top3} · Top 10: ${k.top10} · Top 20: ${k.top20}` : <button className="seo-link" onClick={onKw}>Agrega palabras clave</button>} />
          </div>
        )}
      </div>
      {hasData ? (
        <>
          <div className="adm-sec">
            <DailyChart label="Veces mostrado" points={r.series.map((x) => ({ day: x.day, v: x.impressions }))} from={r.from} to={r.to} color="#2BC3F9" prelimFrom={prelimFrom} />
            <DailyChart label="Clics" points={r.series.map((x) => ({ day: x.day, v: x.clicks }))} from={r.from} to={r.to} color="#002A5C" prelimFrom={prelimFrom} />
            <p className="adm-help">La línea punteada son días preliminares.</p>
          </div>
          <div className="adm-sec">
            <h3>¿Te encuentran quienes aún no te conocen?</h3>
            {b.has_brand_group ? (
              <p>{fmtInt(b.generic_impressions)} veces por búsquedas genéricas ({fmtInt(b.generic_clicks)} clics) y {fmtInt(b.impressions)} por búsquedas de la marca ({fmtInt(b.clicks)} clics).{b.generic_impressions + b.impressions > 0 ? ` Las genéricas son el ${Math.round((b.generic_impressions / (b.generic_impressions + b.impressions)) * 100)}%.` : ""}</p>
            ) : (
              <p className="adm-help">Crea en Palabras clave un grupo marcado como «Marca» (el nombre del producto y cómo lo escriben) para separar a quien ya te busca de quien te descubre.</p>
            )}
          </div>
          <Table title="Páginas con más visibilidad" head={["Página", "Veces", "Clics", "CTR", "Posición"]} rows={r.pages.slice(0, 20).map((x) => [
            <span key="p" className="seo-cell"><a href={x.page} target="_blank" rel="noreferrer">{pagePath(x.page)}</a><Delta d={delta(x.impressions, x.prev_impressions)} /></span>,
            fmtInt(x.impressions), fmtInt(x.clicks), fmtPct(ctr(x.clicks, x.impressions)), fmtPos(x.position),
          ])} />
          <Table title="Qué buscaron para encontrarte" head={["Búsqueda", "Veces", "Clics", "CTR", "Posición"]} foot="Google oculta las búsquedas muy poco frecuentes: por eso esta lista suma menos que el total. La posición es un promedio del período." rows={r.queries.slice(0, 50).map((q) => [
            <span key="q" className="seo-cell"><b>{q.query}</b>{q.first_day && q.first_day >= r.from ? <span className="adm-badge st-nuevo">Nueva</span> : <Delta d={delta(q.impressions, q.prev_impressions)} />}{!q.targeted ? <span className="adm-tag">No está en tus palabras</span> : null}</span>,
            fmtInt(q.impressions), fmtInt(q.clicks), fmtPct(ctr(q.clicks, q.impressions)), fmtPos(q.position),
          ])} />
        </>
      ) : null}
    </>
  );
}

function Table({ title, head, rows, foot }: { title: string; head: string[]; rows: ReactNode[][]; foot?: string }) {
  return (
    <div className="adm-sec">
      <h3>{title}</h3>
      {rows.length === 0 ? <p className="adm-help">Sin datos en el período.</p> : (
        <div className="seo-table" role="table">
          <div className="seo-tr head" role="row">{head.map((h) => <span key={h} role="columnheader">{h}</span>)}</div>
          {rows.map((row, i) => <div className="seo-tr" role="row" key={i}>{row.map((c, j) => <span key={j} role="cell">{c}</span>)}</div>)}
        </div>
      )}
      {foot ? <p className="adm-help">{foot}</p> : null}
    </div>
  );
}

function Keywords({ sb, r, product, reload }: { sb: SupabaseClient; r: SeoReport; product: string; reload: () => void }) {
  const [busy, setBusy] = useState(false);
  const [group, setGroup] = useState("");
  const add = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const phrases = String(fd.get("phrase") ?? "").split(/[\n,]/).map((s) => s.trim()).filter(Boolean);
    if (!phrases.length) return;
    const have = new Set(r.keywords.map((k) => normPhrase(k.phrase)));
    const rows = phrases.filter((ph) => !have.has(normPhrase(ph))).map((ph) => ({
      product,
      phrase: ph.slice(0, 120),
      match: String(fd.get("match")) === "exact" ? "exact" : "contains",
      priority: Number(fd.get("priority")) || 2,
      group_id: group || null,
      target_url: String(fd.get("target") ?? "").trim() || null,
    }));
    if (!rows.length) return toast("Esas palabras ya estaban.", false);
    setBusy(true);
    const { error } = await sb.from("web_seo_keywords").insert(rows);
    setBusy(false);
    if (error) return toast(`No se pudo agregar: ${error.message}`, false);
    form.reset();
    toast(`${rows.length} ${rows.length === 1 ? "palabra agregada" : "palabras agregadas"}.`, true);
    reload();
  };
  const newGroup = async () => {
    const name = prompt("Nombre del grupo (p. ej. «Marca», «Cotizador», «CRM»)")?.trim();
    if (!name) return;
    const brand = confirm("¿Es un grupo de búsquedas de la MARCA (el nombre del producto)? Aceptar = sí.");
    const { data, error } = await sb.from("web_seo_keyword_groups").insert({ product, name: name.slice(0, 60), is_brand: brand, sort: r.groups.length }).select("id").single();
    if (error) return toast(`No se pudo crear: ${error.message}`, false);
    setGroup((data as { id: string }).id);
    reload();
  };
  const update = async (k: KeywordRow, patch: Partial<Pick<KeywordRow, "active" | "priority">>) => {
    const { error } = await sb.from("web_seo_keywords").update(patch).eq("id", k.id);
    if (error) toast(error.message, false);
    reload();
  };
  const remove = async (k: KeywordRow) => {
    if (!confirm(`¿Quitar «${k.phrase}»?`)) return;
    const { error } = await sb.from("web_seo_keywords").delete().eq("id", k.id);
    if (error) toast(error.message, false);
    reload();
  };
  const groups = [...new Map(r.keywords.map((k) => [k.group_id ?? "", k.group ?? "Sin grupo"])).entries()];
  const suggestions = r.queries.filter((q) => !q.targeted && q.impressions >= 5).slice(0, 12);
  return (
    <>
      <form className="adm-sec" onSubmit={add}>
        <h3>Agregar palabras clave</h3>
        <p className="adm-help">Las búsquedas que quieres ganar con este producto. Varias a la vez: una por línea o separadas por coma.</p>
        <textarea name="phrase" rows={3} placeholder={"software de cotizaciones\ncotizador para ventas"} required />
        <div className="seo-form">
          <label>Coincidencia<select name="match" defaultValue="contains"><option value="contains">Contiene</option><option value="exact">Exacta</option></select></label>
          <label>Prioridad<select name="priority" defaultValue="2"><option value="1">Alta</option><option value="2">Media</option><option value="3">Baja</option></select></label>
          <label>Grupo<select value={group} onChange={(e) => setGroup(e.target.value)}><option value="">Sin grupo</option>{r.groups.map((g) => <option key={g.id} value={g.id}>{g.name}{g.is_brand ? " (marca)" : ""}</option>)}</select></label>
          <label>Página objetivo (opcional)<input name="target" placeholder="https://www.prep4sales.com/..." /></label>
        </div>
        <div className="adm-row"><span /><button type="button" className="adm-mini" onClick={newGroup}>Nuevo grupo</button><button className="btn btn-navy btn-sm" disabled={busy}>Agregar</button></div>
        {suggestions.length ? (
          <div className="seo-sugg">
            <span className="adm-help">Búsquedas reales que aún no sigues:</span>
            {suggestions.map((q) => (
              <button type="button" key={q.query} className="adm-mini" onClick={async () => {
                const { error } = await sb.from("web_seo_keywords").insert({ product, phrase: q.query.slice(0, 120), group_id: group || null });
                if (error) toast(error.message, false);
                reload();
              }}>+ {q.query}</button>
            ))}
          </div>
        ) : null}
      </form>
      {r.keywords.length === 0 ? <div className="adm-sec"><p className="adm-help">Todavía no hay palabras clave para este producto.</p></div> : groups.map(([gid, gname]) => {
        const g = r.groups.find((x) => x.id === gid);
        return (
          <div className="adm-sec" key={gid}>
            <div className="seo-head"><h3>{gname}{g?.is_brand ? " · Marca" : ""}</h3>{g ? <span className="adm-help">{fmtInt(g.impressions)} veces · {fmtInt(g.clicks)} clics · posición {fmtPos(g.position)} <Delta d={delta(g.impressions, g.prev_impressions)} /></span> : null}</div>
            <div className="seo-table kw" role="table">
              <div className="seo-tr head" role="row"><span>Palabra clave</span><span>Posición</span><span>Veces</span><span>Clics</span><span>Página que muestra Google</span></div>
              {r.keywords.filter((k) => (k.group_id ?? "") === gid).map((k) => {
                const wrong = k.target_url && k.page && pagePath(k.target_url) !== pagePath(k.page);
                return (
                  <div className="seo-tr" role="row" key={k.id} style={{ opacity: k.active ? 1 : 0.55 }}>
                    <span className="seo-cell">
                      <b>{k.phrase}</b>
                      <span className="adm-help">{PRIORITY_LABEL[k.priority]} · {MATCH_LABEL[k.match]}{k.active ? "" : " · Pausada"} · {k.first_day ? `vista desde el ${fmtDay(k.first_day, true)}` : "Google aún no la registra"}</span>
                      <span className="seo-acts">
                        <button className="adm-mini" onClick={() => update(k, { active: !k.active })}>{k.active ? "Pausar" : "Activar"}</button>
                        <button className="adm-mini" onClick={() => update(k, { priority: (k.priority === 1 ? 2 : k.priority === 2 ? 3 : 1) as 1 | 2 | 3 })}>Prioridad</button>
                        <button className="adm-mini danger" onClick={() => remove(k)}>Quitar</button>
                      </span>
                    </span>
                    <span>{fmtPos(k.position)} <Delta d={posDelta(k.position, k.prev_position)} /></span>
                    <span>{fmtInt(k.impressions)} <Delta d={delta(k.impressions, k.prev_impressions)} /></span>
                    <span>{fmtInt(k.clicks)}</span>
                    <span className="seo-cell">{k.page ? pagePath(k.page) : "—"}{k.target_url ? <span className={wrong ? "seo-d down" : "adm-help"}>{wrong ? "Querías: " : "Objetivo: "}{pagePath(k.target_url)}</span> : null}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="adm-sec"><p className="adm-help">Posición: promedio de los últimos 28 días según Google (▲ mejoró, ▼ empeoró). Sin datos no es posición cero: Google aún no mostró estas páginas por esa búsqueda.</p></div>
    </>
  );
}

function Improve({ sb, r, product, insights, reload, onEdit }: { sb: SupabaseClient; r: SeoReport; product: string; insights: Insight[]; reload: () => void; onEdit: (t: EditTab) => void }) {
  const [showClosed, setShowClosed] = useState(false);
  const mark = async (key: string, state: "done" | "dismissed" | null) => {
    const { error } = state
      ? await sb.from("web_seo_recos").upsert({ product, key, state, updated_at: new Date().toISOString() })
      : await sb.from("web_seo_recos").delete().eq("product", product).eq("key", key);
    if (error) toast(error.message, false);
    reload();
  };
  const addKw = async (phrase: string) => {
    const { error } = await sb.from("web_seo_keywords").insert({ product, phrase: phrase.slice(0, 120) });
    toast(error ? error.message : `«${phrase}» agregada a Palabras clave.`, !error);
    reload();
  };
  const open = insights.filter((i) => !r.recos[i.key]);
  const closed = insights.filter((i) => r.recos[i.key]);
  return (
    <>
      <div className="adm-sec">
        <p className="adm-help">Oportunidades que salen de Search Console en el período elegido. Cada una dice el hecho, por qué pasa y qué hacer. Márcalas como hechas o descártalas: no vuelven a aparecer.</p>
        {open.length === 0 ? <p>No hay oportunidades nuevas en este período{r.totals.impressions < 100 ? " (con pocas impresiones todavía no hay base para recomendar)" : ""}.</p> : null}
      </div>
      {open.map((i) => <Reco key={i.key} i={i} onEdit={onEdit} onAddKw={addKw} onMark={(s) => mark(i.key, s)} />)}
      {closed.length ? (
        <div className="adm-sec">
          <button className="adm-mini" onClick={() => setShowClosed((s) => !s)}>{showClosed ? "Ocultar" : "Ver"} hechas y descartadas ({closed.length})</button>
          {showClosed ? closed.map((i) => (
            <div key={i.key} className="adm-row"><span>{r.recos[i.key] === "done" ? "✓" : "✗"} {i.title}</span><button className="adm-mini" onClick={() => mark(i.key, null)}>Reabrir</button></div>
          )) : null}
        </div>
      ) : null}
    </>
  );
}

function Reco({ i, onEdit, onAddKw, onMark }: { i: Insight; onEdit: (t: EditTab) => void; onAddKw: (p: string) => void; onMark: (s: "done" | "dismissed") => void }) {
  return (
    <div className="adm-sec seo-reco">
      <span className="adm-badge">{INSIGHT_LABEL[i.kind]}</span>
      <h3>{i.title}</h3>
      <p><b>Qué pasa:</b> {i.fact}</p>
      <p><b>Por qué:</b> {i.why}</p>
      <p><b>Qué hacer:</b> {i.action}</p>
      <div className="seo-acts">
        {i.edit ? <button className="btn btn-navy btn-sm" onClick={() => onEdit(i.edit!.tab)}>{i.edit.label}</button> : null}
        {i.addKeyword ? <button className="adm-mini" onClick={() => onAddKw(i.addKeyword!)}>+ Seguir «{i.addKeyword}»</button> : null}
        <button className="adm-mini" onClick={() => onMark("done")}>Hecho</button>
        <button className="adm-mini" onClick={() => onMark("dismissed")}>Descartar</button>
      </div>
    </div>
  );
}

function GaView({ ga, p, onSettings }: { ga: GaReport | null; p: ProductState | null; onSettings: () => void }) {
  if (!p?.ga_property_id) {
    return <div className="adm-sec"><p>Elige la propiedad de Google Analytics 4 de este producto para ver sus visitas y leads.</p><div><button className="btn btn-navy btn-sm" onClick={onSettings}>Ir a Ajustes</button></div></div>;
  }
  if (p.ga_status === "pending" || !ga) return <div className="adm-sec"><p>Todavía no hay datos de GA4. Pulsa «Sincronizar ahora».</p></div>;
  const t = ga.totals;
  const leadNames = p.lead_events.split(",").map((s) => s.trim()).filter(Boolean).join(", ");
  return (
    <>
      <div className="adm-sec">
        {p.ga_status === "error" ? <p className="adm-msg err">La última lectura de GA4 falló ({fmtWhen(p.ga_synced_at)}): {p.ga_error}</p> : null}
        <p className="adm-help">GA4 (propiedad {p.ga_property_id}) hasta el {fmtDay(ga.to, true)}, solo sesiones que entraron por páginas de {p.name}. Leads = eventos {leadNames}.</p>
        <div className="seo-kpis">
          <Kpi label="Visitas desde Google (orgánico)" value={fmtInt(t.org_sessions)} d={delta(t.org_sessions, t.prev_org_sessions)} />
          <Kpi label="Leads desde Google (orgánico)" value={fmtInt(t.org_leads)} d={delta(t.org_leads, t.prev_org_leads)} sub={t.org_sessions ? `${fmtPct(t.org_leads / t.org_sessions)} de las visitas` : undefined} />
          <Kpi label="Visitas de todos los canales" value={fmtInt(t.sessions)} d={delta(t.sessions, t.prev_sessions)} sub={t.sessions ? `${fmtPct(t.engaged / t.sessions)} con interacción` : undefined} />
          <Kpi label="Leads de todos los canales" value={fmtInt(t.leads)} d={delta(t.leads, t.prev_leads)} sub={t.sessions ? `${fmtPct(t.leads / t.sessions)} de las visitas` : undefined} />
        </div>
      </div>
      <div className="adm-sec">
        <DailyChart label="Visitas desde Google" points={ga.series.map((x) => ({ day: x.day, v: x.org_sessions ?? 0 }))} from={ga.from} to={ga.to} color="#2BC3F9" />
        <DailyChart label="Leads (todos los canales)" points={ga.series.map((x) => ({ day: x.day, v: x.leads }))} from={ga.from} to={ga.to} color="#FFAD25" />
      </div>
      <Table title="De dónde llegan" head={["Canal", "Visitas", "Leads", "Conversión", "Antes"]} rows={ga.channels.map((c) => [
        CHANNEL_LABEL[c.channel] ?? c.channel, fmtInt(c.sessions ?? 0), fmtInt(c.leads ?? 0), c.sessions ? fmtPct((c.leads ?? 0) / c.sessions) : "—", <span key="d">{fmtInt(c.prev_sessions ?? 0)} <Delta d={delta(c.sessions ?? 0, c.prev_sessions ?? 0)} /></span>,
      ])} />
      <Table title="Páginas de entrada" head={["Página", "Visitas", "Leads", "Desde Google", "Clics en Search Console"]} foot="«Desde Google» = visitas y leads orgánicos de esa página. Los clics de Search Console y las visitas de GA4 no coinciden exacto: miden cosas distintas." rows={ga.pages.map((x) => [
        <span key="p" className="seo-cell">{pagePath(`https://${x.host}${x.landing}`)}</span>,
        fmtInt(x.sessions), fmtInt(x.leads), `${fmtInt(x.org_sessions)} visitas · ${fmtInt(x.org_leads)} leads`, x.gsc_clicks == null ? "—" : fmtInt(x.gsc_clicks),
      ])} />
    </>
  );
}

function Settings({ sb, p, reload }: { sb: SupabaseClient; p: ProductState; reload: () => void }) {
  const [regex, setRegex] = useState(p.page_regex);
  const [prop, setProp] = useState(p.ga_property_id ?? "");
  const [events, setEvents] = useState(p.lead_events);
  const [props, setProps] = useState<{ id: string; name: string }[] | null>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    try {
      new RegExp(regex);
    } catch {
      return toast("El filtro de páginas no es una expresión válida.", false);
    }
    if (prop && !/^\d{5,15}$/.test(prop.trim())) return toast("El ID de propiedad de GA4 es solo números (va después de la «p» en la URL de Analytics).", false);
    setBusy(true);
    const changedRegex = regex !== p.page_regex;
    const changedProp = prop.trim() !== (p.ga_property_id ?? "");
    const { error } = await sb.from("web_seo_products").update({
      page_regex: regex.trim(),
      ga_property_id: prop.trim() || null,
      lead_events: events.split(",").map((s) => s.trim()).filter(Boolean).join(",") || "generate_lead",
      // Si cambia lo que se filtra, se vuelve a cargar todo en la próxima sincronización.
      ...(changedRegex ? { site_url: null, data_from: null, data_until: null, status: "pending" } : {}),
      ...(changedRegex || changedProp ? { ga_from: null, ga_until: null, ga_status: "pending" } : {}),
      updated_at: new Date().toISOString(),
    }).eq("product", p.product);
    setBusy(false);
    toast(error ? `No se pudo guardar: ${error.message}` : changedRegex || changedProp ? "Guardado. Pulsa «Sincronizar ahora» para volver a cargar los datos." : "Guardado.", !error);
    reload();
  };
  const find = async () => {
    setBusy(true);
    const res = await seoGaProperties();
    setBusy(false);
    if (res.email) setEmail(res.email);
    if (!res.ok) return toast(res.error ?? "No se pudo leer Analytics.", false);
    setProps(res.list);
  };
  return (
    <div className="adm-sec">
      <h3>Ajustes de {p.name}</h3>
      <div className="adm-f">
        <label htmlFor="seo-re">Páginas del producto (expresión regular sobre la URL completa)</label>
        <input id="seo-re" value={regex} onChange={(e) => setRegex(e.target.value)} spellCheck={false} />
        <p className="adm-help">Filtra Search Console y las páginas de entrada de GA4. Por defecto: la landing en www.prep4sales.com y el subdominio del producto. Si lo cambias, los datos se vuelven a cargar.</p>
      </div>
      <div className="adm-f">
        <label htmlFor="seo-ga">Propiedad de Google Analytics 4 (ID numérico)</label>
        <div className="adm-row">
          <input id="seo-ga" value={prop} onChange={(e) => setProp(e.target.value)} inputMode="numeric" placeholder="123456789" />
          <button type="button" className="adm-mini" onClick={find} disabled={busy}>Buscar propiedades</button>
        </div>
        {props ? (
          props.length ? (
            <ul className="adm-qlist">
              {props.map((x) => <li key={x.id}><button type="button" className="adm-mini" onClick={() => setProp(x.id)}>{x.id === prop ? "✓ " : ""}{x.name} · {x.id}</button></li>)}
            </ul>
          ) : <p className="adm-help">La cuenta de servicio no ve ninguna propiedad. En Analytics › Administrar › Gestión de acceso, agrega {email || "la cuenta de servicio"} como Lector.</p>
        ) : <p className="adm-help">Puede ser la misma de www.prep4sales.com (solo cuenta las páginas del producto) o una propia del subdominio.</p>}
      </div>
      <div className="adm-f">
        <label htmlFor="seo-ev">Eventos de GA4 que cuentan como lead</label>
        <input id="seo-ev" value={events} onChange={(e) => setEvents(e.target.value)} placeholder="generate_lead" />
        <p className="adm-help">Separados por coma. La web manda generate_lead en Contacto y en «Quiero mi tienda».</p>
      </div>
      <div><button className="btn btn-navy btn-sm" onClick={save} disabled={busy}>Guardar ajustes</button></div>
      <p className="adm-help">
        Estado: Search Console {p.status === "ok" ? `conectado (${p.site_url})` : p.status}{p.last_sync_at ? ` · última sincronización ${fmtWhen(p.last_sync_at)}` : ""}. GA4 {p.ga_status}{p.ga_synced_at ? ` · ${fmtWhen(p.ga_synced_at)}` : ""}.
        {" "}La cuenta de servicio es la de Shopin: debe ser usuario «Completo» en Search Console (propiedad de dominio prep4sales.com) y Lector en GA4.
      </p>
    </div>
  );
}
