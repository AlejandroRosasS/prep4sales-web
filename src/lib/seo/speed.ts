/**
 * Velocidad en celular (PageSpeed Insights, tabla web_seo_speed). Umbrales de Google para Core Web Vitals:
 * https://web.dev/articles/vitals · Sin dependencias de servidor. Adaptado de Shopin (src/lib/seo/speed.ts).
 */
export type SpeedRow = {
  url: string;
  checked_at: string;
  score: number | null;
  lcp_ms: number | null;
  cls: number | null;
  tbt_ms: number | null;
  fcp_ms: number | null;
  field_lcp_ms: number | null;
  field_inp_ms: number | null;
  field_cls: number | null;
  field_category: string | null;
  error: string | null;
};

export type Grade = "good" | "mid" | "bad";

export const gradeScore = (s: number) => (s >= 90 ? "good" : s >= 50 ? "mid" : "bad") as Grade;
export const gradeLcp = (ms: number) => (ms <= 2500 ? "good" : ms <= 4000 ? "mid" : "bad") as Grade;
export const gradeCls = (v: number) => (v <= 0.1 ? "good" : v <= 0.25 ? "mid" : "bad") as Grade;
export const gradeInp = (ms: number) => (ms <= 200 ? "good" : ms <= 500 ? "mid" : "bad") as Grade;
export const gradeTbt = (ms: number) => (ms <= 200 ? "good" : ms <= 600 ? "mid" : "bad") as Grade;

export const GRADE_LABEL: Record<Grade, string> = { good: "Rápida", mid: "Mejorable", bad: "Lenta" };

export const fmtSec = (ms: number | null) => (ms == null ? "—" : `${(ms / 1000).toLocaleString("es-PE", { maximumFractionDigits: 1 })} s`);
export const fmtMs = (ms: number | null) => (ms == null ? "—" : `${Math.round(ms).toLocaleString("es-PE")} ms`);
export const fmtCls = (v: number | null) => (v == null ? "—" : Number(v).toLocaleString("es-PE", { maximumFractionDigits: 2 }));

/** La landing primero; después por URL. */
export const speedSort = (rows: SpeedRow[], landing: string): SpeedRow[] =>
  rows.slice().sort((a, b) => (a.url === landing ? -1 : b.url === landing ? 1 : a.url.localeCompare(b.url)));

/** Qué arreglar primero en una página, en palabras simples. */
export function speedTip(r: SpeedRow): string | null {
  if (r.lcp_ms != null && gradeLcp(r.lcp_ms) !== "good") return "El título o la ilustración principal tardan en aparecer: revisa que la imagen de arriba sea liviana (en /admin › Imágenes) y que no haya videos o fuentes pesadas al inicio.";
  if (r.cls != null && gradeCls(Number(r.cls)) !== "good") return "La página «salta» mientras carga: suele ser una imagen o un bloque sin tamaño fijo.";
  if (r.tbt_ms != null && gradeTbt(r.tbt_ms) !== "good") return "El celular se traba al cargar: suele ser por scripts externos (etiqueta de Google, chats, píxeles). Quita los que no uses.";
  return null;
}
