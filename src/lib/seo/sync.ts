import type { SupabaseClient } from "@supabase/supabase-js";
import { SCOPES, googleApi } from "@/lib/google";
import type { ProductState } from "./report";

/**
 * Google por producto · sincronización con Search Console y GA4 (solo servidor). Adaptado de Shopin
 * (TheSquishBox, src/lib/seo/gscSync.ts y deluxeSync.ts). Aquí no hay tenant: cada producto (Qoti, Shopin)
 * baja SOLO sus URLs, filtradas con su page_regex, y las guarda en las tablas web_seo_* con su clave.
 *
 * - Search Console: incremental e idempotente (borra y reescribe el rango). Siempre rehace los últimos días,
 *   porque Google los corrige. Carga hacia atrás en tramos de 90 días hasta 16 meses; lo que no alcanza en
 *   una corrida sigue en la siguiente.
 * - GA4: sesiones, sesiones con interacción y leads (eventos de lead_events) por día, canal, host y página de
 *   entrada; solo las páginas de entrada del producto. Carga inicial ~14 meses, después rehace 3 días.
 *
 * `db` puede ser el cliente del editor (botón «Sincronizar ahora»: RLS is_web_editor) o el de servicio (cron).
 */

type Db = SupabaseClient;
const WM = "https://www.googleapis.com/webmasters/v3";
const HISTORY_DAYS = 486; // 16 meses
const CHUNK_DAYS = 90;
const FIRST_RECENT_DAYS = 30;
const RECHECK_DAYS = 3;
const ROW_LIMIT = 25_000;
const GA_HISTORY_DAYS = 425;
const GA_RECHECK_DAYS = 3;
const DOMAIN = "prep4sales.com";

type Row = { keys?: string[]; clicks?: number; impressions?: number; position?: number };

export function todayLima(now = Date.now()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now));
}
export function addDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
const minDay = (a: string, b: string) => (a < b ? a : b);
const maxDay = (a: string, b: string) => (a > b ? a : b);
const num = (v: number | string | undefined) => Math.round(Number(v ?? 0) || 0);
const pos = (v: number | undefined) => (v == null ? null : Math.round(v * 100) / 100);

/** Propiedad de Search Console a usar: la de dominio (cubre www, qoti. y shopin.), luego la de www. */
export async function pickSite(): Promise<{ ok: true; site: string | null; email?: string } | { ok: false; error: string }> {
  const r = await googleApi<{ siteEntry?: { siteUrl: string; permissionLevel: string }[] }>([SCOPES.webmasters], "GET", `${WM}/sites`);
  if (!r.ok) return { ok: false, error: r.error };
  const sites = (r.data.siteEntry ?? []).filter((s) => s.permissionLevel !== "siteUnverifiedUser").map((s) => s.siteUrl);
  const wanted = [`sc-domain:${DOMAIN}`, `https://www.${DOMAIN}/`, `https://${DOMAIN}/`];
  return { ok: true, site: wanted.find((w) => sites.includes(w)) ?? null };
}

async function gscQuery(site: string, regex: string, from: string, to: string, dimensions: string[], counter: { n: number }): Promise<Row[]> {
  const out: Row[] = [];
  for (let start = 0; ; start += ROW_LIMIT) {
    counter.n++;
    const r = await googleApi<{ rows?: Row[] }>([SCOPES.webmasters], "POST", `${WM}/sites/${encodeURIComponent(site)}/searchAnalytics/query`, {
      startDate: from,
      endDate: to,
      dimensions,
      type: "web",
      dataState: "all",
      rowLimit: ROW_LIMIT,
      startRow: start,
      dimensionFilterGroups: [{ filters: [{ dimension: "page", operator: "includingRegex", expression: regex }] }],
    });
    if (!r.ok) throw new Error(r.error);
    const rows = r.data.rows ?? [];
    out.push(...rows);
    if (rows.length < ROW_LIMIT) return out;
  }
}

async function replace(db: Db, table: string, product: string, from: string, to: string, rows: Record<string, unknown>[]) {
  const del = await db.from(table).delete().eq("product", product).gte("day", from).lte("day", to);
  if (del.error) throw new Error(`${table}: ${del.error.message}`);
  for (let i = 0; i < rows.length; i += 1000) {
    const ins = await db.from(table).insert(rows.slice(i, i + 1000));
    if (ins.error) throw new Error(`${table}: ${ins.error.message}`);
  }
}

async function syncRange(db: Db, p: ProductState, site: string, from: string, to: string, counter: { n: number }): Promise<number> {
  const [daily, pages, detail] = await Promise.all([
    gscQuery(site, p.page_regex, from, to, ["date"], counter),
    gscQuery(site, p.page_regex, from, to, ["date", "page"], counter),
    gscQuery(site, p.page_regex, from, to, ["date", "query", "page", "device"], counter),
  ]);
  const k = p.product;
  const d = daily.map((r) => ({ product: k, day: r.keys![0], clicks: num(r.clicks), impressions: num(r.impressions), position: pos(r.position) }));
  const pg = pages.map((r) => ({ product: k, day: r.keys![0], page: r.keys![1], clicks: num(r.clicks), impressions: num(r.impressions), position: pos(r.position) }));
  const q = detail.map((r) => ({ product: k, day: r.keys![0], query: r.keys![1], page: r.keys![2], device: r.keys![3], clicks: num(r.clicks), impressions: num(r.impressions), position: pos(r.position) }));
  await replace(db, "web_seo_daily", k, from, to, d);
  await replace(db, "web_seo_page_daily", k, from, to, pg);
  await replace(db, "web_seo_query_daily", k, from, to, q);
  return d.length + pg.length + q.length;
}

export type SyncLine = { product: string; ok: boolean; gsc: string; ga: string };

/** Search Console de un producto: lo reciente primero y, con el tiempo que sobre, la historia hacia atrás. */
async function syncGsc(db: Db, p: ProductState, site: string | null, deadline: number): Promise<{ ok: boolean; line: string }> {
  const now = new Date().toISOString();
  if (!site) {
    const msg = `La cuenta de servicio no tiene acceso a ${DOMAIN} en Search Console. Agrégala como usuario «Completo» en la propiedad de dominio ${DOMAIN}.`;
    await db.from("web_seo_products").update({ status: "no_access", last_error: msg, last_sync_at: now, updated_at: now }).eq("product", p.product);
    return { ok: false, line: msg };
  }
  const same = p.site_url === site;
  const today = todayLima();
  const end = addDays(today, -1);
  const oldest = addDays(today, -HISTORY_DAYS);
  let dataFrom = same ? p.data_from : null;
  let dataUntil = same ? p.data_until : null;
  const run = await db.from("web_seo_sync_runs").insert({ product: p.product }).select("id").single();
  const runId = (run.data as { id: number } | null)?.id;
  const counter = { n: 0 };
  let rows = 0;
  try {
    const recentFrom = dataUntil ? maxDay(oldest, addDays(dataUntil, -RECHECK_DAYS)) : addDays(end, -(FIRST_RECENT_DAYS - 1));
    for (let from = recentFrom; from <= end && Date.now() < deadline; ) {
      const to = minDay(end, addDays(from, CHUNK_DAYS - 1));
      rows += await syncRange(db, p, site, from, to, counter);
      dataUntil = to;
      dataFrom = dataFrom ? minDay(dataFrom, from) : from;
      from = addDays(to, 1);
    }
    while (dataFrom && dataFrom > oldest && Date.now() < deadline) {
      const to = addDays(dataFrom, -1);
      const from = maxDay(oldest, addDays(to, -(CHUNK_DAYS - 1)));
      rows += await syncRange(db, p, site, from, to, counter);
      dataFrom = from;
    }
    // Más de 16 meses: se borra el detalle; quedan los totales diarios.
    await db.from("web_seo_query_daily").delete().eq("product", p.product).lt("day", oldest);
    await db.from("web_seo_page_daily").delete().eq("product", p.product).lt("day", oldest);
    await db.from("web_seo_products").update({ site_url: site, status: "ok", last_error: null, last_sync_at: now, data_from: dataFrom, data_until: dataUntil, updated_at: now }).eq("product", p.product);
    if (runId) await db.from("web_seo_sync_runs").update({ finished_at: new Date().toISOString(), ok: true, day_from: dataFrom, day_to: dataUntil, rows, requests: counter.n }).eq("id", runId);
    const pending = dataFrom && dataFrom > oldest ? ` Falta historia desde el ${dataFrom}: sigue en la próxima sincronización.` : "";
    return { ok: true, line: `${rows} filas, ${counter.n} consultas a Google.${pending}` };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error desconocido";
    await db.from("web_seo_products").update({ site_url: site, status: "error", last_error: msg, last_sync_at: now, data_from: dataFrom, data_until: dataUntil, updated_at: now }).eq("product", p.product);
    if (runId) await db.from("web_seo_sync_runs").update({ finished_at: new Date().toISOString(), ok: false, rows, requests: counter.n, message: msg }).eq("id", runId);
    return { ok: false, line: msg };
  }
}

type GaBatch = { reports?: { rows?: { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] }[] }[] };
const ymd = (d: string) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;

/** GA4 de un producto: solo las sesiones cuya página de entrada es del producto (page_regex). */
async function syncGa(db: Db, p: ProductState): Promise<{ ok: boolean; line: string }> {
  if (!p.ga_property_id) return { ok: true, line: "Sin propiedad de GA4 configurada." };
  const now = new Date().toISOString();
  const today = todayLima();
  const to = addDays(today, -1);
  const oldest = addDays(today, -GA_HISTORY_DAYS);
  const from = p.ga_until ? maxDay(oldest, addDays(p.ga_until, -GA_RECHECK_DAYS)) : oldest;
  const events = p.lead_events.split(",").map((s) => s.trim()).filter(Boolean);
  const dims = [{ name: "date" }, { name: "sessionDefaultChannelGroup" }, { name: "hostName" }, { name: "landingPage" }];
  const dateRanges = [{ startDate: from, endDate: to }];
  const fail = async (error: string) => {
    await db.from("web_seo_products").update({ ga_status: "error", ga_error: error, ga_synced_at: now, updated_at: now }).eq("product", p.product);
    return { ok: false, line: error };
  };
  let re: RegExp;
  try {
    re = new RegExp(p.page_regex);
  } catch {
    return fail("El filtro de páginas no es una expresión válida.");
  }
  const r = await googleApi<GaBatch>([SCOPES.analyticsRead], "POST", `https://analyticsdata.googleapis.com/v1beta/properties/${p.ga_property_id}:batchRunReports`, {
    requests: [
      { dateRanges, dimensions: dims, metrics: [{ name: "sessions" }, { name: "engagedSessions" }], limit: 100000 },
      ...(events.length
        ? [{ dateRanges, dimensions: [...dims, { name: "eventName" }], metrics: [{ name: "eventCount" }], dimensionFilter: { filter: { fieldName: "eventName", inListFilter: { values: events } } }, limit: 100000 }]
        : []),
    ],
  });
  if (!r.ok) return fail(r.error);
  const [main, ev] = r.data.reports ?? [];
  type Out = { product: string; day: string; channel: string; host: string; landing: string; sessions: number; engaged: number; leads: number };
  const rows = new Map<string, Out>();
  const get = (d: string, ch: string, host: string, landing: string): Out | null => {
    const lp = (landing || "(not set)").slice(0, 500);
    const h = (host || "(not set)").toLowerCase();
    if (!re.test(`https://${h}${lp.startsWith("/") ? lp : `/${lp}`}`)) return null;
    const k = `${d}|${ch}|${h}|${lp}`;
    if (!rows.has(k)) rows.set(k, { product: p.product, day: ymd(d), channel: ch || "Unassigned", host: h, landing: lp, sessions: 0, engaged: 0, leads: 0 });
    return rows.get(k)!;
  };
  for (const row of main?.rows ?? []) {
    const [d, ch, h, lp] = (row.dimensionValues ?? []).map((v) => v.value);
    const o = get(d, ch, h, lp);
    if (!o) continue;
    o.sessions += num(row.metricValues?.[0]?.value);
    o.engaged += num(row.metricValues?.[1]?.value);
  }
  for (const row of ev?.rows ?? []) {
    const [d, ch, h, lp] = (row.dimensionValues ?? []).map((v) => v.value);
    const o = get(d, ch, h, lp);
    if (o) o.leads += num(row.metricValues?.[0]?.value);
  }
  try {
    await replace(db, "web_seo_ga_daily", p.product, from, to, [...rows.values()]);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "No se pudo guardar.");
  }
  await db.from("web_seo_products").update({ ga_status: "ok", ga_error: null, ga_until: to, ga_synced_at: now, ...(p.ga_until ? {} : { ga_from: from }), updated_at: now }).eq("product", p.product);
  return { ok: true, line: `${rows.size} filas del ${from} al ${to}.` };
}

/** Sincroniza un producto o todos. `budgetMs`: tiempo para Search Console; GA4 va después, una consulta. */
export async function syncProducts(db: Db, opts: { product?: string; budgetMs?: number } = {}): Promise<SyncLine[]> {
  let q = db.from("web_seo_products").select("*").order("sort");
  if (opts.product) q = q.eq("product", opts.product);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  const list = (data ?? []) as ProductState[];
  const deadline = Date.now() + (opts.budgetMs ?? 200_000);
  const site = await pickSite();
  const out: SyncLine[] = [];
  for (const p of list) {
    // Cada producto recibe una parte del tiempo, para que el primero no se lo lleve todo en la carga inicial.
    const share = Date.now() + Math.max(10_000, (deadline - Date.now()) / Math.max(1, list.length - out.length));
    const g = site.ok ? await syncGsc(db, p, site.site, Math.min(deadline, share)) : { ok: false, line: site.error };
    if (!site.ok) {
      const now = new Date().toISOString();
      await db.from("web_seo_products").update({ status: "error", last_error: site.error, last_sync_at: now, updated_at: now }).eq("product", p.product);
    }
    const a = await syncGa(db, p).catch((e: unknown) => ({ ok: false, line: e instanceof Error ? e.message : "Error" }));
    out.push({ product: p.product, ok: g.ok && a.ok, gsc: g.line, ga: a.line });
  }
  return out;
}
