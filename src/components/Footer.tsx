import Link from "next/link";
import { footer, products, site } from "@/content/site";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div className="foot-brand">
            <img src="/brand/prep4sales-on-dark.png" alt="Prep4Sales" width={168} height={38} />
            <p>{footer.about}</p>
          </div>
          <div>
            <h4>Productos</h4>
            <ul>
              <li><a href={products.qoti.siteLive ? products.qoti.url : "/#qoti"}>Qoti</a></li>
              <li><a href={products.shopin.siteLive ? products.shopin.url : "/#shopin"}>Shopin</a></li>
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
              <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            </ul>
          </div>
        </div>
        <div className="copy"><span>© {year} Prep4Sales</span><span>{site.slogan}</span></div>
      </div>
    </footer>
  );
}
