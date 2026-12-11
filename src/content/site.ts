// Todo el texto del sitio vive aquí. En la fase 2 este archivo pasa a ser el
// "default" que el gestor de contenido sobrescribe con lo publicado.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.prep4sales.com").replace(/\/$/, "");

export const site = {
  name: "Prep4Sales",
  slogan: "Prepare to play the sales game",
  email: "contact@prep4sales.com",
  seo: {
    title: "Prep4Sales | Software para vender más en Latinoamérica",
    description:
      "Prep4Sales crea software comercial para Latinoamérica: Qoti para gestionar ventas complejas y cotizaciones, y Shopin para vender productos con tienda online, inventario y margen.",
  },
};

/** Sitios de cada producto. Mientras su landing no esté publicada, los CTA llevan al contacto de prep4sales.com. */
export const products = {
  qoti: {
    name: "Qoti",
    domain: "qoti.prep4sales.com",
    url: "https://qoti.prep4sales.com",
    siteLive: false,
    cta: { label: "Agenda una demo de Qoti", href: "/contacto?interes=qoti" },
  },
  shopin: {
    name: "Shopin",
    domain: "shopin.prep4sales.com",
    url: "https://shopin.prep4sales.com",
    siteLive: false,
    cta: { label: "Quiero mi tienda gratis", href: "/contacto?interes=shopin" },
  },
} as const;

export const nav = [
  { label: "Qoti", href: "/#qoti" },
  { label: "Shopin", href: "/#shopin" },
  { label: "¿Cuál es para ti?", href: "/#para-ti" },
  { label: "Nosotros", href: "/#nosotros" },
  { label: "Contacto", href: "/contacto" },
];

export const hero = {
  title: "Software para vender más.",
  titleSub: "Y saber cuánto vas a vender.",
  lead: "Prep4Sales crea herramientas para quienes venden en Latinoamérica. Dos productos, para dos negocios distintos: elige el tuyo.",
  cta: "Elige tu producto",
  ctaSecondary: "Conversemos",
  doors: {
    qoti: { title: "Para empresas que venden propuestas de alto valor", sub: "Cotizaciones, forecast, metas y aprobaciones" },
    shopin: { title: "Para negocios que venden productos", sub: "Tienda online, inventario, margen y ventas" },
  },
};

export const qotiBlock = {
  kicker: "Para empresas que venden propuestas de alto valor a otras empresas",
  title: "Tu gerencia no entra al CRM. A Qoti, sí.",
  lead: "Porque Qoti gestiona lo que trae plata: las cotizaciones. El supervisor ve el número del mes sin armar el Excel, cada vendedor sabe cuánto le falta para su meta y la gerencia aprueba descuentos desde el celular.",
  bullets: [
    "El supervisor ve el forecast del mes en una pantalla, sin armar el Excel",
    "Metas por mes para cada vendedor y equipo",
    "Aprobaciones de descuento desde el celular o el correo",
    "Propuestas con la marca de tu empresa, con versiones e historial",
  ],
};

export const shopinBlock = {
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
};

export const selector = {
  kicker: "¿Cuál es para ti?",
  title: "Tres preguntas sobre cómo vendes y te llevamos al producto correcto",
  questions: [
    {
      key: "what",
      label: "¿Qué vendes?",
      options: [
        { value: "fis", label: "Productos físicos" },
        { value: "sub", label: "Suscripciones o servicios mensuales" },
        { value: "pro", label: "Proyectos o soluciones a medida" },
      ],
    },
    {
      key: "who",
      label: "¿A quién le vendes?",
      options: [
        { value: "b2b", label: "A empresas (B2B)" },
        { value: "b2c", label: "A personas (B2C)" },
        { value: "amb", label: "A los dos" },
      ],
    },
    {
      key: "how",
      label: "¿Cómo es tu venta?",
      options: [
        { value: "cpx", label: "Compleja: varias reuniones, cotizaciones y aprobaciones antes de cerrar" },
        { value: "sim", label: "Directa: el cliente elige, paga y se lleva el producto" },
      ],
    },
  ],
  results: {
    qoti: {
      title: "Te recomendamos Qoti",
      text: "Tu venta tiene un embudo complejo: Qoti lo gestiona de punta a punta. Cada cotización con su versión y su aprobación, el forecast del mes para el supervisor y metas por vendedor para la gerencia.",
    },
    shopin: {
      title: "Te recomendamos Shopin",
      text: "Vendes productos físicos con una venta directa: Shopin controla tu inventario, tus costos y márgenes y tus ventas, con tu tienda integrada a Google. Empiezas gratis.",
    },
    contact: {
      title: "Conversemos tu caso",
      text: "Con una venta directa de suscripciones o proyectos, la respuesta depende de cómo cobras y a quién. Cuéntanos y te decimos cuál te sirve.",
    },
  },
};

export const why = {
  kicker: "Por qué Prep4Sales",
  title: "Hecho para cómo se vende en Latinoamérica",
  lead: "Nuestros productos nacen de la venta real: equipos que cotizan en soles y dólares, gerentes que necesitan ver el mes a tiempo y negocios que venden por WhatsApp.",
  cards: [
    { icon: "map", title: "Pensado para LatAm", text: "Soles y dólares, impuestos locales y comprobantes para SUNAT. Español neutro para equipos de varios países." },
    { icon: "eye", title: "La plata, a la vista", text: "Lo que importa a la gerencia son las ventas que entran. Nuestros productos lo muestran sin pedir reportes." },
    { icon: "hand", title: "Te acompañamos", text: "Configuramos contigo el producto y lo dejamos funcionando. No te dejamos solo con una cuenta vacía." },
  ],
};

export const finalCta = {
  title: "¿No sabes por dónde empezar?",
  text: "Cuéntanos de tu negocio y te decimos qué producto te conviene.",
  cta: "Conversemos",
};

export const contact = {
  kicker: "Contacto",
  title: "Conversemos sobre tu negocio",
  lead: "Te respondemos y te llevamos con el equipo del producto que te sirve.",
  interests: [
    { value: "qoti", label: "Qoti: demo" },
    { value: "shopin", label: "Shopin: mi tienda" },
    { value: "ambos", label: "Los dos" },
    { value: "otro", label: "Otra consulta" },
  ],
  legal: "Usaremos tus datos solo para responderte.",
  done: "Gracias, te escribimos pronto",
};

export const footer = {
  about: "Herramientas para que los equipos comerciales de Latinoamérica vendan más y con control.",
};
