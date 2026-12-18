import { CONTENT_TAG, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

/** Servicio adicional ACTIVO del panel de Shopin (platform_services), tal como lo expone web_shopin_services(). */
export type ShopinService = {
  id: string;
  name: string;
  summary: string | null;
  details: string | null;
  price: number | string | null;
  price_from: boolean | null;
  billing: string | null;
  min_months: number | null;
  quote: boolean | null;
  sort: number | null;
};

/**
 * Servicios activos de Shopin. La fuente es el panel de Shopin: si allí se apaga uno, deja de salir aquí.
 * Si la base falla, la lista sale vacía (la sección se oculta): nunca se muestra un servicio que no esté activo.
 */
export async function getShopinServices(): Promise<ShopinService[]> {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/web_shopin_services`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${SUPABASE_KEY}`, "content-type": "application/json" },
      body: "{}",
      // Se refresca sola cada 10 minutos, o al instante al publicar en /admin.
      next: { tags: [CONTENT_TAG], revalidate: 600 },
    });
    if (!r.ok) return [];
    const rows = (await r.json()) as ShopinService[];
    return Array.isArray(rows) ? rows.filter((s) => s && s.id && s.name) : [];
  } catch {
    return [];
  }
}

const BILLING: Record<string, string> = { once: "pago único", monthly: "al mes", yearly: "al año" };

/** Precio de vitrina en soles, o null si se cotiza o no tiene precio cargado. */
export function servicePrice(s: ShopinService): { amount: string; from: boolean; billing: string } | null {
  const n = s.price === null || s.price === undefined || s.price === "" ? NaN : Number(s.price);
  if (s.quote || !Number.isFinite(n) || n <= 0) return null;
  return { amount: `S/ ${n.toFixed(2)}`, from: !!s.price_from, billing: BILLING[s.billing ?? ""] ?? "" };
}
