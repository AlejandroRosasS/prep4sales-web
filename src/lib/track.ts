type DL = Record<string, unknown>[];

/** Empuja un evento al dataLayer de GTM (no hace nada si GTM no está instalado). */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { dataLayer?: DL };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...params });
}
