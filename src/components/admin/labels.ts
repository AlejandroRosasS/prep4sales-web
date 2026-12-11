// Nombres legibles de cada campo del contenido, por ruta (sección.campo) o por nombre de campo.
export const LABELS: Record<string, string> = {
  // grupos
  site: "Datos generales", seo: "SEO y Google", images: "Imágenes", products: "Productos",
  "products.qoti": "Qoti", "products.shopin": "Shopin",
  hero: "Portada (hero)", qotiBlock: "Bloque Qoti", shopinBlock: "Bloque Shopin", selector: "Selector «¿Cuál es para ti?»",
  why: "Por qué Prep4Sales", finalCta: "Llamado final", contact: "Página de contacto", footer: "Pie de página",
  company: "Datos de la empresa (legales)", legal: "Páginas legales", "legal.terms": "Términos y condiciones",
  "legal.cancellation": "Cancelación y reembolsos", "legal.privacy": "Política de privacidad",
  // campos comunes
  name: "Nombre", slogan: "Eslogan", email: "Correo de contacto",
  title: "Título", titleSub: "Título (segunda línea, celeste)", lead: "Párrafo", kicker: "Antetítulo", text: "Texto",
  cta: "Botón principal", ctaSecondary: "Botón secundario", bullets: "Puntos (con check)", plans: "Planes", price: "Precio",
  plansNote: "Nota de precios", cards: "Tarjetas", icon: "Ícono (map, eye o hand)", about: "Descripción",
  "contact.legal": "Texto legal del formulario", done: "Mensaje al enviar",
  qotiDoorTitle: "Puerta Qoti: título", qotiDoorSub: "Puerta Qoti: subtítulo",
  shopinDoorTitle: "Puerta Shopin: título", shopinDoorSub: "Puerta Shopin: subtítulo",
  domain: "Dominio que se muestra", url: "Dirección de su web", siteLive: "Su web ya está publicada (el menú y los enlaces van a su dominio)",
  ctaLabel: "Texto del botón", ctaHref: "Destino del botón",
  "seo.title": "Título de la portada en Google", "seo.description": "Descripción de la portada en Google",
  indexing: "Permitir que Google indexe el sitio", googleVerification: "Código de verificación de Google Search Console",
  gtmId: "ID de Google Tag Manager (GTM-XXXX)", contactTitle: "Título de Contacto en Google", contactDescription: "Descripción de Contacto en Google",
  logoOnDark: "Logo Prep4Sales (sobre azul)", qotiOnDark: "Logo Qoti (sobre azul)", qotiOnLight: "Logo Qoti (sobre blanco)", shopinOnLight: "Logo Shopin (sobre blanco)",
  qWhat: "Pregunta 1", qWhatPhysical: "Opción: productos físicos", qWhatSubscription: "Opción: suscripciones", qWhatProject: "Opción: proyectos",
  qWho: "Pregunta 2", qWhoB2b: "Opción: empresas", qWhoB2c: "Opción: personas", qWhoBoth: "Opción: los dos",
  qHow: "Pregunta 3", qHowComplex: "Opción: venta compleja", qHowDirect: "Opción: venta directa",
  resultQotiTitle: "Resultado Qoti: título", resultQotiText: "Resultado Qoti: texto",
  resultShopinTitle: "Resultado Shopin: título", resultShopinText: "Resultado Shopin: texto",
  resultContactTitle: "Resultado contacto: título", resultContactText: "Resultado contacto: texto",
  termsLabel: "Enlace a Términos", cancellationLabel: "Enlace a Cancelación y reembolsos", privacyLabel: "Enlace a Privacidad",
  complaintsLabel: "Botón del Libro de reclamaciones", paymentNote: "Nota de pagos (vacío = no se muestra)",
  legalName: "Razón social", ruc: "RUC", address: "Dirección", phone: "Teléfono", hours: "Horario de atención",
  updated: "Fecha de última actualización", sections: "Secciones (variables: {legalName} {ruc} {address} {email} {phone} {hours} {shopinPlans}; **negrita**, [texto](/ruta), línea en blanco = párrafo nuevo)",
  interestQoti: "Interés: Qoti", interestShopin: "Interés: Shopin", interestBoth: "Interés: los dos", interestOther: "Interés: otro",
};

export const LIMITS: Record<string, number> = {
  "seo.title": 60, "seo.description": 160, "seo.contactTitle": 60, "seo.contactDescription": 160,
};

export function labelFor(path: string) {
  const key = path.split(".").pop() ?? path;
  return LABELS[path] ?? LABELS[key] ?? key;
}
