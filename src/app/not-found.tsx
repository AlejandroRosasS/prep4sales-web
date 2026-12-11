import Link from "next/link";
import SiteLayout from "./(site)/layout";

export default function NotFound() {
  return (
    <SiteLayout>
      <section className="band soft">
        <div className="wrap sec-head center">
          <span className="kicker">Error 404</span>
          <h1>No encontramos esta página</h1>
          <p className="lead">Puede que el enlace haya cambiado. Vuelve al inicio o cuéntanos qué buscabas.</p>
          <div className="ctas"><Link className="btn btn-cta" href="/">Ir al inicio</Link><Link className="btn btn-ghost" href="/contacto">Contacto</Link></div>
        </div>
      </section>
    </SiteLayout>
  );
}
