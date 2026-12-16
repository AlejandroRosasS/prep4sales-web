import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Estado de Bing e IndexNow (tabla web_seo_engines, una fila por buscador; supabase/web_seo_engines.sql).
 * Aquí se guarda lo que muestra el bloque «Bing, ChatGPT y Copilot» de /admin › SEO y Google.
 * Esta tabla NO es contenido de la web: escribir en ella no publica nada ni toca el historial de publicaciones.
 */

export type BingState = {
  siteUrl?: string;
  verified?: boolean;
  verifiedAt?: string | null;
  /** El sitio está verificado pero la web aún no muestra la meta: se publicó y falta otro toque. */
  waitingMeta?: boolean;
  sitemapAt?: string | null;
  urlsSent?: number;
  urlsAt?: string | null;
  dailyQuota?: number | null;
  checkedAt?: string;
  error?: string | null;
};

export type IndexNowState = {
  /** Último envío aceptado por IndexNow: sirve de corte para el siguiente (lastmod posterior a esto). */
  lastSentAt?: string | null;
  sent?: number;
  checkedAt?: string;
  error?: string | null;
};

export type EngineRow<T> = { state: T; updated_at: string } | null;

export async function readEngine<T>(db: SupabaseClient, engine: "bing" | "indexnow"): Promise<{ row: EngineRow<T>; error?: string }> {
  const { data, error } = await db.from("web_seo_engines").select("state, updated_at").eq("engine", engine).maybeSingle();
  if (error) return { row: null, error: error.message };
  return { row: (data as EngineRow<T>) ?? null };
}

export async function writeEngine<T>(db: SupabaseClient, engine: "bing" | "indexnow", state: T): Promise<string | null> {
  const { error } = await db.from("web_seo_engines").upsert({ engine, state, updated_at: new Date().toISOString() });
  return error ? error.message : null;
}

/** <loc> y <lastmod> de cada <url> de un sitemap. */
export function parseSitemap(xml: string): { loc: string; lastmod: string | null }[] {
  const out: { loc: string; lastmod: string | null }[] = [];
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>\s*([^<]+?)\s*<\/loc>/.exec(m[1])?.[1];
    if (!loc) continue;
    const lastmod = /<lastmod>\s*([^<]+?)\s*<\/lastmod>/.exec(m[1])?.[1] ?? null;
    out.push({ loc: loc.replace(/&amp;/g, "&"), lastmod });
  }
  return out;
}

/** Baja un recurso en vivo, sin caché. */
export async function fetchLive(url: string): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  try {
    const res = await fetch(url, { cache: "no-store", headers: { "cache-control": "no-cache", "user-agent": "Prep4Sales-SEO-check" }, signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return { ok: false, error: `${url} respondió ${res.status}` };
    return { ok: true, text: await res.text() };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? `${url}: ${e.message}` : `${url} no respondió` };
  }
}

/** ¿El HTML trae <meta name="msvalidate.01" content="CODIGO">? Sin depender del orden de los atributos ni de mayúsculas. */
export function hasBingMeta(html: string, code: string): boolean {
  const want = code.trim().toLowerCase();
  if (!want) return false;
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    const name = /\bname\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1];
    const content = /\bcontent\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1];
    if (name?.toLowerCase() === "msvalidate.01" && content?.trim().toLowerCase() === want) return true;
  }
  return false;
}

/** Solo el despliegue de producción, en el dominio real, avisa a los buscadores. */
export function isProduction(siteUrl: string): boolean {
  return process.env.VERCEL_ENV === "production" && new URL(siteUrl).host === "www.prep4sales.com";
}
