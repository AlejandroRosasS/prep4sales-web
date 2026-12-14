type DL = unknown[];

/**
 * Registra un evento de conversión.
 * - Con Tag Manager (GTM-…): se empuja al dataLayer y lo toma un activador «Evento personalizado».
 * - Con etiqueta de Google (G-…): además se manda con gtag(), que es lo único que gtag.js lee.
 */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { dataLayer?: DL; gtag?: (...a: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...params });
  if (typeof w.gtag === "function") w.gtag("event", event, params);
}
