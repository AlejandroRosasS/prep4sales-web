import type { SupabaseClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/content/defaults";
import { fetchLive, isProduction, parseSitemap, readEngine, writeEngine, type IndexNowState } from "@/lib/seo/engines";

/**
 * IndexNow (Bing, Yandex y otros; Google no lo usa). Solo servidor: lo corre el cron de cada hora.
 * La llave vive en INDEXNOW_KEY (variable de Vercel) y se sirve en /indexnow.txt.
 * Manda las URLs del sitemap cuyo lastmod sea posterior al último envío; la primera vez, todas.
 * Escribe SOLO en web_seo_engines: nunca en web_docs ni en el historial de publicaciones.
 */

const ENDPOINT = "https://api.indexnow.org/indexnow";
const KEY_RE = /^[a-zA-Z0-9-]{8,128}$/;

export const indexNowKey = (): string | null => {
  const k = process.env.INDEXNOW_KEY?.trim();
  return k && KEY_RE.test(k) ? k : null;
};

export type IndexNowRun = { ok: boolean; sent: number; skipped?: string; error?: string };

export async function runIndexNow(db: SupabaseClient): Promise<IndexNowRun> {
  if (!isProduction(SITE_URL)) return { ok: true, sent: 0, skipped: "no es producción" };
  const prev = (await readEngine<IndexNowState>(db, "indexnow")).row?.state ?? {};
  const fail = async (error: string): Promise<IndexNowRun> => {
    await writeEngine<IndexNowState>(db, "indexnow", { ...prev, checkedAt: new Date().toISOString(), error });
    return { ok: false, sent: 0, error };
  };

  const key = indexNowKey();
  if (!key) return fail("Falta INDEXNOW_KEY (32 caracteres hex) en el proyecto prep4sales-web de Vercel.");
  const keyLocation = `${SITE_URL}/indexnow.txt`;

  // 1) La llave tiene que verse en vivo; si no, IndexNow rechaza el envío.
  const live = await fetchLive(keyLocation);
  if (!live.ok) return fail(`No se pudo leer /indexnow.txt: ${live.error}`);
  if (live.text.trim() !== key) return fail("/indexnow.txt en vivo no muestra la llave actual.");

  // 2) URLs del sitemap cambiadas desde el último envío (la primera vez, todas).
  const sm = await fetchLive(`${SITE_URL}/sitemap.xml`);
  if (!sm.ok) return fail(`No se pudo leer el sitemap: ${sm.error}`);
  const since = prev.lastSentAt ? Date.parse(prev.lastSentAt) : NaN;
  const startedAt = new Date().toISOString();
  const urls = parseSitemap(sm.text)
    .filter((u) => {
      if (Number.isNaN(since)) return true;
      const t = u.lastmod ? Date.parse(u.lastmod) : NaN;
      return !Number.isNaN(t) && t > since;
    })
    .map((u) => u.loc)
    .slice(0, 10_000);

  if (!urls.length) {
    await writeEngine<IndexNowState>(db, "indexnow", { ...prev, checkedAt: startedAt, error: null });
    return { ok: true, sent: 0 };
  }

  // 3) Envío.
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(SITE_URL).host, key, keyLocation, urlList: urls }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    if (res.status !== 200 && res.status !== 202) {
      const text = (await res.text().catch(() => "")).slice(0, 200);
      return fail(`IndexNow respondió ${res.status}${text ? `: ${text}` : ""}`);
    }
  } catch (e) {
    return fail(e instanceof Error ? `IndexNow: ${e.message}` : "IndexNow no respondió.");
  }
  await writeEngine<IndexNowState>(db, "indexnow", { lastSentAt: startedAt, sent: urls.length, checkedAt: startedAt, error: null });
  return { ok: true, sent: urls.length };
}
