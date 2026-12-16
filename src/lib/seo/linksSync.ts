import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Google por producto · enlaces (solo servidor: cron semanal y botón «Medir enlaces ahora»).
 * Adaptado de Shopin (TheSquishBox, src/lib/seo/linksSync.ts), solo la parte de Bing: aquí no hay DataForSEO.
 * Bing Webmaster Tools (GetUserSites, GetLinkCounts, GetUrlLinks) con BING_WEBMASTER_API_KEY, gratis.
 * Lee los sitios de prep4sales.com que la cuenta tiene en Bing (www y subdominios) y se queda con las páginas
 * que cumplen el page_regex del producto.
 */

type Db = SupabaseClient;
export type LinksLine = { product: string; result: string };

const BING = "https://ssl.bing.com/webmaster/api.svc/json";
const BING_PAGES = 5;
const DETAIL_PAGES = 5;
const EVERY_MS = 6 * 86_400_000;

/** La API de Bing responde { d: … } con nombres en PascalCase; se lee sin depender de mayúsculas. */
const pick = (o: unknown, k: string): unknown => {
  if (!o || typeof o !== "object") return undefined;
  const hit = Object.keys(o).find((x) => x.toLowerCase() === k.toLowerCase());
  return hit ? (o as Record<string, unknown>)[hit] : undefined;
};

async function bingGet(apiKey: string, method: string, params: Record<string, string>): Promise<{ ok: true; d: unknown } | { ok: false; error: string }> {
  const q = new URLSearchParams({ ...params, apikey: apiKey });
  try {
    const res = await fetch(`${BING}/${method}?${q}`, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
    const text = await res.text();
    let j: unknown = {};
    try {
      j = text ? JSON.parse(text) : {};
    } catch {
      j = { Message: text.slice(0, 200) };
    }
    if (!res.ok) return { ok: false, error: String(pick(j, "Message") ?? `Bing respondió ${res.status}`) };
    return { ok: true, d: pick(j, "d") ?? j };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Bing no respondió." };
  }
}

/** Sitios de prep4sales.com verificados en la cuenta de Bing. */
async function bingSites(apiKey: string): Promise<{ ok: true; sites: string[] } | { ok: false; error: string }> {
  const r = await bingGet(apiKey, "GetUserSites", {});
  if (!r.ok) return r;
  const list = Array.isArray(r.d) ? r.d : [];
  const sites = list
    .filter((s) => pick(s, "IsVerified") !== false)
    .map((s) => String(pick(s, "Url") ?? ""))
    .filter((u) => /^https?:\/\/([a-z0-9-]+\.)*prep4sales\.com\/?$/i.test(u));
  return { ok: true, sites };
}

async function linksProduct(db: Db, apiKey: string, p: { product: string; page_regex: string }, sites: string[]): Promise<string> {
  let re: RegExp;
  try {
    re = new RegExp(p.page_regex);
  } catch {
    return "filtro de páginas inválido";
  }
  const pages = new Map<string, { site: string; count: number }>();
  for (const site of sites) {
    for (let page = 0; page < BING_PAGES; page++) {
      const r = await bingGet(apiKey, "GetLinkCounts", { siteUrl: site, page: String(page) });
      if (!r.ok) {
        await db.from("web_seo_links").insert({ product: p.product, source: "bing", error: r.error });
        return `error: ${r.error}`;
      }
      const list = (pick(r.d, "Links") as unknown[] | undefined) ?? [];
      for (const l of list) {
        const url = String(pick(l, "Url") ?? "");
        if (re.test(url) || re.test(url.replace(/^http:/, "https:"))) pages.set(url, { site, count: (pages.get(url)?.count ?? 0) + (Number(pick(l, "Count")) || 0) });
      }
      const total = Number(pick(r.d, "TotalPages")) || 0;
      if (page + 1 >= total || !list.length) break;
    }
  }
  const top = [...pages.entries()].map(([url, v]) => ({ url, ...v })).sort((a, b) => b.count - a.count);
  // Webs distintas que enlazan (al menos): las de las páginas con más enlaces.
  const domains = new Map<string, number>();
  for (const x of top.slice(0, DETAIL_PAGES)) {
    const r = await bingGet(apiKey, "GetUrlLinks", { siteUrl: x.site, link: x.url, page: "0" });
    if (!r.ok) break;
    for (const d of (pick(r.d, "Details") as unknown[] | undefined) ?? []) {
      try {
        const h = new URL(String(pick(d, "Url") ?? "")).hostname.replace(/^www\./, "");
        if (!h.endsWith("prep4sales.com")) domains.set(h, (domains.get(h) ?? 0) + 1);
      } catch {
        /* enlace sin URL válida */
      }
    }
  }
  const backlinks = top.reduce((s, x) => s + x.count, 0);
  const { error } = await db.from("web_seo_links").insert({
    product: p.product,
    source: "bing",
    backlinks,
    referring_domains: domains.size,
    top: top.slice(0, 15).map((x) => ({ url: x.url, count: x.count })),
    domains: [...domains.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([domain, count]) => ({ domain, count })),
  });
  return error ? `error: ${error.message}` : `${backlinks} enlaces`;
}

/** Todos los productos (o uno). Sin BING_WEBMASTER_API_KEY no hace nada. `force` mide aunque ya se haya medido esta semana. */
export async function syncLinks(db: Db, opts: { product?: string; force?: boolean } = {}): Promise<LinksLine[]> {
  const apiKey = process.env.BING_WEBMASTER_API_KEY;
  let q = db.from("web_seo_products").select("product, page_regex").order("sort");
  if (opts.product) q = q.eq("product", opts.product);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  const list = (data ?? []) as { product: string; page_regex: string }[];
  if (!apiKey) return list.map((p) => ({ product: p.product, result: "falta BING_WEBMASTER_API_KEY" }));
  const s = await bingSites(apiKey);
  if (!s.ok) return list.map((p) => ({ product: p.product, result: `error: ${s.error}` }));
  if (!s.sites.length) return list.map((p) => ({ product: p.product, result: "prep4sales.com no está en la cuenta de Bing" }));
  const out: LinksLine[] = [];
  for (const p of list) {
    if (!opts.force) {
      const { data: last } = await db.from("web_seo_links").select("checked_at").eq("product", p.product).is("error", null).order("checked_at", { ascending: false }).limit(1);
      const at = (last?.[0] as { checked_at?: string } | undefined)?.checked_at;
      if (at && Date.now() - new Date(at).getTime() < EVERY_MS) {
        out.push({ product: p.product, result: "medido esta semana" });
        continue;
      }
    }
    out.push({ product: p.product, result: await linksProduct(db, apiKey, p, s.sites).catch((e: unknown) => `error: ${e instanceof Error ? e.message : "error"}`) });
  }
  return out;
}
