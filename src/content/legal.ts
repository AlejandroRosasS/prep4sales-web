// Datos de la empresa y textos legales de prep4sales.com: los exige Culqi para aprobar la web como
// comercio, y el Libro de reclamaciones lo exige el Código de Protección y Defensa del Consumidor.
// Datos de la empresa: los mismos que usa Shopin (TheSquishBox, tenants/squish/storefront.json → business).
//
// company y legal se editan desde /admin (están en defaults). En los textos:
// · variables {legalName}, {ruc}, {address}, {email}, {phone}, {hours} (de company) y {shopinPlans} (de shopinBlock.plans);
// · formato: **negrita**, [texto](/ruta) y una línea en blanco entre párrafos.

export const companyDefaults = {
  legalName: "Soluciones Comerciales Prep4sales E.I.R.L.",
  ruc: "20613418793",
  address: "Av. Valles del Sur 281, Santiago de Surco, Lima, Perú",
  phone: "+51 967 746 145",
  hours: "Lunes a viernes, 9 a. m. a 5 p. m. (hora de Lima)",
};

export const legalRoutes = {
  terms: "/terminos",
  cancellation: "/cancelacion-y-reembolsos",
  privacy: "/privacidad",
  complaints: "/libro-de-reclamaciones",
  shopin: "/shopin/condiciones",
} as const;

export type LegalKey = "terms" | "cancellation" | "privacy" | "shopin";
export type LegalDoc = { updated?: string; title: string; description: string; lead: string; sections: { title: string; text: string }[] };

const terms: LegalDoc = {
  title: "Términos y condiciones",
  description: "Condiciones de uso y contratación de las suscripciones de Prep4Sales: Qoti y Shopin.",
  lead: "Estas condiciones regulan el uso de prep4sales.com y la contratación de nuestros servicios de software por suscripción. Al contratar un plan, las aceptas.",
  sections: [
    {
      title: "1. Quiénes somos",
      text: "Prep4Sales es una marca de **{legalName}** (en adelante, «Prep4Sales»), con RUC {ruc} y domicilio en {address}. Puedes escribirnos a {email} o llamarnos al {phone}, en nuestro horario de atención ({hours}).",
    },
    {
      title: "2. Qué vendemos",
      text: "Vendemos **suscripciones a software en la nube** (software como servicio). No vendemos productos físicos ni hacemos envíos. Nuestros servicios son **Qoti**, para gestionar cotizaciones y ventas complejas, y **Shopin**, para tener una tienda online con inventario, margen y ventas.\n\nCon la suscripción obtienes el derecho de usar el servicio mientras esté vigente. El software sigue siendo de Prep4Sales; los datos que cargas son tuyos.",
    },
    {
      title: "3. Planes y precios",
      text: "Los planes de Shopin son {shopinPlans}, en soles. El plan Free no tiene costo ni plazo.\n\nQoti se contrata con una propuesta comercial según el tamaño de tu equipo. El precio, la moneda y el periodo de cobro quedan en esa propuesta.\n\nAntes de pagar ves el monto exacto que se te va a cobrar. Si cambiamos el precio de un plan, te avisamos por correo antes de tu siguiente renovación; el nuevo precio no se aplica al periodo que ya pagaste.",
    },
    {
      title: "4. Activación del servicio",
      text: "Como es un servicio digital, no hay entrega física. Tu cuenta se activa cuando el pago es aprobado, o al firmar la propuesta en el caso de Qoti, y te enviamos el acceso por correo.\n\nEn Shopin armamos tu tienda contigo: coordinamos por correo o WhatsApp los datos que necesitamos para dejarla publicada. En Qoti configuramos contigo el producto antes de que tu equipo empiece a usarlo.",
    },
    {
      title: "5. Pagos",
      text: "Los pagos con tarjeta de crédito o débito se procesan de forma segura a través de **Culqi**. Prep4Sales no ve ni guarda los datos completos de tu tarjeta: Culqi los protege y nos devuelve solo una referencia para cobrar tus renovaciones.\n\nTambién podemos aceptar transferencia bancaria cuando así lo indique la propuesta comercial.",
    },
    {
      title: "6. Renovación automática",
      text: "Los planes pagados se cobran **por adelantado** y se **renuevan automáticamente** cada mes (o en el periodo que indique tu propuesta), con la misma tarjeta, hasta que los canceles.\n\nSi subes de plan, pagas en ese momento solo la diferencia por los días que quedan del periodo. Si bajas de plan, el cambio se aplica al terminar el periodo que ya pagaste.\n\nSi un cobro de renovación no se aprueba, te avisamos y lo reintentamos durante unos días. Si no se logra cobrar, tu cuenta pasa a las condiciones del plan gratuito o, si no hay plan gratuito, se suspende hasta que se regularice el pago.",
    },
    {
      title: "7. Cancelación y reembolsos",
      text: "Puedes dar de baja tu suscripción cuando quieras. Al ser un servicio, **no hay devoluciones de producto**: la baja detiene las renovaciones y el servicio sigue activo hasta el final del periodo pagado. Todo el detalle está en nuestra [Política de cancelación y reembolsos](/cancelacion-y-reembolsos).",
    },
    {
      title: "8. Comprobantes de pago",
      text: "Emitimos boleta o factura electrónica por cada cobro, según los datos que nos indiques (DNI o RUC).",
    },
    {
      title: "9. Tu cuenta y uso permitido",
      text: "Eres responsable de mantener seguras las credenciales de tu cuenta y de lo que hagan los usuarios que invites.\n\nNo puedes usar el servicio para actividades ilegales, para enviar contenido engañoso, para vender productos prohibidos ni para intentar acceder a datos de otros clientes. Si lo haces, podemos suspender tu cuenta.",
    },
    {
      title: "10. Tus datos",
      text: "La información que cargas (clientes, productos, cotizaciones, ventas) es tuya. La usamos solo para prestarte el servicio, como explica nuestra [Política de privacidad](/privacidad). Si das de baja tu cuenta, puedes pedirnos una copia de tus datos antes de que se eliminen.",
    },
    {
      title: "11. Disponibilidad y soporte",
      text: "Trabajamos para que el servicio esté disponible siempre, pero puede haber interrupciones por mantenimiento o por fallas de proveedores. Cuando podamos preverlas, te avisaremos con anticipación.\n\nEl soporte se da por correo a {email} en nuestro horario de atención.",
    },
    {
      title: "12. Responsabilidad",
      text: "Prep4Sales responde por prestar el servicio contratado con diligencia. No respondemos por decisiones comerciales que tomes con base en la información del software, ni por daños causados por un uso contrario a estas condiciones.",
    },
    {
      title: "13. Libro de reclamaciones",
      text: "Conforme al Código de Protección y Defensa del Consumidor, contamos con un [Libro de reclamaciones virtual](/libro-de-reclamaciones).",
    },
    {
      title: "14. Cambios a estas condiciones y ley aplicable",
      text: "Podemos actualizar estas condiciones; si el cambio te afecta, te avisaremos por correo. Para cada cobro aplican las condiciones publicadas el día en que se hizo.\n\nEstas condiciones se rigen por las leyes de la República del Perú.",
    },
  ],
};

const cancellation: LegalDoc = {
  title: "Política de cancelación y reembolsos",
  description: "Cómo dar de baja tu suscripción a Qoti o Shopin, qué pasa con lo que ya pagaste y en qué casos devolvemos dinero.",
  lead: "Nuestros servicios son suscripciones a software, no productos físicos. Por eso no hay cambios ni devoluciones de producto: lo que puedes hacer en cualquier momento es dar de baja tu suscripción.",
  sections: [
    {
      title: "Cómo dar de baja tu suscripción",
      text: "Puedes cancelar cuando quieras, sin penalidad. En Shopin, desde **Ajustes › Suscripción** pasando al plan Free. En cualquier producto, también escribiéndonos a {email} desde el correo de tu cuenta con el asunto «Baja de suscripción».\n\nTe confirmamos la baja por correo. Desde ese momento no se te volverá a cobrar.",
    },
    {
      title: "Qué pasa con lo que ya pagaste",
      text: "Los planes se pagan por adelantado. Al cancelar, **el servicio sigue activo hasta el último día del periodo pagado** y recién ahí termina (o, en Shopin, tu tienda pasa al plan Free).\n\n**No hacemos reembolsos parciales ni prorrateados** por los días que no uses del periodo en curso, ni por periodos ya consumidos.",
    },
    {
      title: "Cuándo sí devolvemos tu dinero",
      text: "Te devolvemos el 100 % del monto si se te **cobró por error**: un cobro duplicado, un cobro después de haber confirmado tu baja o un monto distinto al plan que elegiste.\n\nTambién te devolvemos lo pagado si, por causas atribuibles a Prep4Sales, **no pudimos activar el servicio** que contrataste.\n\nPara pedirlo, escríbenos a {email} con la fecha y el monto del cobro dentro de los 30 días calendario siguientes al cargo. Revisamos tu caso y te respondemos en un plazo máximo de 15 días hábiles.",
    },
    {
      title: "Cómo se hace la devolución",
      text: "La devolución se hace por el mismo medio de pago. En tarjeta, la hacemos a través de Culqi y tu banco puede tardar entre 7 y 15 días hábiles en mostrarla en tu estado de cuenta. Si corresponde, emitimos la nota de crédito del comprobante.",
    },
    {
      title: "Cambios de plan",
      text: "Si subes de plan, pagas solo la diferencia por los días que quedan del periodo. Si bajas de plan, no se cobra nada y el cambio se aplica al terminar el periodo pagado.",
    },
    {
      title: "Tus datos después de la baja",
      text: "Antes de que termine tu servicio puedes pedirnos una copia de tus datos. Después, los eliminamos o anonimizamos, salvo los que la ley nos obligue a conservar (por ejemplo, los comprobantes de pago). Más detalle en la [Política de privacidad](/privacidad).",
    },
    {
      title: "Si no estás conforme",
      text: "Puedes dejar tu reclamo o queja en nuestro [Libro de reclamaciones virtual](/libro-de-reclamaciones). Esto no te impide acudir al INDECOPI ni a otras vías.",
    },
  ],
};

const privacy: LegalDoc = {
  title: "Política de privacidad",
  description: "Cómo Prep4Sales trata los datos personales de quienes visitan prep4sales.com, nos escriben o contratan Qoti o Shopin.",
  lead: "Esta política explica qué datos personales tratamos, para qué y cuáles son tus derechos, conforme a la Ley N.º 29733, Ley de Protección de Datos Personales, y su reglamento.",
  sections: [
    {
      title: "Responsable",
      text: "El responsable del tratamiento es **{legalName}** (en adelante, «Prep4Sales»), con RUC {ruc} y domicilio en {address}. Contacto: {email}.",
    },
    {
      title: "Qué datos recogemos",
      text: "**Formulario de contacto:** tu nombre, correo, empresa, el producto que te interesa y, si los dejas, tu teléfono y tu mensaje. También registramos la página desde la que llegaste para saber qué canal te trajo.\n\n**Si contratas un servicio:** los datos de tu cuenta y de facturación (nombre o razón social, DNI o RUC, dirección y correo). Los datos de tu tarjeta los procesa Culqi: nosotros no los vemos ni los guardamos.\n\n**Libro de reclamaciones:** los datos que pide la hoja de reclamación (nombre, documento, domicilio, correo y teléfono).",
    },
    {
      title: "Para qué los usamos",
      text: "Para responderte, coordinar una demo o la creación de tu tienda, prestarte el servicio contratado, cobrar tu suscripción, emitir tus comprobantes y atender tus consultas o reclamos.\n\nSolo te enviaremos novedades y promociones si lo aceptas, y puedes pedir que dejemos de hacerlo cuando quieras. No vendemos ni cedemos tus datos a terceros para publicidad.",
    },
    {
      title: "Datos que cargas en Qoti o Shopin",
      text: "Los datos de tus propios clientes que registras en nuestros productos son tuyos. Los tratamos por encargo tuyo y solo para prestarte el servicio; no los usamos para otro fin.",
    },
    {
      title: "Con quién los compartimos",
      text: "Con proveedores que nos ayudan a operar: alojamiento web y base de datos, envío de correos y procesamiento de pagos (Culqi). Algunos de ellos alojan datos fuera del Perú; solo los tratan para darnos ese servicio y con medidas de seguridad adecuadas.\n\nTambién los entregaremos a una autoridad si la ley nos obliga.",
    },
    {
      title: "Cookies y analítica",
      text: "Podemos usar herramientas de medición, como Google Analytics, para entender cómo se usa el sitio. Estas herramientas usan cookies; puedes bloquearlas desde la configuración de tu navegador.",
    },
    {
      title: "Cuánto tiempo los guardamos",
      text: "Mientras dure la relación con nosotros y, después, solo el tiempo que exija la ley (por ejemplo, la información tributaria) o el necesario para atender un reclamo.",
    },
    {
      title: "Tus derechos",
      text: "Puedes pedirnos acceder, rectificar, cancelar o eliminar tus datos, u oponerte a su uso, escribiendo a {email}. Te respondemos en los plazos de la ley. Si no estás conforme con nuestra respuesta, puedes acudir a la Autoridad Nacional de Protección de Datos Personales.",
    },
    {
      title: "Cambios",
      text: "Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha.",
    },
  ],
};

// Contrato fijo de Shopin: complementa los términos generales con lo propio del producto (alta con reunión,
// límites por plan, servicios adicionales y responsabilidades del comercio). Límites: platform_settings.plans.
const shopin: LegalDoc = {
  updated: "18 de diciembre de 2026",
  title: "Condiciones del servicio Shopin",
  description: "Contrato de suscripción de Shopin: cómo se contrata, qué incluye cada plan, límites, servicios adicionales, cobros y responsabilidades.",
  lead: "Estas condiciones son el contrato de Shopin. Complementan nuestros [Términos y condiciones](/terminos) generales; si algo difiere, para Shopin manda este documento. Las aceptas al solicitar tu tienda y al activar un plan o un servicio.",
  sections: [
    {
      title: "1. Qué es Shopin",
      text: "Shopin es un servicio de software por suscripción de **{legalName}** (RUC {ruc}) que te da una tienda online con tu marca y un panel para administrar tu inventario, tus costos y márgenes, tus pedidos y tus ventas. Tú eres el vendedor de tus productos; Prep4Sales te da la herramienta.",
    },
    {
      title: "2. Cómo se contrata",
      text: "Shopin no se compra con un carrito. El proceso es:\n\n**1.** Solicitas tu tienda desde [prep4sales.com/shopin](/shopin) y eliges el plan que te interesa.\n\n**2.** Agendamos una reunión contigo para entender tu negocio.\n\n**3.** Armamos tu tienda y tu panel de administración, y los revisas con nosotros.\n\n**4.** Activamos tu plan. El plan Free se activa sin pago. Un plan pagado se activa cuando se aprueba el primer cobro, y desde ese día empieza tu primer periodo.",
    },
    {
      title: "3. Planes y precios",
      text: "Los planes son {shopinPlans}, en soles e IGV incluido. El plan Free no tiene costo ni plazo de vencimiento.\n\n**Free:** 50 MB para fotos, hasta 3,000 visitas, 30 pedidos, 100 correos y 300 avisos por Telegram al mes.\n\n**Pro:** 500 MB para fotos, hasta 30,000 visitas, 300 pedidos, 300 correos y 1,000 avisos por Telegram al mes.\n\n**Deluxe:** 5 GB para fotos y 5 GB para videos, hasta 100,000 visitas al mes, y pedidos, correos y avisos por Telegram sin límite.\n\nLas visitas, pedidos, correos y avisos se cuentan por mes calendario y se reinician el primer día de cada mes. El espacio para fotos y videos es lo que tienes guardado en total.",
    },
    {
      title: "4. Si tu tienda necesita más",
      text: "Te avisamos por correo cuando tu tienda llega al 80 % de un límite de su plan. Si la superas, tu tienda **no se apaga ni pierde pedidos**: te recomendamos pasar al plan siguiente.\n\nSi superas los límites de tu plan dos meses seguidos, te pediremos cambiar al plan que corresponde, con al menos 30 días de aviso. Puedes subir de plan cuando quieras.",
    },
    {
      title: "5. Suscripción y cobros",
      text: "Los planes pagados son una **suscripción mensual**: se cobran por adelantado y se renuevan automáticamente cada mes, en la misma fecha, hasta que los canceles.\n\nEl cobro lo hace Prep4Sales con la tarjeta que registraste, procesada de forma segura por **Culqi**. Nosotros no vemos ni guardamos los datos completos de tu tarjeta. Por cada cobro emitimos tu boleta o factura electrónica.\n\nSi un cobro de renovación no se aprueba, te avisamos y lo reintentamos durante unos días. Si no se logra, tu tienda pasa al plan Free con sus límites; no se borra.",
    },
    {
      title: "6. Servicios adicionales",
      text: "Además de tu plan puedes contratar servicios que hace nuestro equipo (por ejemplo, fotos de producto, diseño de logo, SEO o campañas de anuncios). El alcance, el precio y la forma de cobro de cada uno están en [prep4sales.com/shopin](/shopin#servicios) o en la propuesta que te enviemos, y los aceptas antes de que empecemos.\n\nLos servicios de **pago único** se cobran al aceptarlos. Los **mensuales o anuales** se renuevan como tu plan y pueden tener una permanencia mínima, que se indica antes de contratar (por ejemplo, 3 meses en el Plan de autoridad). Te entregamos cada avance en tu panel.\n\nEl presupuesto de los anuncios no está incluido: lo pagas directo a Meta o Google. No garantizamos una posición en Google ni un nivel de ventas: garantizamos el trabajo entregado.",
    },
    {
      title: "7. Cancelación y cambios de plan",
      text: "Puedes cancelar tu plan pagado cuando quieras, desde tu panel o escribiéndonos a {email}. El plan sigue activo hasta el último día del periodo pagado y luego tu tienda pasa al plan Free. No hay reembolsos prorrateados; los casos en que sí devolvemos dinero están en nuestra [Política de cancelación y reembolsos](/cancelacion-y-reembolsos).\n\nUn servicio con permanencia mínima se puede cancelar para que no se renueve al terminar esa permanencia.",
    },
    {
      title: "8. Lo que te toca como vendedor",
      text: "Tú eres el proveedor frente a tus compradores. Te corresponde:\n\n**·** Que tus productos, precios, fotos y textos sean verdaderos y que tengas derecho a usarlos.\n\n**·** Entregar lo que vendes, emitir los comprobantes de tus ventas, atender cambios, devoluciones y garantías, y tener tu propio Libro de reclamaciones cuando la ley te lo exija.\n\n**·** No vender productos prohibidos, falsificados o que requieran permisos que no tienes.\n\nLos pagos de tus compradores entran a tu propia cuenta de pasarela de pagos; sus comisiones son tuyas.",
    },
    {
      title: "9. Tu tienda y tus datos",
      text: "Tus productos, fotos, textos y la información de tus clientes son tuyos. El software, el diseño del panel y las plantillas de la tienda son de Prep4Sales.\n\nTratamos los datos de tus compradores solo por encargo tuyo y para prestarte el servicio, como explica nuestra [Política de privacidad](/privacidad). Si te vas, puedes pedirnos una copia de tus productos y pedidos antes de que se eliminen.",
    },
    {
      title: "10. Suspensión",
      text: "Podemos suspender tu tienda si la usas para actividades ilegales, para engañar a compradores o para vender productos prohibidos. Salvo que sea urgente, te avisamos antes y te damos un plazo para corregirlo.",
    },
    {
      title: "11. Cambios y ley aplicable",
      text: "Si cambiamos estas condiciones o el precio de un plan, te avisamos por correo al menos 30 días antes; el cambio no afecta el periodo que ya pagaste. Para resolver un reclamo puedes usar nuestro [Libro de reclamaciones](/libro-de-reclamaciones). Estas condiciones se rigen por las leyes de la República del Perú.",
    },
  ],
};

export const legalDefaults = {
  updated: "11 de diciembre de 2026",
  terms,
  cancellation,
  privacy,
  shopin,
};

// ─────────── Libro de reclamaciones (D. S. 011-2011-PCM y modificatorias) ───────────

export const complaints = {
  title: "Libro de reclamaciones",
  description: "Libro de reclamaciones virtual de Prep4Sales: registra tu reclamo o queja y recibe la constancia en tu correo.",
  lead: "Conforme a lo establecido en el Código de Protección y Defensa del Consumidor, contamos con un Libro de reclamaciones virtual a tu disposición. Al enviar la hoja te mostramos tu constancia con su número y te enviamos una copia a tu correo.",
  defs: {
    reclamo: "Disconformidad relacionada a los productos o servicios.",
    queja: "Disconformidad no relacionada a los productos o servicios; o malestar o descontento respecto a la atención al público.",
  },
  notes: [
    "La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para interponer una denuncia ante el INDECOPI.",
    "El proveedor deberá dar respuesta al reclamo o queja en un plazo no mayor a quince (15) días hábiles improrrogables.",
  ],
  responseDays: 15,
  services: ["Qoti", "Shopin", "Otro"],
};
