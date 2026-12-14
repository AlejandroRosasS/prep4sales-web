import Link from "next/link";
import { CheckList, Icon } from "@/components/Icons";
import { Selector } from "@/components/Selector";
import { productHref, type Content } from "@/content/defaults";
import { Piece } from "@/components/Piece";

/** Portada completa. La usan la página pública (contenido publicado) y la vista previa del panel (borrador). */
export function HomeView({ c }: { c: Content }) {
  const { hero, qotiBlock, shopinBlock, why, finalCta, products, images } = c;
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1>{hero.title} <span className="sub">{hero.titleSub}</span></h1>
            <p className="lead">{hero.lead}</p>
            <div className="ctas">
              <Link className="btn btn-cta" href="/#para-ti" data-cta="hero">
                {hero.cta}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
              </Link>
              <Link className="btn btn-ghost" href="/contacto">{hero.ctaSecondary}</Link>
            </div>
            <p className="slogan">{c.site.slogan.toUpperCase()}</p>
          </div>
          <div className="doors" aria-label="Nuestros productos">
            <a className="door dq" href={productHref(c, "qoti")}>
              <img src={images.qotiOnDark} alt="Qoti" />
              <span><b>{hero.qotiDoorTitle}</b><small>{hero.qotiDoorSub}</small></span>
              <i aria-hidden="true">→</i>
            </a>
            <a className="door ds" href={productHref(c, "shopin")}>
              <img src={images.shopinOnLight} alt="Shopin" />
              <span><b>{hero.shopinDoorTitle}</b><small>{hero.shopinDoorSub}</small></span>
              <i aria-hidden="true">→</i>
            </a>
          </div>
        </div>
      </section>

      <section className="band pb pq" id="qoti">
        <div className="wrap pb-grid">
          <div className="pb-txt">
            <img className="pb-logo" src={images.qotiOnLight} alt="Qoti" />
            <span className="kicker">{qotiBlock.kicker}</span>
            <h2>{qotiBlock.title}</h2>
            <p className="lead">{qotiBlock.lead}</p>
            <CheckList items={qotiBlock.bullets} />
            <div className="ctas">
              <Link className="btn btn-cta" href={products.qoti.ctaHref} data-cta="band-qoti">{products.qoti.ctaLabel}</Link>
              <Link className="lnk" href="/qoti">{products.qoti.pageLabel}</Link>
            </div>
          </div>
          <Piece html={c.pieces["home-qoti"]} title="Ilustración: forecast de Qoti">
          <div className="pb-pic">
            <div className="win q" aria-hidden="true">
              <div className="win-top"><img src={images.qotiOnDark} alt="" /><small>Forecast del equipo · este mes</small></div>
              <div className="q-body">
                <div className="fc"><small>Número del mes · meta USD 400,000.00</small><strong>USD 318,400.00</strong></div>
                <div className="goal"><span style={{ width: "80%" }} /></div>
                <div className="blocks">
                  <div className="blk sum"><small>Ganadas</small><b>14</b></div>
                  <div className="blk sum"><small>Compromisos</small><b>9</b></div>
                  <div className="blk"><small>Apuestas</small><b>17</b></div>
                  <div className="blk"><small>Tanque</small><b>32</b></div>
                  <div className="blk"><small>Frías</small><b>6</b></div>
                </div>
                <div className="appr"><span>Carlos M. pide 3 % · Grupo Pacífico</span><em>Aprobar</em></div>
                <div className="appr"><span>Ana R. · meta del mes</span><span className="muted" style={{ fontWeight: 600 }}>92 %</span></div>
              </div>
            </div>
            <span className="tag-illus">Vista ilustrativa · datos de ejemplo</span>
          </div>
          </Piece>
        </div>
      </section>

      <section className="band pb ps" id="shopin">
        <div className="wrap pb-grid rev">
          <div className="pb-txt">
            <img className="pb-logo" src={images.shopinOnLight} alt="Shopin" style={{ height: 30 }} />
            <span className="kicker">{shopinBlock.kicker}</span>
            <h2>{shopinBlock.title}</h2>
            <p className="lead">{shopinBlock.lead}</p>
            <CheckList items={shopinBlock.bullets} />
            {shopinBlock.plans.length ? (
              <>
                <div className="plans" aria-label="Planes de Shopin">
                  {shopinBlock.plans.map((p) => (
                    <span key={p.name}>{p.name} · <b>{p.price}</b></span>
                  ))}
                </div>
                <span className="plans-note">{shopinBlock.plansNote}</span>
              </>
            ) : null}
            <div className="ctas">
              <Link className="btn btn-black" href={products.shopin.ctaHref} data-cta="band-shopin">{products.shopin.ctaLabel}</Link>
              <Link className="lnk" href="/shopin">{products.shopin.pageLabel}</Link>
            </div>
          </div>
          <Piece html={c.pieces["home-shopin"]} title="Ilustración: negocio en Shopin">
          <div className="pb-pic">
            <div className="win sp" aria-hidden="true">
              <div className="win-top"><img src={images.shopinOnLight} alt="" /><small>Tu negocio · este mes</small></div>
              <div className="sp-body">
                <div className="sp-kpis">
                  <div><small>Ventas</small><b>S/ 12,480.00</b></div>
                  <div><small>Margen</small><b>38 %</b></div>
                  <div><small>Pedidos</small><b>64</b></div>
                </div>
                <div className="sp-row"><span>Producto destacado</span><span>Costo S/ 52.10</span><span className="mg">Margen 42 %</span></div>
                <div className="sp-row"><span>Más vendido</span><span>Stock: 3</span><span className="low">Reponer</span></div>
                <div className="sp-row"><span>Visitas desde Google</span><span>Esta semana</span><span className="mg">+ 18 %</span></div>
              </div>
            </div>
            <span className="tag-illus">Vista ilustrativa · datos de ejemplo</span>
          </div>
          </Piece>
        </div>
      </section>

      <Selector c={c} />

      <section className="band" id="nosotros">
        <div className="wrap">
          <div className="sec-head">
            <span className="kicker">{why.kicker}</span>
            <h2>{why.title}</h2>
            <p className="lead">{why.lead}</p>
          </div>
          <div className="grid g3">
            {why.cards.map((card, i) => (
              <div className="card" key={i}>
                <span className="ico"><Icon name={card.icon} /></span>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cta-band">
            <div><h2>{finalCta.title}</h2><p>{finalCta.text}</p></div>
            <div className="ctas"><Link className="btn btn-cta" href="/contacto" data-cta="final">{finalCta.cta}</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
