/**
 * Presencia comercial de cada producto (Productos y menú › <producto> › Presencia comercial).
 * Adaptado de Shopin (TheSquishBox, src/lib/presence.ts). Prep4Sales vende servicios de software, no es una
 * tienda: el modo útil es online (todo por internet) u home (también visita la oficina del cliente), siempre
 * sin dirección pública, y el tipo de negocio es ProfessionalService. Sin dependencias de servidor.
 */

export type PresenceMode = "online" | "home";
export type CoverageKind = "city" | "country";
export type Presence = { mode: PresenceMode; country: string; city: string; coverage: CoverageKind; areas: string[] };

export const MODE_LABEL: Record<PresenceMode, string> = {
  online: "Todo por internet (demo y atención en línea)",
  home: "En línea y con visitas a la oficina del cliente",
};
export const COVERAGE_LABEL: Record<CoverageKind, string> = { city: "Solo la ciudad", country: "Todo el país" };

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Lo guardado en el contenido, limpio y con valores por defecto (Perú, todo el país, online). */
export function presenceOf(raw: unknown): Presence {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const mode = str(r.mode).toLowerCase();
  const coverage = str(r.coverage).toLowerCase();
  const country = str(r.country).toUpperCase();
  const areas = (Array.isArray(r.areas) ? r.areas : typeof r.areas === "string" ? r.areas.split(/[\n,]/) : []).map(str).filter((a) => a && a.length <= 80);
  return {
    mode: mode === "home" ? "home" : "online",
    country: /^[A-Z]{2}$/.test(country) ? country : "PE",
    city: str(r.city).slice(0, 80),
    coverage: coverage === "city" ? "city" : "country",
    areas: [...new Set(areas)].slice(0, 30),
  };
}

/** Zonas que atiende, en palabras (para el panel). */
export function coverageText(p: Presence): string {
  const extra = p.areas.length ? ` + ${p.areas.join(", ")}` : "";
  return p.coverage === "country" ? `Todo el país (${p.country})${extra}` : `${p.city || "La ciudad"} (${p.country})${extra}`;
}

/** areaServed de schema.org: país o ciudad, más las zonas extra. */
export function areaServedLd(p: Presence): unknown {
  const country = { "@type": "Country", name: p.country };
  const city = p.city ? { "@type": "City", name: p.city, containedInPlace: country } : null;
  const base = p.coverage === "city" && city ? city : country;
  const extra = p.areas.map((name) => ({ "@type": "Place", name }));
  return extra.length ? [base, ...extra] : base;
}

/**
 * JSON-LD de la landing de un producto: ProfessionalService de área de servicio (sin dirección pública), ligado a
 * la organización Prep4Sales (#org del layout). No se manda SoftwareApplication: Google lo marca como inválido
 * sin precio ni reseñas, y no hay que inventarlos.
 */
export function productLd(o: { siteUrl: string; path: string; name: string; description: string; image?: string; presence: Presence; category: string }) {
  const url = `${o.siteUrl}${o.path}`;
  const org = { "@id": `${o.siteUrl}/#org` };
  const p = o.presence;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": `${url}#service`,
        name: `${o.name} · Prep4Sales`,
        url,
        description: o.description,
        ...(o.image ? { image: o.image } : {}),
        parentOrganization: org,
        areaServed: areaServedLd(p),
        // Negocio de área de servicio: sin calle; solo ciudad y país.
        address: { "@type": "PostalAddress", addressCountry: p.country, ...(p.city ? { addressLocality: p.city } : {}) },
        knowsAbout: o.category,
      },
    ],
  };
}

export const ldScript = (ld: unknown) => JSON.stringify(ld).replace(/</g, "\\u003c");
