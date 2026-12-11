import type { Metadata } from "next";
import { defaults } from "@/content/defaults";

const site = defaults.site;

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Cómo Prep4Sales usa los datos que nos dejas en el formulario de contacto de prep4sales.com.",
  alternates: { canonical: "/privacidad" },
  openGraph: { url: "/privacidad" },
};

export default function Privacidad() {
  return (
    <section className="band">
      <div className="wrap prose">
        <span className="kicker">Prep4Sales</span>
        <h1 style={{ fontSize: "clamp(30px,4vw,42px)" }}>Política de privacidad</h1>
        <p>Esta política explica qué datos recogemos en prep4sales.com y para qué los usamos.</p>
        <h2>Qué datos recogemos</h2>
        <p>Cuando nos escribes por el formulario de contacto, recibimos tu nombre, correo, empresa, el producto que te interesa y, si los dejas, tu teléfono y tu mensaje. También registramos la página desde la que llegaste para saber qué canal te trajo.</p>
        <h2>Para qué los usamos</h2>
        <p>Solo para responderte, coordinar una demo o la creación de tu tienda, y llevarte con el equipo del producto que te sirve. No vendemos ni cedemos tus datos a terceros para publicidad.</p>
        <h2>Con quién los compartimos</h2>
        <p>Usamos proveedores que nos ayudan a operar el sitio y el correo (alojamiento web y envío de correos). Solo tratan los datos para darnos ese servicio.</p>
        <h2>Analítica</h2>
        <p>Podemos usar herramientas de medición, como Google Analytics, para entender cómo se usa el sitio. Estas herramientas usan cookies; puedes bloquearlas desde la configuración de tu navegador.</p>
        <h2>Tus derechos</h2>
        <p>Puedes pedirnos acceder, corregir o eliminar tus datos, u oponerte a su uso, escribiendo a <a href={`mailto:${site.email}`}>{site.email}</a>. En Perú, estos derechos están reconocidos por la Ley N.º 29733 de Protección de Datos Personales.</p>
        <h2>Cambios</h2>
        <p>Si cambiamos esta política, publicaremos la nueva versión en esta página.</p>
      </div>
    </section>
  );
}
