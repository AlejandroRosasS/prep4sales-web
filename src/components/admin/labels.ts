// Nombres legibles de cada campo del contenido, por ruta (sección.campo) o por nombre de campo.
export const LABELS: Record<string, string> = {
  // grupos
  site: "Datos generales", seo: "SEO y Google", images: "Imágenes", products: "Productos",
  "products.qoti": "Qoti", "products.shopin": "Shopin",
  hero: "Portada (hero)", qotiBlock: "Bloque Qoti", shopinBlock: "Bloque Shopin", selector: "Selector «¿Cuál es para ti?»",
  why: "Por qué Prep4Sales", finalCta: "Llamado final", contact: "Página de contacto", footer: "Pie de página",
  company: "Datos de la empresa (legales)", legal: "Páginas legales", "legal.terms": "Términos y condiciones",
  "legal.cancellation": "Cancelación y reembolsos", "legal.privacy": "Política de privacidad",
  presence: "Presencia comercial (lo que Google entiende de cómo vende)",
  "presence.mode": "Modo: online (todo por internet) u home (también visita al cliente)",
  "presence.country": "País (código de 2 letras, por ejemplo PE)", "presence.city": "Ciudad base",
  "presence.coverage": "Cobertura: country (todo el país) o city (solo la ciudad)", "presence.areas": "Zonas o países extra que atiende",
  // campos comunes
  name: "Nombre", slogan: "Eslogan", email: "Correo de contacto",
  title: "Título", titleSub: "Título (segunda línea, celeste)", lead: "Párrafo", kicker: "Antetítulo", text: "Texto",
  cta: "Botón principal", ctaSecondary: "Botón secundario", bullets: "Puntos (con check)", plans: "Planes", price: "Precio",
  plansNote: "Nota de precios", cards: "Tarjetas", icon: "Ícono (map, eye o hand)", about: "Descripción",
  "contact.legal": "Texto legal del formulario", done: "Mensaje al enviar",
  qotiDoorTitle: "Puerta Qoti: título", qotiDoorSub: "Puerta Qoti: subtítulo",
  shopinDoorTitle: "Puerta Shopin: título", shopinDoorSub: "Puerta Shopin: subtítulo",
  pageLabel: "Enlace a su landing", qotiPage: "Landing Qoti (www.prep4sales.com/qoti)", shopinPage: "Landing Shopin (www.prep4sales.com/shopin)",
  "qotiPage.demoHref": "Destino de los botones de demo", "qotiPage.signInHref": "Enlace «Iniciar sesión en Qoti»",
  meta: "Google (título y descripción)", homeTitle: "Título en Google", homeDescription: "Descripción en Google",
  requestTitle: "Título del formulario en Google", requestDescription: "Descripción del formulario en Google",
  pains: "Problemas", management: "Gestión con el supervisor", pillars: "Pilares", forecast: "Forecast", goals: "Objetivos", approvals: "Aprobaciones",
  vsCrm: "Qoti vs CRM", value: "Propuesta de valor", flow: "Cómo funciona", steps: "Pasos", features: "Qué incluye / funcionalidades",
  cases: "Casos de uso", personas: "Beneficios por perfil", midCta: "Llamado intermedio", faq: "Preguntas frecuentes", items: "Elementos",
  points: "Puntos", strong: "Texto en negrita", mockTitle: "Título de la vista ilustrativa", q: "Pregunta", a: "Respuesta",
  request: "Formulario «Quiero mi tienda»", reassure: "Frases de confianza", cross: "Aviso de Qoti",
  themTitle: "Columna CRM: título", them: "Columna CRM: puntos", usTitle: "Columna Qoti: título", us: "Columna Qoti: puntos",
  punch: "Frase final", punchSub: "Frase final (celeste)", beforeTitle: "Antes: título", before: "Antes: puntos", afterTitle: "Después: título", after: "Después: puntos",
  footnote: "Nota al pie", recommended: "Etiqueta «Recomendado»", startWith: "Texto del botón (antes del nombre del plan)",
  howTo: "Cómo se contrata", limits: "Límites del plan", limitsNote: "Nota de límites", termsLink: "Enlace a las condiciones",
  services: "Servicios adicionales", includes: "Qué incluye", minimum: "Permanencia mínima", noPrice: "Texto sin precio", ask: "Texto del botón", billing: "Cobro (once, monthly o yearly)", "legal.shopin": "Condiciones del servicio Shopin", image: "Foto", summary: "Descripción", buy: "Texto del botón",
  "shopinPage.launch": "«¿Te falta algo?» (debajo de los planes)", more: "Texto del enlace de cada tarjeta",
  "shopinPage.launch.cta": "Botón a todos los servicios (vacío = no se muestra)",
  priceFrom: "Texto antes de un precio «desde»", "shopinPage.services.minimum": "Permanencia mínima ({n} = meses)", "shopinPage.services.more": "Enlace para ver el detalle",
  highlight: "Recomendado", period: "Periodo", note: "Nota", who: "Quién", tab: "Pestaña",
  ctaLabel: "Texto del botón", ctaHref: "Destino del botón",
  "seo.title": "Título de la portada en Google", "seo.description": "Descripción de la portada en Google",
  indexing: "Permitir que Google indexe el sitio", googleVerification: "Código de verificación de Google Search Console",
  bingVerification: "Código de verificación de Bing (msvalidate.01; lo llena «Configurar Bing automáticamente»)",
  gtmId: "ID de Google Tag Manager o etiqueta de Google (GTM-XXXX o G-XXXX)", contactTitle: "Título de Contacto en Google", contactDescription: "Descripción de Contacto en Google",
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
  const parts = path.split(".");
  const key = parts.pop() ?? path;
  const parent = parts.pop();
  return LABELS[path] ?? (parent ? LABELS[`${parent}.${key}`] : undefined) ?? LABELS[key] ?? key;
}
