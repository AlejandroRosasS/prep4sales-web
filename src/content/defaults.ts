// Contenido por defecto del sitio. El gestor de contenido (/admin) guarda en la
// base solo lo que se edita; al leer, lo publicado se mezcla sobre esto, así que
// una clave nueva agregada aquí aparece sin migrar datos.

import { companyDefaults, legalDefaults } from "./legal";
import { qotiPage } from "./qoti-page";
import { shopinPage } from "./shopin-page";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.prep4sales.com").replace(/\/$/, "");
export const SITE_KEY = "prep4sales";

export const defaults = {
  site: {
    name: "Prep4Sales",
    slogan: "Prepare to play the sales game",
    email: "contact@prep4sales.com",
  },
  seo: {
    title: "Prep4Sales | Software para vender más en Latinoamérica",
    description:
      "Prep4Sales crea software comercial para Latinoamérica: Qoti para gestionar ventas complejas y cotizaciones, y Shopin para vender productos con tienda online, inventario y margen.",
    indexing: true,
    googleVerification: "",
    bingVerification: "",
    gtmId: "",
    contactTitle: "Contacto",
    contactDescription:
      "Conversemos sobre tu negocio: agenda una demo de Qoti o solicita tu tienda Shopin. Te respondemos y te llevamos con el equipo del producto que te sirve.",
  },
  images: {
    logoOnDark: "/brand/prep4sales-on-dark.png",
    qotiOnDark: "/brand/qoti-wordmark-on-dark.png",
    qotiOnLight: "/brand/qoti-wordmark-on-light.png",
    shopinOnLight: "/brand/shopin-logo-on-light.png",
    logoOnLight: "/brand/prep4sales-on-light.png",
    qotiMarkOnDark: "/brand/qoti-mark-on-dark.png",
    shopinCartOnLight: "/brand/shopin-cart-on-light.png",
    shopinCartOnDark: "/brand/shopin-cart-on-dark.png",
    favicon: "/brand/favicon.png",
    appleIcon: "/brand/apple-icon.png",
    ogImage: "/og.png",
  },
  products: {
    qoti: {
      name: "Qoti",
      pageLabel: "Conoce Qoti en detalle →",
      ctaLabel: "Agenda una demo de Qoti",
      ctaHref: "/contacto?interes=qoti",
      // Presencia comercial: decide los datos estructurados (JSON-LD) de su landing. Ver src/lib/presence.ts.
      presence: { mode: "online", country: "PE", city: "Lima", coverage: "country", areas: [] as string[] },
    },
    shopin: {
      name: "Shopin",
      pageLabel: "Conoce Shopin en detalle →",
      ctaLabel: "Quiero mi tienda gratis",
      ctaHref: "/contacto?interes=shopin",
      presence: { mode: "online", country: "PE", city: "Lima", coverage: "country", areas: [] as string[] },
    },
  },
  hero: {
    title: "Software para vender más.",
    titleSub: "Y saber cuánto vas a vender.",
    lead: "Prep4Sales crea herramientas para quienes venden en Latinoamérica. Dos productos, para dos negocios distintos: elige el tuyo.",
    cta: "Elige tu producto",
    ctaSecondary: "Conversemos",
    qotiDoorTitle: "Para empresas que venden propuestas de alto valor",
    qotiDoorSub: "Cotizaciones, forecast, metas y aprobaciones",
    shopinDoorTitle: "Para negocios que venden productos",
    shopinDoorSub: "Tienda online, inventario, margen y ventas",
  },
  qotiBlock: {
    kicker: "Para empresas que venden propuestas de alto valor a otras empresas",
    title: "Tu gerencia no entra al CRM. A Qoti, sí.",
    lead: "Porque Qoti gestiona lo que trae plata: las cotizaciones. El supervisor ve el número del mes sin armar el Excel, cada vendedor sabe cuánto le falta para su meta y la gerencia aprueba descuentos desde el celular.",
    bullets: [
      "El supervisor ve el forecast del mes en una pantalla, sin armar el Excel",
      "Metas por mes para cada vendedor y equipo",
      "Aprobaciones de descuento desde el celular o el correo",
      "Propuestas con la marca de tu empresa, con versiones e historial",
    ],
  },
  shopinBlock: {
    kicker: "Para negocios que venden productos a personas",
    title: "Tu tienda online y todo tu negocio, bajo control. Empiezas gratis.",
    lead: "Shopin no es solo una web: controla tu inventario, registra lo que te cuesta cada producto para saber tu margen real y gestiona tus ventas. Está integrado con Google para que te encuentren. Y la tienda la armamos contigo.",
    bullets: [
      "Control de inventario: sabes qué tienes y qué reponer",
      "Costos y margen real por producto, según lo que te cotizan tus proveedores",
      "Gestión de tus ventas, pedidos y cobros en un solo lugar",
      "Integración completa con Google para que te encuentren",
      "Empiezas gratis, sin plazo",
    ],
    plans: [
      { name: "Free", price: "S/ 0" },
      { name: "Pro", price: "S/ 19.90" },
      { name: "Deluxe", price: "S/ 69.90" },
    ],
    plansNote: "Precios mensuales en soles.",
  },
  selector: {
    kicker: "¿Cuál es para ti?",
    title: "Tres preguntas sobre cómo vendes y te llevamos al producto correcto",
    qWhat: "¿Qué vendes?",
    qWhatPhysical: "Productos físicos",
    qWhatSubscription: "Suscripciones o servicios mensuales",
    qWhatProject: "Proyectos o soluciones a medida",
    qWho: "¿A quién le vendes?",
    qWhoB2b: "A empresas (B2B)",
    qWhoB2c: "A personas (B2C)",
    qWhoBoth: "A los dos",
    qHow: "¿Cómo es tu venta?",
    qHowComplex: "Compleja: varias reuniones, cotizaciones y aprobaciones antes de cerrar",
    qHowDirect: "Directa: el cliente elige, paga y se lleva el producto",
    resultQotiTitle: "Te recomendamos Qoti",
    resultQotiText:
      "Tu venta tiene un embudo complejo: Qoti lo gestiona de punta a punta. Cada cotización con su versión y su aprobación, el forecast del mes para el supervisor y metas por vendedor para la gerencia.",
    resultShopinTitle: "Te recomendamos Shopin",
    resultShopinText:
      "Vendes productos físicos con una venta directa: Shopin controla tu inventario, tus costos y márgenes y tus ventas, con tu tienda integrada a Google. Empiezas gratis.",
    resultContactTitle: "Conversemos tu caso",
    resultContactText:
      "Con una venta directa de suscripciones o proyectos, la respuesta depende de cómo cobras y a quién. Cuéntanos y te decimos cuál te sirve.",
  },
  why: {
    kicker: "Por qué Prep4Sales",
    title: "Hecho para cómo se vende en Latinoamérica",
    lead: "Nuestros productos nacen de la venta real: equipos que cotizan en soles y dólares, gerentes que necesitan ver el mes a tiempo y negocios que venden por WhatsApp.",
    cards: [
      { icon: "map", title: "Pensado para LatAm", text: "Soles y dólares, impuestos locales y comprobantes para SUNAT. Español neutro para equipos de varios países." },
      { icon: "eye", title: "La plata, a la vista", text: "Lo que importa a la gerencia son las ventas que entran. Nuestros productos lo muestran sin pedir reportes." },
      { icon: "hand", title: "Te acompañamos", text: "Configuramos contigo el producto y lo dejamos funcionando. No te dejamos solo con una cuenta vacía." },
    ],
  },
  finalCta: {
    title: "¿No sabes por dónde empezar?",
    text: "Cuéntanos de tu negocio y te decimos qué producto te conviene.",
    cta: "Conversemos",
  },
  contact: {
    kicker: "Contacto",
    title: "Conversemos sobre tu negocio",
    lead: "Te respondemos y te llevamos con el equipo del producto que te sirve.",
    interestQoti: "Qoti: demo",
    interestShopin: "Shopin: mi tienda",
    interestBoth: "Los dos",
    interestOther: "Otra consulta",
    legal: "Usaremos tus datos solo para responderte.",
    done: "Gracias, te escribimos pronto",
  },
  footer: {
    about: "Herramientas para que los equipos comerciales de Latinoamérica vendan más y con control.",
    termsLabel: "Términos y condiciones",
    cancellationLabel: "Cancelación y reembolsos",
    privacyLabel: "Privacidad",
    complaintsLabel: "Libro de reclamaciones",
    paymentNote: "Pagos con tarjeta procesados de forma segura por Culqi",
  },
  // Ilustraciones de la web: vacío = la original; si no, el HTML + CSS subido en /admin › Ilustraciones.
  pieces: {
    "home-qoti": "",
    "home-shopin": "",
    "qoti-hero": "",
    "qoti-forecast": "",
    "qoti-goals": "",
    "qoti-approvals": "",
    "shopin-hero": "",
  },
  company: companyDefaults,
  legal: legalDefaults,
  qotiPage: {
    ...qotiPage,
    // El agendador vive en el sistema Qoti; cada botón suma &cta=<origen>.
    demoHref: "https://qoti.prep4sales.com/demo?utm_source=prep4sales",
    signInHref: "https://qoti.prep4sales.com/login",
  },
  shopinPage,
  // «¿Te falta algo?» de /shopin: servicios elegidos (por id de platform_services) y la frase de cada tarjeta.
  // Solo salen si el servicio está activo en Shopin. Se edita en /admin › Landing Shopin.
  shopinLaunch: {
    picks: [
      { id: "7c53a91b-c297-4a4b-94d7-706dc96c8f18", hook: "¿Todavía no tienes logo ni colores de marca?" },
      { id: "9b39ca47-8ecc-4eae-af72-7f64db8fe22a", hook: "¿No sabes por dónde empezar con tu tienda?" },
    ] as { id: string; hook: string }[],
  },
};

export type Content = typeof defaults;

/** URL absoluta para una imagen: las subidas ya lo son; las del sitio van con su dominio. */
export function absUrl(src: string) {
  return /^https?:\/\//.test(src) ? src : `${SITE_URL}${src.startsWith("/") ? "" : "/"}${src}`;
}
export type QotiPage = Content["qotiPage"];
export type ShopinPage = Content["shopinPage"];
export type PieceKey = keyof Content["pieces"];

/** Mezcla lo publicado sobre los defaults: objetos se mezclan por clave; arrays y valores se reemplazan si el tipo coincide. */
export function mergeContent<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base)) {
    if (!Array.isArray(over)) return base;
    // Las listas guardadas reemplazan a las de los defaults, pero un ítem con nombre recibe las claves
    // nuevas de su par en los defaults (p. ej. la foto y la descripción de cada plan). Se empareja por
    // nombre, nunca por posición: si el ítem no tiene par, queda tal cual se guardó.
    const byName = new Map<string, unknown>();
    for (const b of base) if (b && typeof b === "object" && typeof (b as { name?: unknown }).name === "string") byName.set((b as { name: string }).name, b);
    return over.map((o) => {
      const name = o && typeof o === "object" ? (o as { name?: unknown }).name : undefined;
      const twin = typeof name === "string" ? byName.get(name) : undefined;
      return twin ? { ...(o as object), ...(mergeContent(twin, o) as object) } : o;
    }) as T;
  }
  if (base && typeof base === "object") {
    if (typeof over !== "object" || Array.isArray(over)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const k of Object.keys(out)) out[k] = mergeContent(out[k], (over as Record<string, unknown>)[k]);
    return out as T;
  }
  return (typeof over === typeof base ? over : base) as T;
}

/** Destino del menú y enlaces de producto: su landing en este sitio (/qoti, /shopin). Los sistemas viven en sus subdominios. */
export function productHref(_c: Content, key: "qoti" | "shopin") {
  return `/${key}`;
}
