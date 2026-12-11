import Link from "next/link";
import { productHref, type Content } from "@/content/defaults";

export function Footer({ c }: { c: Content }) {
  const year = new Date().getFullYear();
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div className="foot-brand">
            <img src={c.images.logoOnDark} alt="Prep4Sales" width={168} height={38} />
            <p>{c.footer.about}</p>
          </div>
          <div>
            <h4>Productos</h4>
            <ul>
              <li><a href={productHref(c, "qoti")}>Qoti</a></li>
              <li><a href={productHref(c, "shopin")}>Shopin</a></li>
            </ul>
          </div>
          <div>
            <h4>Empresa</h4>
            <ul>
              <li><Link href="/#nosotros">Nosotros</Link></li>
              <li><Link href="/contacto">Contacto</Link></li>
              <li><Link href="/privacidad">Privacidad</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contacto</h4>
            <ul>
              <li><a href={`mailto:${c.site.email}`}>{c.site.email}</a></li>
            </ul>
          </div>
        </div>
        <div className="copy"><span>© {year} Prep4Sales</span><span>{c.site.slogan}</span></div>
      </div>
    </footer>
  );
}
