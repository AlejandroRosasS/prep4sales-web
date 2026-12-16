/**
 * Autoridad: enlaces de otras webs hacia las páginas del producto y presencia fuera de la web.
 * Sin dependencias de servidor. Adaptado de Shopin (src/lib/seo/links.ts) para software B2B.
 * - Checklist «Fuera de tu web»: estado en web_seo_recos con clave off:<id>.
 * - Bing Webmaster Tools: referencia gratis. Bing ve menos enlaces que Google: sirve para ver la tendencia.
 */

export type LinkTop = { url?: string; domain?: string; count?: number };

export type LinkRow = {
  id: number;
  source: "bing";
  checked_at: string;
  backlinks: number | null;
  referring_domains: number | null;
  top: LinkTop[];
  domains: LinkTop[];
  error: string | null;
};

export type OffSiteStep = { id: string; title: string; why: string; how: string; href?: string };

/** Pasos para que otras webs hablen del producto y lo enlacen. */
export function offSiteSteps(product: string, name: string, landing: string): OffSiteStep[] {
  const steps: OffSiteStep[] = [
    {
      id: "linkedin",
      title: `Pon el link de ${name} en LinkedIn`,
      why: "Es donde te buscan gerentes y compradores B2B. Google ve que la marca y la web son la misma.",
      how: `En la página de empresa de Prep4Sales: Editar página › Sitio web, y una página de producto (showcase) de ${name} con ${landing}. Pide al equipo que lo ponga en su perfil.`,
      href: "https://www.linkedin.com/company/setup/new/",
    },
    {
      id: "gbp",
      title: "Ten el Perfil de Empresa de Prep4Sales en Google verificado",
      why: "Es lo que sale al buscar la marca en Google y en Maps. Las reseñas de ahí pesan mucho.",
      how: "Uno solo para Prep4Sales, como negocio de área de servicio (sin dirección pública) y con todo el país. En Productos o Servicios agrega Qoti y Shopin con el link a su landing.",
      href: "https://business.google.com/",
    },
    {
      id: "bing",
      title: "Agrega prep4sales.com a Bing Webmaster Tools",
      why: "Bing alimenta a ChatGPT, Copilot y DuckDuckGo. Se importa desde Search Console en un minuto, y con eso se mide la tarjeta de enlaces de arriba.",
      how: "bing.com/webmasters › Agregar sitio › Importar desde Google Search Console. Después: Configuración › Acceso a API › Clave de API.",
      href: "https://www.bing.com/webmasters",
    },
    {
      id: "directories",
      title: `Publica ${name} en directorios de software`,
      why: "Capterra, G2 y GetApp salen arriba cuando alguien compara herramientas, y cada ficha es un enlace y un lugar para reseñas.",
      how: `Crea la ficha gratis con la misma descripción, logo y link a ${landing}. Empieza por Capterra (cubre también GetApp y Software Advice) y G2.`,
      href: "https://www.capterra.com/vendors/sign-up",
    },
    {
      id: "partners",
      title: "Pide a aliados, integraciones y clientes que te enlacen",
      why: "Un enlace desde una web relacionada vale más que muchos de webs al azar.",
      how: "Pasarelas, facturadores, consultoras y clientes: ofrece un logo y un texto corto para su sección de aliados o un caso de éxito con link.",
    },
    {
      id: "press",
      title: "Busca una nota en un medio de negocios o un gremio",
      why: "Una mención con link en un medio o en un gremio (cámaras de comercio, asociaciones del rubro) es lo que más sube la autoridad.",
      how: `Cuenta algo noticioso (lanzamiento, un dato del mercado, un caso real) y pide que el link vaya a ${landing}, no solo a redes.`,
    },
    {
      id: "video",
      title: `Sube una demo corta de ${name} a YouTube con el link`,
      why: "YouTube es el segundo buscador y Google muestra videos en los resultados.",
      how: `Un video de 1 a 3 minutos, con el link a ${landing} en la primera línea de la descripción.`,
    },
    {
      id: "reviews",
      title: "Pide reseñas a tus clientes",
      why: "Las reseñas en Google y en los directorios de software dan confianza y Google las muestra con estrellas.",
      how: "Después de una buena experiencia (salida en vivo, primera venta), manda el link directo para reseñar.",
    },
  ];
  if (product === "shopin") {
    steps.splice(5, 0, {
      id: "made-with",
      title: "Pon «Tienda hecha con Shopin» en el pie de las tiendas",
      why: "Cada tienda Shopin publicada es una web que puede enlazar a la landing: es la fuente de enlaces que más crece sola.",
      how: `Un enlace discreto a ${landing} en el pie de cada tienda (se hace en el repo de Shopin).`,
    });
    steps.splice(1, 0, {
      id: "social",
      title: "Pon el link de Shopin en Instagram, TikTok y WhatsApp Business",
      why: "Es donde están los negocios que venden productos, y el enlace que más visitas trae.",
      how: "En Instagram: Editar perfil › Enlaces. En WhatsApp Business: Herramientas › Perfil de empresa › Sitio web.",
    });
  }
  return steps;
}
