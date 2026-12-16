"use server";
import { serverClient } from "@/lib/supabase-server";
import { SCOPES, googleApi, serviceAccount } from "@/lib/google";
import { syncProducts, type SyncLine } from "@/lib/seo/sync";
import { syncSpeed, type SpeedLine } from "@/lib/seo/speedSync";
import { syncLinks, type LinksLine } from "@/lib/seo/linksSync";

/**
 * Google por producto (/admin › Google): lo que tiene que correr en el servidor porque usa la cuenta de
 * servicio (GA_SERVICE_ACCOUNT). Lo demás (informes, palabras clave, ajustes) va directo a la base con RLS.
 */

async function editor() {
  const sb = await serverClient();
  const { data, error } = await sb.rpc("is_web_editor");
  return error || data !== true ? null : sb;
}

/** «Sincronizar ahora»: baja Search Console y GA4 del producto. Se puede repetir; sigue donde quedó. */
export async function seoSyncNow(product: string): Promise<{ ok: boolean; lines: SyncLine[]; error?: string }> {
  const sb = await editor();
  if (!sb) return { ok: false, lines: [], error: "No tienes permiso." };
  if (!serviceAccount()) return { ok: false, lines: [], error: "Falta la variable GA_SERVICE_ACCOUNT en el proyecto prep4sales-web de Vercel (el mismo JSON que usa Shopin)." };
  try {
    const lines = await syncProducts(sb, { product, budgetMs: 200_000 });
    return { ok: lines.every((l) => l.ok), lines };
  } catch (e) {
    return { ok: false, lines: [], error: e instanceof Error ? e.message : "No se pudo sincronizar." };
  }
}

type Summary = { account: string; displayName?: string; propertySummaries?: { property: string; displayName?: string }[] };

/** Propiedades de GA4 que ve la cuenta de servicio, para elegir la de cada producto sin buscar el número. */
export async function seoGaProperties(): Promise<{ ok: boolean; email?: string; list: { id: string; name: string }[]; error?: string }> {
  if (!(await editor())) return { ok: false, list: [], error: "No tienes permiso." };
  const sa = serviceAccount();
  if (!sa) return { ok: false, list: [], error: "Falta la variable GA_SERVICE_ACCOUNT en Vercel." };
  const r = await googleApi<{ accountSummaries?: Summary[] }>([SCOPES.analyticsRead], "GET", "https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200");
  if (!r.ok) return { ok: false, email: sa.client_email, list: [], error: r.error };
  const list = (r.data.accountSummaries ?? []).flatMap((a) =>
    (a.propertySummaries ?? []).map((p) => ({ id: p.property.replace("properties/", ""), name: `${p.displayName ?? p.property} (${a.displayName ?? a.account})` })),
  );
  return { ok: true, email: sa.client_email, list };
}

/** «Medir velocidad ahora»: PageSpeed de la landing y las 3 páginas con más clics (tarda 10 a 40 segundos). */
export async function seoSpeedNow(product: string): Promise<{ ok: boolean; line?: SpeedLine; error?: string }> {
  const sb = await editor();
  if (!sb) return { ok: false, error: "No tienes permiso." };
  try {
    const [line] = await syncSpeed(sb, { product, force: true });
    return { ok: Boolean(line && !line.error), line, error: line?.error };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "No se pudo medir." };
  }
}

/** «Medir enlaces ahora»: Bing Webmaster Tools (necesita BING_WEBMASTER_API_KEY). */
export async function seoLinksNow(product: string): Promise<{ ok: boolean; line?: LinksLine; error?: string }> {
  const sb = await editor();
  if (!sb) return { ok: false, error: "No tienes permiso." };
  try {
    const [line] = await syncLinks(sb, { product, force: true });
    const bad = !line || /^error|falta|no está/.test(line.result);
    return { ok: !bad, line, error: bad ? line?.result : undefined };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "No se pudo medir." };
  }
}
