import Link from "next/link";
import { productHref, type Content } from "@/content/defaults";
import { legalRoutes } from "@/content/legal";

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
              <li><Link href={legalRoutes.terms}>{c.footer.termsLabel}</Link></li>
              <li><Link href={legalRoutes.cancellation}>{c.footer.cancellationLabel}</Link></li>
              <li><Link href={legalRoutes.privacy}>{c.footer.privacyLabel}</Link></li>
              <li><Link href={legalRoutes.shopin}>{c.legal.shopin.title}</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contacto</h4>
            <ul>
              <li><a href={`mailto:${c.site.email}`}>{c.site.email}</a></li>
              {c.company.phone ? <li><a href={`tel:${c.company.phone.replace(/[^+\d]/g, "")}`}>{c.company.phone}</a></li> : null}
              {c.company.address ? <li>{c.company.address}</li> : null}
              {c.company.hours ? <li>{c.company.hours}</li> : null}
              <li>
                <Link href={legalRoutes.complaints} className="lr-link">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Zm0 0A2 2 0 0 0 6 22h13v-3" /><path d="M9 8h6M9 12h4" /></svg>
                  {c.footer.complaintsLabel}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="copy">
          <span>© {year} Prep4Sales · {c.company.legalName} · RUC {c.company.ruc}</span>
          {c.footer.paymentNote ? <span>{c.footer.paymentNote}</span> : null}
        </div>
      </div>
    </footer>
  );
}
