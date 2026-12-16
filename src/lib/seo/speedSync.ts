import type { SupabaseClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/content/defaults";

/**
 * Google por producto · velocidad en celular (solo servidor: cron semanal y botón «Medir velocidad ahora»).
 * Adaptado de Shopin (TheSquishBox, src/lib/seo/speedSync.ts). PageSpeed Insights v5 (gratis): puntaje de
 * rendimiento y Core Web Vitals de laboratorio, más los datos reales de Chrome (CrUX) cuando hay visitas
 * suficientes. Mide la landing del producto (www.prep4sales.com/<producto>) y las 3 páginas del producto con
 * más clics en Google. Con PAGESPEED_API_KEY la cuota es de 25,000 al día; sin llave Google la limita mucho.
 */

type Db = SupabaseClient;
export type SpeedLine = { product: string; measured: number; skipped?: string; error?: string };

const PSI = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
const EXTRA_PAGES = 3;
const EVERY_MS = 6 * 86_400_000; // una vez por semana (con un día de margen)

type Psi = {
  lighthouseResult?: {
    categories?: { performance?: { score?: number | null } };
    audits?: Record<string, { numericValue?: number }>;
  };
  loadingExperience?: {
    overall_category?: string;
    metrics?: Record<string, { percentile?: number }>;
  };
  error?: { message?: string };
};

const n = (v: number | undefined) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : null);

export const landingOf = (product: string) => `${SITE_URL}/${product}`;
const norm = (u: string) => u.replace(/[?#].*$/, "").replace(/\/$/, "");

/** Mide una URL en celular. */
export async function measure(url: string): Promise<{ ok: true; row: Record<string, unknown> } | { ok: false; error: string }> {
  const q = new URLSearchParams({ url, strategy: "mobile", category: "performance", locale: "es" });
  const key = process.env.PAGESPEED_API_KEY;
  if (key) q.set("key", key);
  try {
    const res = await fetch(`${PSI}?${q}`, { cache: "no-store", signal: AbortSignal.timeout(90_000) });
    const j = (await res.json().catch(() => ({}))) as Psi;
    if (!res.ok) return { ok: false, error: j.error?.message ?? `PageSpeed respondió ${res.status}` };
    const a = j.lighthouseResult?.audits ?? {};
    const score = j.lighthouseResult?.categories?.performance?.score;
    const m = j.loadingExperience?.metrics ?? {};
    const fieldCls = m.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile;
    const cls = a["cumulative-layout-shift"]?.numericValue;
    return {
      ok: true,
      row: {
        score: typeof score === "number" ? Math.round(score * 100) : null,
        lcp_ms: n(a["largest-contentful-paint"]?.numericValue),
        cls: typeof cls === "number" ? Math.round(cls * 1000) / 1000 : null,
        tbt_ms: n(a["total-blocking-time"]?.numericValue),
        fcp_ms: n(a["first-contentful-paint"]?.numericValue),
        field_lcp_ms: n(m.LARGEST_CONTENTFUL_PAINT_MS?.percentile),
        field_inp_ms: n(m.INTERACTION_TO_NEXT_PAINT?.percentile),
        field_cls: typeof fieldCls === "number" ? fieldCls / 100 : null,
        field_category: j.loadingExperience?.overall_category ?? null,
        error: null,
      },
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "PageSpeed no respondió." };
  }
}

/** Landing + las páginas del producto con más clics de Google en 28 días (sin repetir ni parámetros). */
async function pagesOf(db: Db, product: string): Promise<string[]> {
  const landing = landingOf(product);
  const since = new Date(Date.now() - 28 * 86_400_000).toISOString().slice(0, 10);
  const { data } = await db.from("web_seo_page_daily").select("page, clicks, impressions").eq("product", product).gte("day", since).limit(5000);
  const sum = new Map<string, number>();
  for (const r of (data ?? []) as { page: string; clicks: number; impressions: number }[]) {
    const u = norm(r.page);
    if (!/^https:\/\//.test(u) || u === landing) continue;
    sum.set(u, (sum.get(u) ?? 0) + r.clicks * 100 + r.impressions);
  }
  const top = [...sum.entries()].sort((a, b) => b[1] - a[1]).slice(0, EXTRA_PAGES).map(([u]) => u);
  return [landing, ...top];
}

/** Mide un producto (todas sus páginas en paralelo). `force` mide aunque ya se haya medido esta semana. */
async function speedProduct(db: Db, product: string, force: boolean): Promise<SpeedLine> {
  if (!force) {
    const { data } = await db.from("web_seo_speed").select("checked_at").eq("product", product).order("checked_at", { ascending: false }).limit(1);
    const last = (data?.[0] as { checked_at?: string } | undefined)?.checked_at;
    if (last && Date.now() - new Date(last).getTime() < EVERY_MS) return { product, measured: 0, skipped: "medido esta semana" };
  }
  const urls = await pagesOf(db, product);
  const results = await Promise.all(urls.map(async (url) => ({ url, r: await measure(url) })));
  const now = new Date().toISOString();
  let measured = 0;
  let error: string | undefined;
  for (const { url, r } of results) {
    if (r.ok) measured++;
    else error = r.error;
    // Si falla, se guarda el error pero se conservan los números de la medición anterior.
    const row = r.ok ? r.row : { error: r.error };
    const { error: e } = await db.from("web_seo_speed").upsert({ product, url, strategy: "mobile", checked_at: now, ...row }, { onConflict: "product,url,strategy" });
    if (e) error = e.message;
  }
  return { product, measured, ...(error ? { error } : {}) };
}

/** Todos los productos (o uno). */
export async function syncSpeed(db: Db, opts: { product?: string; force?: boolean } = {}): Promise<SpeedLine[]> {
  let q = db.from("web_seo_products").select("product").order("sort");
  if (opts.product) q = q.eq("product", opts.product);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  const list = (data ?? []) as { product: string }[];
  return Promise.all(
    list.map((p) => speedProduct(db, p.product, Boolean(opts.force)).catch((e: unknown): SpeedLine => ({ product: p.product, measured: 0, error: e instanceof Error ? e.message : "error" }))),
  );
}
