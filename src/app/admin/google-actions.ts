"use server";
import { serverClient } from "@/lib/supabase-server";
import { SCOPES, googleApi, serviceAccount } from "@/lib/google";

/**
 * Configuración de Google de la web (pedido de Alejandro, 2026-12-14): con la misma cuenta de
 * servicio que usa Shopin, deja lista la medición de la etiqueta de Google que está en SEO y Google.
 * - Analytics 4: busca la propiedad dueña del ID G-, marca `generate_lead` como evento clave
 *   (lo mandan Contacto y «Quiero mi tienda») y sube la retención a 14 meses.
 * - Search Console: si la cuenta de servicio tiene acceso, envía el sitemap.
 * Lo que la API no permite (importar la conversión en Google Ads) queda como paso manual.
 * Se puede repetir: solo crea lo que falta.
 */

const ADMIN = "https://analyticsadmin.googleapis.com/v1beta";
const WM = "https://www.googleapis.com/webmasters/v3";
const EDIT = [SCOPES.analyticsEdit];
const HOST = "www.prep4sales.com";

export type GoogleStep = { label: string; ok: boolean; detail?: string };
export type GoogleSetupResult = { ok: boolean; email: string | null; steps: GoogleStep[]; error?: string };

type Summary = { account: string; displayName?: string; propertySummaries?: { property: string; displayName?: string }[] };
type Stream = { name: string; type?: string; webStreamData?: { measurementId?: string; defaultUri?: string } };

const already = (e: { status?: string; code?: number }) => e.status === "ALREADY_EXISTS" || e.code === 409;

export async function googleSetup(rawId: string): Promise<GoogleSetupResult> {
  const sb = await serverClient();
  const { data: editor, error } = await sb.rpc("is_web_editor");
  if (error || editor !== true) return { ok: false, email: null, steps: [], error: "No tienes permiso." };

  const sa = serviceAccount();
  if (!sa) return { ok: false, email: null, steps: [], error: "Falta la variable GA_SERVICE_ACCOUNT en el proyecto prep4sales-web de Vercel (el mismo JSON que usa Shopin)." };
  const email = sa.client_email;
  const steps: GoogleStep[] = [];

  const id = rawId.trim().toUpperCase();
  if (!/^G-[A-Z0-9]{4,20}$/.test(id)) {
    steps.push({ label: "Analytics", ok: false, detail: "Pon el ID de la etiqueta de Google (G-…) en el campo de arriba y publica." });
  } else {
    // 1) Propiedad dueña del ID G-, entre las que ve la cuenta de servicio.
    const sums = await googleApi<{ accountSummaries?: Summary[] }>(EDIT, "GET", `${ADMIN}/accountSummaries?pageSize=200`);
    let property: string | null = null;
    let stream: Stream | null = null;
    if (!sums.ok) steps.push({ label: "Analytics", ok: false, detail: sums.error });
    else {
      outer: for (const a of sums.data.accountSummaries ?? []) {
        for (const p of a.propertySummaries ?? []) {
          const s = await googleApi<{ dataStreams?: Stream[] }>(EDIT, "GET", `${ADMIN}/${p.property}/dataStreams`);
          const hit = s.ok ? (s.data.dataStreams ?? []).find((d) => d.webStreamData?.measurementId === id) : undefined;
          if (hit) {
            property = p.property;
            stream = hit;
            steps.push({ label: "Propiedad de Analytics", ok: true, detail: `${p.displayName ?? p.property} (cuenta ${a.displayName ?? a.account})` });
            break outer;
          }
        }
      }
      if (!property) {
        steps.push({
          label: "Propiedad de Analytics",
          ok: false,
          detail: `La cuenta de servicio no ve la propiedad de ${id}. En Analytics › Administrar › Gestión de acceso a la cuenta, agrega ${email} como Editor y vuelve a intentar.`,
        });
      }
    }

    if (property) {
      // 2) Evento clave generate_lead.
      const k = await googleApi(EDIT, "POST", `${ADMIN}/${property}/keyEvents`, { eventName: "generate_lead", countingMethod: "ONCE_PER_EVENT" });
      steps.push({ label: "Evento clave generate_lead", ok: k.ok || already(k), detail: k.ok ? "Marcado." : already(k) ? "Ya estaba marcado." : k.error });

      // 3) Retención de datos: 14 meses.
      const r = await googleApi(EDIT, "PATCH", `${ADMIN}/${property}/dataRetentionSettings?updateMask=eventDataRetention`, { eventDataRetention: "FOURTEEN_MONTHS" });
      steps.push({ label: "Retención de 14 meses", ok: r.ok, detail: r.ok ? undefined : r.error });

      // 4) URL del flujo web (solo se informa).
      const uri = stream?.webStreamData?.defaultUri ?? "";
      steps.push({
        label: "Flujo web",
        ok: uri.includes("prep4sales.com"),
        detail: uri ? `Apunta a ${uri}.` : "Sin URL.",
      });
    }
  }

  // 5) Search Console: enviar el sitemap si la cuenta de servicio tiene acceso.
  const sites = await googleApi<{ siteEntry?: { siteUrl: string; permissionLevel: string }[] }>([SCOPES.webmasters], "GET", `${WM}/sites`);
  if (!sites.ok) steps.push({ label: "Search Console", ok: false, detail: sites.error });
  else {
    const list = sites.data.siteEntry ?? [];
    const site =
      list.find((s) => s.siteUrl === `https://${HOST}/` && s.permissionLevel !== "siteUnverifiedUser") ??
      list.find((s) => s.siteUrl === "sc-domain:prep4sales.com" && s.permissionLevel !== "siteUnverifiedUser");
    if (!site) {
      steps.push({
        label: "Search Console",
        ok: false,
        detail: `La cuenta de servicio no tiene acceso. En Search Console › Configuración › Usuarios y permisos, agrega ${email} con permiso Completo y vuelve a intentar.`,
      });
    } else {
      const feed = encodeURIComponent(`https://${HOST}/sitemap.xml`);
      const s = await googleApi([SCOPES.webmasters], "PUT", `${WM}/sites/${encodeURIComponent(site.siteUrl)}/sitemaps/${feed}`);
      steps.push({ label: "Sitemap en Search Console", ok: s.ok, detail: s.ok ? `Enviado a ${site.siteUrl}.` : s.error });
    }
  }

  return { ok: steps.every((s) => s.ok), email, steps };
}
