/**
 * Cliente mínimo de la API JSON de Bing Webmaster Tools (solo servidor).
 * https://ssl.bing.com/webmaster/api.svc/json/METODO?apikey=LLAVE
 * La llave vive en BING_WEBMASTER_API_KEY (variable de Vercel), nunca en el código.
 * Las respuestas vienen dentro de «d» y las claves pueden venir en mayúsculas o minúsculas: se leen sin distinguir.
 */

const BING = "https://ssl.bing.com/webmaster/api.svc/json";

export type BingCall = { ok: true; d: unknown } | { ok: false; error: string };

/** Lee una clave sin distinguir mayúsculas ni minúsculas. */
export const pick = (o: unknown, k: string): unknown => {
  if (!o || typeof o !== "object") return undefined;
  const hit = Object.keys(o).find((x) => x.toLowerCase() === k.toLowerCase());
  return hit ? (o as Record<string, unknown>)[hit] : undefined;
};

export const bingKey = (): string | null => process.env.BING_WEBMASTER_API_KEY?.trim() || null;

async function call(apiKey: string, method: string, params: Record<string, string>, body?: unknown): Promise<BingCall> {
  const q = new URLSearchParams({ ...params, apikey: apiKey });
  try {
    const res = await fetch(`${BING}/${method}?${q}`, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined ? undefined : { "content-type": "application/json; charset=utf-8" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const text = await res.text();
    let j: unknown = {};
    try {
      j = text ? JSON.parse(text) : {};
    } catch {
      j = { Message: text.slice(0, 200) };
    }
    if (!res.ok) return { ok: false, error: String(pick(j, "Message") ?? `Bing respondió ${res.status}`) };
    const d = pick(j, "d");
    return { ok: true, d: d === undefined ? j : d };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Bing no respondió." };
  }
}

export const bingGet = (apiKey: string, method: string, params: Record<string, string> = {}) => call(apiKey, method, params);
export const bingPost = (apiKey: string, method: string, body: Record<string, unknown>) => call(apiKey, method, {}, body);

export type BingSite = { url: string; verified: boolean; code: string };

/** GetUserSites, ya leído: URL, si está verificado y el código de la meta msvalidate.01. */
export async function bingUserSites(apiKey: string): Promise<{ ok: true; sites: BingSite[] } | { ok: false; error: string }> {
  const r = await bingGet(apiKey, "GetUserSites");
  if (!r.ok) return r;
  const list = Array.isArray(r.d) ? r.d : [];
  return {
    ok: true,
    sites: list.map((s) => ({
      url: String(pick(s, "Url") ?? ""),
      verified: pick(s, "IsVerified") === true,
      code: String(pick(s, "AuthenticationCode") ?? "").trim(),
    })),
  };
}

/** Misma URL de sitio, sin importar mayúsculas ni la barra final. */
export const sameSite = (a: string, b: string) => a.trim().toLowerCase().replace(/\/+$/, "") === b.trim().toLowerCase().replace(/\/+$/, "");
