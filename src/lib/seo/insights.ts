/**
 * Oportunidades y diagnóstico por reglas, sobre el informe de Search Console de un producto (web_seo_report).
 * Copiado de Shopin (TheSquishBox, src/lib/seo/insights.ts). Cada una separa el hecho (con números), la
 * hipótesis y la acción. Nunca cambian la web solas. Con pocas impresiones no se alerta.
 */
import { ctr, fmtInt, fmtPct, fmtPos, pagePath, type SeoReport } from "./report";

/** Umbrales: los mismos valores por defecto de Shopin (seo_rules). */
export const SEO_RULES = { minImpressions: 20, page2From: 11, page2To: 20, lowCtrMaxPos: 5, dropPct: 30, dropMinImpressions: 100 };
export type SeoRules = typeof SEO_RULES;

/** Pestaña de /admin donde se edita lo que Google muestra de una página. */
export type EditTab = "seo" | "lqoti" | "lshopin" | "textos" | "kw" | "resumen";

export type InsightKind = "page2" | "lowctr" | "new" | "kwmiss" | "kwpage" | "drop" | "pagedrop";

export type Insight = {
  key: string;
  kind: InsightKind;
  title: string;
  fact: string;
  why: string;
  action: string;
  edit?: { tab: EditTab; label: string };
  /** Búsqueda para agregar a Palabras clave con un toque. */
  addKeyword?: string;
  /** Para ordenar: impresiones en juego. */
  weight: number;
};

export const INSIGHT_LABEL: Record<InsightKind, string> = {
  page2: "Página 2",
  lowctr: "Pocos clics",
  new: "Búsqueda nueva",
  kwmiss: "Sin aparecer",
  kwpage: "Otra página",
  drop: "Caída",
  pagedrop: "Caída",
};

/** CTR esperado por posición (aprox.). */
const EXPECTED_CTR = [0.28, 0.15, 0.1, 0.07, 0.05, 0.04, 0.03, 0.025, 0.02, 0.02];
const expectedCtr = (pos: number) => EXPECTED_CTR[Math.min(EXPECTED_CTR.length, Math.max(1, Math.round(pos))) - 1];

/** Dónde se edita lo que Google muestra de una página de www.prep4sales.com. */
export function editFor(url: string | null): { tab: EditTab; label: string } {
  const p = pagePath(url);
  if (p === "/qoti" || p.startsWith("/qoti/")) return { tab: "lqoti", label: "Editar Landing Qoti" };
  if (p === "/shopin" || p.startsWith("/shopin/")) return { tab: "lshopin", label: "Editar Landing Shopin" };
  if (p === "Portada") return { tab: "textos", label: "Editar portada" };
  return { tab: "seo", label: "Ir a SEO y Google" };
}

const q = (s: string) => `«${s}»`;

export function seoInsights(r: SeoReport, rules: SeoRules = SEO_RULES): Insight[] {
  const out: Insight[] = [];
  const min = rules.minImpressions;
  const days = r.totals.days || 28;
  const span = `${days} días`;
  const covered = new Set<string>();

  // 1. Página 2: muy cerca de la primera página.
  for (const x of r.queries) {
    if (x.position == null || x.impressions < min || x.position < rules.page2From || x.position > rules.page2To) continue;
    covered.add(x.query);
    out.push({
      key: `page2:${x.query}`,
      kind: "page2",
      title: `Estás en la página 2 de Google para ${q(x.query)}`,
      fact: `Posición media ${fmtPos(x.position)}: Google te mostró ${fmtInt(x.impressions)} veces en ${span} y recibiste ${fmtInt(x.clicks)} clics.`,
      why: "Casi nadie pasa a la página 2. Subir unos puestos multiplica las visitas.",
      action: `Usa ${q(x.query)} en el título, la descripción y el texto de la página que más se acerca a esa búsqueda.${x.targeted ? "" : " Agrégala a tus palabras clave para seguirla."}`,
      addKeyword: x.targeted ? undefined : x.query,
      weight: x.impressions * 2,
    });
  }

  // 2. Sale arriba pero casi nadie entra.
  for (const x of r.queries) {
    if (x.position == null || x.position > rules.lowCtrMaxPos || x.impressions < min || covered.has(x.query)) continue;
    const c = ctr(x.clicks, x.impressions) ?? 0;
    const exp = expectedCtr(x.position);
    if (c >= exp / 2) continue;
    covered.add(x.query);
    out.push({
      key: `lowctr:${x.query}`,
      kind: "lowctr",
      title: `Sales arriba para ${q(x.query)}, pero casi nadie entra`,
      fact: `Posición media ${fmtPos(x.position)} con ${fmtInt(x.impressions)} impresiones y solo ${fmtPct(c)} de clics (en esa posición se espera cerca de ${fmtPct(exp)}).`,
      why: "El título o la descripción que ve la gente en Google no convence, o no responde lo que busca.",
      action: "Haz el título y la descripción más atractivos: qué resuelve, para quién es y qué gana quien entra (demo, prueba, precio).",
      weight: x.impressions * (exp - c) * 10,
    });
  }

  // 3. Búsquedas nuevas que todavía no sigues (umbral a la mitad: interesa verlas temprano).
  const minNew = Math.max(5, Math.round(min / 2));
  for (const x of r.queries) {
    if (x.targeted || x.prev_impressions > 0 || x.impressions < minNew || covered.has(x.query)) continue;
    if (x.first_day && x.first_day < r.from) continue;
    out.push({
      key: `new:${x.query}`,
      kind: "new",
      title: `Nueva búsqueda: ${q(x.query)}`,
      fact: `Google empezó a mostrarte por esta búsqueda: ${fmtInt(x.impressions)} veces en ${span}${x.position != null ? `, posición media ${fmtPos(x.position)}` : ""}.`,
      why: "Es una búsqueda real de posibles clientes que no estaba en tus palabras clave.",
      action: "Agrégala a tus palabras clave para ver cómo evoluciona, y úsala en los textos de la landing si encaja con el producto.",
      addKeyword: x.query,
      weight: x.impressions,
    });
  }

  // 4. Palabras clave que Google todavía no muestra (solo si el producto ya tiene datos). Van juntas en una sola.
  const missing = r.totals.impressions >= min * 5 ? r.keywords.filter((k) => k.active && !k.is_brand && k.impressions === 0 && k.priority !== 3) : [];
  if (missing.length) {
    const top = [...missing].sort((a, b) => a.priority - b.priority).slice(0, 6);
    const one = missing.length === 1 ? missing[0] : null;
    out.push({
      key: `kwmiss:${r.to.slice(0, 7)}`,
      kind: "kwmiss",
      title: one ? `Google todavía no te muestra para ${q(one.phrase)}` : `Google todavía no te muestra para ${missing.length} de tus palabras clave`,
      fact: `Cero impresiones en ${span}: ${top.map((k) => q(k.phrase)).join(", ")}${missing.length > top.length ? ` y ${missing.length - top.length} más` : ""}.`,
      why: "Google no encuentra una página del producto que hable de eso, o todavía no la relaciona con esas búsquedas.",
      action: "Elige qué página debería salir para cada una (Palabras clave › Editar › Página objetivo) y usa esas palabras en su título, su descripción y sus textos. Si alguna no tiene que ver con el producto, páusala.",
      edit: one?.target_url ? editFor(one.target_url) : { tab: "kw", label: "Ir a Palabras clave" },
      weight: min * Math.min(missing.length, 5),
    });
  }

  // 5. Google muestra otra página que la elegida.
  for (const k of r.keywords) {
    if (!k.active || !k.target_url || !k.page || k.impressions < min) continue;
    const want = pagePath(k.target_url);
    const got = pagePath(k.page);
    if (!want || !got || want === got) continue;
    out.push({
      key: `kwpage:${k.id}`,
      kind: "kwpage",
      title: `Para ${q(k.phrase)} Google muestra otra página`,
      fact: `Querías ${pagePath(k.target_url)}, pero Google muestra sobre todo ${pagePath(k.page)} (${fmtInt(k.impressions)} impresiones).`,
      why: "La otra página usa más esas palabras, o la elegida no las tiene en el título.",
      action: `Usa ${q(k.phrase)} en el título y la descripción de ${pagePath(k.target_url)}, o cambia la página objetivo si la de Google te sirve.`,
      edit: editFor(k.target_url),
      weight: k.impressions,
    });
  }

  // 6. Caídas fuertes (producto y páginas).
  const t = r.totals;
  const fell = (cur: number, prev: number) => prev > 0 && ((prev - cur) / prev) * 100 >= rules.dropPct;
  if (t.prev_impressions >= rules.dropMinImpressions && (fell(t.impressions, t.prev_impressions) || fell(t.clicks, t.prev_clicks))) {
    const lostPos = t.position != null && t.prev_position != null && t.position - t.prev_position >= 1;
    out.push({
      key: `drop:${r.to}`,
      kind: "drop",
      title: "Bajaron las visitas desde Google",
      fact: `Impresiones: ${fmtInt(t.impressions)} contra ${fmtInt(t.prev_impressions)} del período anterior. Clics: ${fmtInt(t.clicks)} contra ${fmtInt(t.prev_clicks)}.`,
      why: lostPos
        ? `Tu posición media empeoró de ${fmtPos(t.prev_position)} a ${fmtPos(t.position)}: la competencia te pasó o cambió algo en las páginas.`
        : "La posición se mantiene, así que probablemente se busca menos (temporada, fin de campaña).",
      action: lostPos ? "Revisa qué páginas cayeron más y si cambiaste textos o títulos hace poco (Historial)." : "Compara con el mismo mes del año pasado cuando haya historia, y prepara la próxima campaña.",
      edit: { tab: "resumen", label: "Ver Resumen" },
      weight: t.prev_impressions - t.impressions,
    });
  }
  for (const p of r.pages) {
    if (p.prev_impressions < rules.dropMinImpressions / 2 || !fell(p.impressions, p.prev_impressions)) continue;
    out.push({
      key: `pagedrop:${pagePath(p.page)}:${r.to}`,
      kind: "pagedrop",
      title: `Cayó ${pagePath(p.page)} en Google`,
      fact: `${fmtInt(p.impressions)} impresiones contra ${fmtInt(p.prev_impressions)} del período anterior.`,
      why: "Puede ser un cambio de texto o que otra página tuya le quitó lugar.",
      action: "Revisa que la página siga publicada y con el mismo título que funcionaba.",
      edit: editFor(p.page),
      weight: p.prev_impressions - p.impressions,
    });
  }

  return out.sort((a, b) => b.weight - a.weight).slice(0, 40);
}
