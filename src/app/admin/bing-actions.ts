"use server";
import { updateTag } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SITE_KEY, SITE_URL } from "@/content/defaults";
import { getContent } from "@/lib/content";
import { CONTENT_TAG } from "@/lib/supabase-config";
import { serverClient } from "@/lib/supabase-server";
import { bingGet, bingKey, bingPost, bingUserSites, pick, sameSite } from "@/lib/seo/bing";
import { fetchLive, hasBingMeta, isProduction, parseSitemap, readEngine, writeEngine, type BingState, type IndexNowState } from "@/lib/seo/engines";

/**
 * «Configurar Bing automáticamente» (pedido de Alejandro, 2026-12-16). Bing también alimenta a ChatGPT y Copilot.
 * 1. GetUserSites; si https://www.prep4sales.com/ no está, AddSite.
 * 2. Si no está verificado: guarda el AuthenticationCode en la configuración SEO (el <head> publica la meta
 *    msvalidate.01) y, ANTES de refrescar nada, baja la portada en vivo. Si la meta ya está, VerifySite de inmediato.
 *    Solo si no está, refresca la caché de la web, revisa una vez más y, si aún no se ve, pide otro toque.
 *    (Sin esa revisión el botón refrescaba cada vez y nunca llegaba a verificar.)
 * 3. Verificado y en producción: SubmitFeed con el sitemap, GetUrlSubmissionQuota y SubmitUrlBatch hasta la cuota.
 * 4. Guarda el estado en web_seo_engines (no es contenido: no publica ni toca el historial).
 * Se puede repetir sin riesgo.
 */

export type BingStep = { label: string; ok: boolean; detail?: string };
export type BingSetupResult = { ok: boolean; again?: boolean; steps: BingStep[]; error?: string; state?: BingState; code?: string };

const SITE = `${SITE_URL}/`;
const SITEMAP = `${SITE_URL}/sitemap.xml`;

/** Guarda el código en seo.bingVerification de lo publicado (y del borrador, si hay). true si cambió algo. */
async function saveCode(sb: SupabaseClient, code: string): Promise<{ changed: boolean; error?: string }> {
  const { data, error } = await sb.from("web_docs").select("stage, body").eq("site", SITE_KEY);
  if (error) return { changed: false, error: error.message };
  const rows = (data ?? []) as { stage: string; body: Record<string, unknown> | null }[];
  const withCode = (body: Record<string, unknown> | null) => {
    const b = body ?? {};
    const seo = (b.seo && typeof b.seo === "object" ? b.seo : {}) as Record<string, unknown>;
    return { body: { ...b, seo: { ...seo, bingVerification: code } }, same: seo.bingVerification === code };
  };
  const pub = rows.find((r) => r.stage === "published");
  const p = withCode(pub?.body ?? null);
  let changed = false;
  if (!pub) {
    const { error: e } = await sb.from("web_docs").insert({ site: SITE_KEY, stage: "published", body: p.body });
    if (e) return { changed: false, error: e.message };
    changed = true;
  } else if (!p.same) {
    // Solo el cuerpo: no se toca updated_at, que es la fecha de cambio de las páginas en el sitemap.
    const { error: e } = await sb.from("web_docs").update({ body: p.body }).eq("site", SITE_KEY).eq("stage", "published");
    if (e) return { changed: false, error: e.message };
    changed = true;
  }
  const draft = rows.find((r) => r.stage === "draft");
  if (draft) {
    const d = withCode(draft.body);
    if (!d.same) await sb.from("web_docs").update({ body: d.body }).eq("site", SITE_KEY).eq("stage", "draft");
  }
  return { changed };
}

const liveMeta = async (code: string) => {
  const r = await fetchLive(SITE);
  return r.ok ? { ok: true as const, has: hasBingMeta(r.text, code) } : r;
};

export async function bingSetup(): Promise<BingSetupResult> {
  const sb = await serverClient();
  const { data: editor, error: permErr } = await sb.rpc("is_web_editor");
  if (permErr || editor !== true) return { ok: false, steps: [], error: "No tienes permiso." };
  const apiKey = bingKey();
  if (!apiKey) return { ok: false, steps: [], error: "Falta la llave BING_WEBMASTER_API_KEY en el proyecto prep4sales-web de Vercel (Bing Webmaster Tools › Configuración › Acceso a API)." };

  const steps: BingStep[] = [];
  const prev = (await readEngine<BingState>(sb, "bing")).row?.state ?? {};
  const now = () => new Date().toISOString();
  const state: BingState = { ...prev, siteUrl: SITE, error: null, waitingMeta: false };
  const finish = async (r: Omit<BingSetupResult, "state">): Promise<BingSetupResult> => {
    state.checkedAt = now();
    state.error = r.ok ? null : (r.error ?? steps.find((s) => !s.ok)?.detail ?? null);
    const e = await writeEngine(sb, "bing", state);
    if (e) steps.push({ label: "Guardar estado", ok: false, detail: /does not exist|Could not find|schema cache/i.test(e) ? "Falta aplicar supabase/web_seo_engines.sql en la base." : e });
    return { ...r, state };
  };

  // 1) ¿Está el sitio en la cuenta? Si no, se agrega.
  let list = await bingUserSites(apiKey);
  if (!list.ok) return finish({ ok: false, steps, error: `Bing: ${list.error}` });
  let site = list.sites.find((s) => sameSite(s.url, SITE));
  if (!site) {
    const add = await bingPost(apiKey, "AddSite", { siteUrl: SITE });
    if (!add.ok) return finish({ ok: false, steps: [...steps, { label: "Agregar sitio a Bing", ok: false, detail: add.error }] });
    list = await bingUserSites(apiKey);
    site = list.ok ? list.sites.find((s) => sameSite(s.url, SITE)) : undefined;
    if (!site) return finish({ ok: false, steps: [...steps, { label: "Agregar sitio a Bing", ok: false, detail: "Bing no lo muestra todavía. Vuelve a intentar en un minuto." }] });
    steps.push({ label: "Sitio agregado a Bing", ok: true, detail: SITE });
  } else steps.push({ label: "Sitio en Bing", ok: true, detail: SITE });

  // 2) Verificación.
  const code = site.code;
  if (site.verified) {
    steps.push({ label: "Sitio verificado", ok: true });
    state.verified = true;
    state.verifiedAt ??= now();
    // Bing vuelve a revisar la meta de vez en cuando: si el código no está en SEO, se guarda y se publica.
    if (code) {
      const saved = await saveCode(sb, code);
      if (saved.changed) updateTag(CONTENT_TAG);
    }
  } else {
    state.verified = false;
    if (!code) return finish({ ok: false, steps: [...steps, { label: "Verificación", ok: false, detail: "Bing no entregó el código de verificación (AuthenticationCode)." }] });
    const saved = await saveCode(sb, code);
    if (saved.error) return finish({ ok: false, steps: [...steps, { label: "Guardar el código en SEO", ok: false, detail: saved.error }] });
    steps.push({ label: "Código msvalidate.01 en SEO", ok: true, detail: saved.changed ? "Guardado." : "Ya estaba guardado." });

    // La revisión que evita el bucle: primero se mira la portada en vivo; solo si falta la meta se refresca.
    let live = await liveMeta(code);
    if (live.ok && !live.has) {
      updateTag(CONTENT_TAG);
      await new Promise((r) => setTimeout(r, 2500));
      live = await liveMeta(code);
    }
    if (!live.ok) return finish({ ok: false, steps: [...steps, { label: "Revisar la portada", ok: false, detail: live.error }] });
    if (!live.has) {
      state.waitingMeta = true;
      steps.push({ label: "Meta en la portada", ok: false, detail: "Se publicó el código; la web tarda un momento en mostrarlo. Toca el botón otra vez en un minuto." });
      return finish({ ok: false, again: true, steps, code });
    }
    steps.push({ label: "Meta en la portada", ok: true, detail: "Ya se ve en www.prep4sales.com." });
    const v = await bingPost(apiKey, "VerifySite", { siteUrl: SITE });
    if (!v.ok || v.d === false) {
      return finish({ ok: false, steps: [...steps, { label: "Verificar en Bing", ok: false, detail: v.ok ? "Bing aún no la acepta. Vuelve a intentar en unos minutos." : v.error }], code });
    }
    state.verified = true;
    state.verifiedAt = now();
    steps.push({ label: "Sitio verificado", ok: true, detail: "Listo." });
  }

  // 3) Sitemap y páginas: solo en producción y con la indexación encendida.
  const c = await getContent();
  if (!isProduction(SITE_URL) || !c.seo.indexing) {
    steps.push({ label: "Sitemap y páginas", ok: true, detail: "Se envían solo desde www.prep4sales.com con la indexación encendida." });
    return finish({ ok: true, steps, code });
  }
  const feed = await bingPost(apiKey, "SubmitFeed", { siteUrl: SITE, feedUrl: SITEMAP });
  if (!feed.ok) steps.push({ label: "Sitemap en Bing", ok: false, detail: feed.error });
  else {
    state.sitemapAt = now();
    steps.push({ label: "Sitemap en Bing", ok: true, detail: `Enviado ${SITEMAP}.` });
  }
  const quota = await bingGet(apiKey, "GetUrlSubmissionQuota", { siteUrl: SITE });
  const daily = quota.ok ? Number(pick(quota.d, "DailyQuota")) : NaN;
  state.dailyQuota = Number.isFinite(daily) ? daily : null;
  const sm = await fetchLive(SITEMAP);
  if (!sm.ok) steps.push({ label: "Páginas a Bing", ok: false, detail: sm.error });
  else if (!quota.ok) steps.push({ label: "Páginas a Bing", ok: false, detail: `Cuota: ${quota.error}` });
  else {
    const urls = parseSitemap(sm.text).map((u) => u.loc).slice(0, Math.max(0, daily));
    if (!urls.length) steps.push({ label: "Páginas a Bing", ok: daily > 0 ? false : true, detail: daily > 0 ? "El sitemap no trae páginas." : "La cuota de hoy ya se usó; mañana se puede repetir." });
    else {
      const b = await bingPost(apiKey, "SubmitUrlBatch", { siteUrl: SITE, urlList: urls });
      if (!b.ok) steps.push({ label: "Páginas a Bing", ok: false, detail: b.error });
      else {
        state.urlsSent = urls.length;
        state.urlsAt = now();
        steps.push({ label: "Páginas a Bing", ok: true, detail: `${urls.length} enviadas (cuota diaria: ${daily}).` });
      }
    }
  }
  return finish({ ok: steps.every((s) => s.ok), steps, code });
}

/** Estado guardado, para el bloque del panel. */
export async function bingStatus(): Promise<{ ok: boolean; bing?: BingState | null; indexnow?: IndexNowState | null; error?: string }> {
  const sb = await serverClient();
  const { data: editor, error } = await sb.rpc("is_web_editor");
  if (error || editor !== true) return { ok: false, error: "No tienes permiso." };
  const [b, i] = await Promise.all([readEngine<BingState>(sb, "bing"), readEngine<IndexNowState>(sb, "indexnow")]);
  const err = b.error ?? i.error;
  if (err) return { ok: false, error: /does not exist|Could not find|schema cache/i.test(err) ? "Falta aplicar supabase/web_seo_engines.sql en la base." : err };
  return { ok: true, bing: b.row?.state ?? null, indexnow: i.row?.state ?? null };
}
