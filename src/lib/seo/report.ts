/**
 * Google por producto · tipos y cálculos del informe (funciones web_seo_report y web_seo_ga_report,
 * supabase/web_seo.sql). Copiado de la Inteligencia SEO de Shopin (TheSquishBox, src/lib/seo/report.ts):
 * aquí el alcance es el producto (Qoti, Shopin) en vez de la marca, y se ve todo, sin planes.
 */

export const PERIODS = [
  { days: 7, label: "7 días" },
  { days: 28, label: "28 días" },
  { days: 90, label: "90 días" },
  { days: 365, label: "12 meses" },
] as const;
export type PeriodDays = (typeof PERIODS)[number]["days"];
export const isPeriod = (n: number): n is PeriodDays => PERIODS.some((p) => p.days === n);

/** Ajustes y estado de un producto (tabla web_seo_products). */
export type ProductState = {
  product: string;
  name: string;
  sort: number;
  page_regex: string;
  lead_events: string;
  site_url: string | null;
  status: "pending" | "ok" | "no_access" | "error";
  last_sync_at: string | null;
  last_error: string | null;
  data_from: string | null;
  data_until: string | null;
  ga_property_id: string | null;
  ga_status: "pending" | "ok" | "error";
  ga_error: string | null;
  ga_from: string | null;
  ga_until: string | null;
  ga_synced_at: string | null;
};

export type Totals = {
  clicks: number;
  impressions: number;
  position: number | null;
  days: number;
  prev_clicks: number;
  prev_impressions: number;
  prev_position: number | null;
  prev_days: number;
};

export type SeriesPoint = { day: string; clicks: number; impressions: number; position: number | null };
export type QueryRow = { query: string; clicks: number; impressions: number; position: number | null; prev_impressions: number; prev_position: number | null; first_day: string | null; targeted: boolean };
export type PageRow = { page: string; clicks: number; impressions: number; position: number | null; prev_impressions: number };
export type GroupRow = { id: string; name: string; is_brand: boolean; sort: number; clicks: number; impressions: number; position: number | null; prev_impressions: number };
export type KeywordRow = {
  id: string;
  phrase: string;
  match: "exact" | "contains";
  priority: 1 | 2 | 3;
  group_id: string | null;
  group: string | null;
  is_brand: boolean;
  target_url: string | null;
  active: boolean;
  created_at: string;
  clicks: number;
  impressions: number;
  position: number | null;
  prev_impressions: number;
  prev_position: number | null;
  first_day: string | null;
  last_day: string | null;
  page: string | null;
};

export type SeoReport = {
  from: string;
  to: string;
  prev_from: string;
  prev_to: string;
  product: ProductState | null;
  history_from: string | null;
  totals: Totals;
  series: SeriesPoint[];
  query_count: number;
  queries: QueryRow[];
  pages: PageRow[];
  brand: { impressions: number; clicks: number; generic_impressions: number; generic_clicks: number; has_brand_group: boolean };
  groups: GroupRow[];
  keywords: KeywordRow[];
  recos: Record<string, "done" | "dismissed">;
};

export function reportFrom(raw: unknown): SeoReport | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<SeoReport>;
  if (!r.from || !r.to || !r.totals) return null;
  return {
    ...(r as SeoReport),
    series: r.series ?? [],
    queries: r.queries ?? [],
    pages: r.pages ?? [],
    groups: r.groups ?? [],
    keywords: r.keywords ?? [],
    recos: r.recos ?? {},
  };
}

export const PRIORITY_LABEL: Record<1 | 2 | 3, string> = { 1: "Alta", 2: "Media", 3: "Baja" };
export const MATCH_LABEL: Record<"exact" | "contains", string> = { exact: "Exacta", contains: "Contiene" };

/** CTR agregado = clics / impresiones (nunca promedio de CTR). */
export const ctr = (clicks: number, impressions: number) => (impressions > 0 ? clicks / impressions : null);

export const fmtInt = (n: number) => Math.round(n).toLocaleString("es-PE");
export const fmtPct = (x: number | null) => (x == null ? "—" : `${(x * 100).toLocaleString("es-PE", { maximumFractionDigits: 1 })}%`);
export const fmtPos = (x: number | null) => (x == null ? "—" : x.toLocaleString("es-PE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }));

/** Variación de una cantidad: texto y si es buena. null = no hay base para comparar. */
export function delta(cur: number, prev: number): { text: string; good: boolean | null } | null {
  if (!prev && !cur) return null;
  if (!prev) return { text: "Nuevo", good: true };
  const pct = ((cur - prev) / prev) * 100;
  if (Math.abs(pct) < 0.5) return { text: "Igual", good: null };
  return { text: `${pct > 0 ? "+" : "−"}${Math.abs(pct).toLocaleString("es-PE", { maximumFractionDigits: pct > -10 && pct < 10 ? 1 : 0 })}%`, good: pct > 0 };
}

/** Variación de la posición media: bajar el número es mejorar. */
export function posDelta(cur: number | null, prev: number | null): { text: string; good: boolean | null } | null {
  if (cur == null || prev == null) return null;
  const d = prev - cur;
  if (Math.abs(d) < 0.1) return { text: "Igual", good: null };
  return { text: `${d > 0 ? "▲" : "▼"} ${Math.abs(d).toLocaleString("es-PE", { maximumFractionDigits: 1 })}`, good: d > 0 };
}

/** Fecha corta (5 dic 2026) de un AAAA-MM-DD. */
export function fmtDay(ymd: string | null, withYear = false): string {
  if (!ymd) return "—";
  return new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC" }).format(new Date(`${ymd}T12:00:00Z`));
}

export function fmtWhen(iso: string | null): string {
  if (!iso) return "nunca";
  return new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Lima" }).format(new Date(iso));
}

/** Ruta legible de una URL («/qoti»; con otro host, «qoti.prep4sales.com/demo»). */
export function pagePath(url: string | null): string {
  if (!url) return "—";
  if (url.startsWith("/")) return url === "/" ? "Portada" : url;
  try {
    const u = new URL(url);
    const p = decodeURIComponent(u.pathname + u.search);
    const host = u.host.replace(/^www\./, "");
    if (host === "prep4sales.com") return p === "/" ? "Portada" : p;
    return p === "/" ? host : `${host}${p}`;
  } catch {
    return url;
  }
}

/** Días del final del período que Google todavía puede corregir (datos preliminares). */
export const PRELIM_DAYS = 3;

/** Palabras objetivo por tramo de posición (solo las que tienen impresiones en el período). */
export function topBuckets(k: KeywordRow[]) {
  const seen = k.filter((x) => x.active && x.impressions > 0 && x.position != null);
  return {
    withImpr: seen.length,
    active: k.filter((x) => x.active).length,
    top3: seen.filter((x) => x.position! <= 3).length,
    top10: seen.filter((x) => x.position! <= 10).length,
    top20: seen.filter((x) => x.position! <= 20).length,
  };
}

/** Normaliza una frase para comparar sugerencias con palabras ya agregadas. */
export const normPhrase = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** Resultados de GA4 de un producto (web_seo_ga_report). «org» = desde la búsqueda de Google (orgánico). */
export type GaReport = {
  from: string;
  to: string;
  prev_from: string;
  prev_to: string;
  totals: {
    sessions: number;
    engaged: number;
    leads: number;
    org_sessions: number;
    org_leads: number;
    prev_sessions: number;
    prev_leads: number;
    prev_org_sessions: number;
    prev_org_leads: number;
  };
  channels: { channel: string; sessions: number; leads: number; prev_sessions: number }[];
  series: { day: string; sessions: number; org_sessions: number | null; leads: number }[];
  pages: { host: string; landing: string; sessions: number; leads: number; org_sessions: number; org_leads: number; engaged: number; gsc_clicks: number | null }[];
};

export function gaReportFrom(raw: unknown): GaReport | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<GaReport>;
  if (!r.from || !r.to || !r.totals) return null;
  return { ...(r as GaReport), channels: r.channels ?? [], series: r.series ?? [], pages: r.pages ?? [] };
}

/** Nombre en español de los canales de GA4. */
export const CHANNEL_LABEL: Record<string, string> = {
  "Organic Search": "Google y buscadores (orgánico)",
  "Organic Shopping": "Shopping orgánico",
  "Paid Search": "Anuncios en buscadores",
  Direct: "Directo",
  Referral: "Otras webs",
  "Organic Social": "Redes sociales",
  "Paid Social": "Anuncios en redes",
  Email: "Correo",
  Display: "Display",
  "Cross-network": "Campañas Performance Max",
  Unassigned: "Sin asignar",
};
