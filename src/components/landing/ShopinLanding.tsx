import type { Content, ShopinPage } from "@/content/defaults";
import { ShopinIcon } from "./ShopinIcons";
import { Piece } from "@/components/Piece";
import { legalRoutes } from "@/content/legal";
import { servicePrice, type ShopinService } from "@/lib/shopin-services";

export const SHOPIN_REQUEST = "/shopin/solicitar";

/** Ancla de cada servicio adicional (#servicio-diseno-de-logo-y-portada), por su nombre. */
export function serviceId(name: string) {
  return `servicio-${name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

/** Landing de Shopin en www.prep4sales.com/shopin. Todo empuja a «Quiero mi tienda». */
export function ShopinLanding({ t, images, pieces = {}, services = [], picks = [] }: {
  t: ShopinPage; images: Content["images"]; pieces?: Partial<Content["pieces"]>;
  /** Servicios ACTIVOS del panel de Shopin (en vivo). */ services?: ShopinService[];
  /** Elegidos para «¿Te falta algo?» en /admin, por id. */ picks?: Content["shopinLaunch"]["picks"];
}) {
  const h = t.hero;
  // Servicios marcados para «¿Te falta algo?» en /admin (sin precio: cada tarjeta lleva a su servicio).
  // Un elegido cuyo servicio se apagó en Shopin no está en services, así que no sale.
  const byId = new Map(services.map((v) => [v.id, v]));
  const launch = picks.flatMap((p) => { const v = byId.get(p.id); return v ? [{ ...v, hook: p.hook }] : []; });
  const req = (origin: string, plan?: string) => `${SHOPIN_REQUEST}?cta=${origin}${plan ? `&plan=${encodeURIComponent(plan)}` : ""}`;
  return (
    <div className="sl">
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1>{h.title} <span className="sub">{h.titleSub}</span></h1>
            <p className="lead">{h.lead}</p>
            <div className="ctas">
              <a className="btn btn-cta" href={req("hero")} data-cta="shopin-hero">{t.cta.main}<ShopinIcon name="arrow" width={2.4} /></a>
              <a className="btn btn-ghost" href="#como-funciona">{t.cta.howItWorks}</a>
            </div>
            <div className="reassure">
              {h.reassure.map((r, i) => <span key={i}><ShopinIcon name="check" width={2.4} />{r}</span>)}
            </div>
          </div>
          <Piece html={pieces["shopin-hero"]} title="Ilustración: tienda y celular">
          <div className="stage" role="img" aria-label={h.illustrative}>
            <div className="browser" aria-hidden="true">
              <div className="b-bar"><div className="dots"><i /><i /><i /></div><span className="url">{h.storeUrl}</span></div>
              <div className="s-head">
                <span className="s-brand">{h.storeBrand}</span>
                <span className="s-nav">{h.storeNav.map((n, i) => <span key={i}>{n}</span>)}</span>
                <span className="s-cart"><img src={images.shopinCartOnLight} alt="" />Carrito <b>2</b></span>
              </div>
              <div className="s-banner"><small>{h.bannerSmall}</small><b>{h.bannerTitle}</b></div>
              <div className="prods">
                {h.products.map((p, i) => (
                  <div className="prod" key={i}><div className="pimg">Foto</div><b>{p.name}</b><span>{p.price}</span><em>Agregar</em></div>
                ))}
              </div>
            </div>
            <div className="phone" aria-hidden="true">
              <div className="phone-in">
                <div className="notif">
                  <div className="ttl"><img src={images.shopinCartOnLight} alt="" />{h.orderTitle}</div>
                  <p>{h.orderText}</p>
                  <p className="amt">{h.orderAmount}</p>
                  <span className="paid">{h.orderPaid}</span>
                </div>
                <div className="notif"><p><b>{h.marginTitle}</b></p><p className="amt">{h.marginValue}</p><p className="muted">{h.marginNote}</p></div>
              </div>
            </div>
            <span className="tag-illus illus-note">{h.illustrative}</span>
          </div>
          </Piece>
        </div>
      </section>

      <section className="band" id="problemas">
        <div className="wrap">
          <div className="sec-head"><span className="kicker">{t.pains.kicker}</span><h2>{t.pains.title}</h2><p className="lead">{t.pains.lead}</p></div>
          <div className="grid g3 pain">
            {t.pains.items.map((p, i) => (
              <div className="card" key={i}><h3><span className="x" aria-hidden="true">×</span>{p.title}</h3><p>{p.text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="band dark" id="como-funciona">
        <div className="wrap">
          <div className="sec-head"><span className="kicker">{t.steps.kicker}</span><h2>{t.steps.title}</h2><p className="lead">{t.steps.lead}</p></div>
          <div className="steps4">
            {t.steps.items.map((s, i) => (
              <div className="st" key={i}><span className="n">{i + 1}</span><h3>{s.title}</h3><p>{s.text}</p>{s.who ? <span className="who">{s.who}</span> : null}</div>
            ))}
          </div>
          <div className="ctas"><a className="btn btn-cta" href={req("pasos")} data-cta="shopin-pasos">{t.cta.main}</a></div>
        </div>
      </section>

      <section className="band" id="incluye">
        <div className="wrap">
          <div className="sec-head"><span className="kicker">{t.features.kicker}</span><h2>{t.features.title}</h2><p className="lead">{t.features.lead}</p></div>
          <div className="grid g3">
            {t.features.items.map((f, i) => (
              <div className="card" key={i}><span className="ico"><ShopinIcon name={f.icon} /></span><h3>{f.title}</h3><p>{f.text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="band soft" id="planes">
        <div className="wrap">
          <div className="sec-head center"><span className="kicker">{t.plans.kicker}</span><h2>{t.plans.title}</h2><p className="lead">{t.plans.lead}</p></div>
          <div className="plans">
            {t.plans.items.map((p, i) => (
              <div className={`plan${p.highlight ? " hl" : ""}`} key={i}>
                {p.image ? <img className="pimg" src={p.image} alt={`Plan ${p.name} de Shopin`} width={480} height={300} loading="lazy" /> : null}
                <div className="pname">{p.name}{p.highlight ? <span className="badge">{t.plans.recommended}</span> : null}</div>
                <div className="price">{p.price} {p.period ? <small>{p.period}</small> : null}</div>
                {p.summary ? <p className="psum">{p.summary}</p> : null}
                <ul>{[...(p.limits ?? []), ...p.points].map((x, j) => <li key={j}><ShopinIcon name="check" /><span>{x}</span></li>)}</ul>
                <a className={`btn ${p.highlight ? "btn-cta" : "btn-ghost"}`} href={req(`plan-${p.name.toLowerCase()}`, p.name)} data-cta={`shopin-plan-${p.name.toLowerCase()}`}>{p.buy || `${t.plans.startWith} ${p.name}`}</a>
              </div>
            ))}
          </div>
          {t.plans.note ? <p className="muted" style={{ textAlign: "center", marginTop: 18, fontSize: 14 }}>{t.plans.note}</p> : null}
          {t.plans.limitsNote ? <p className="muted" style={{ textAlign: "center", marginTop: 8, fontSize: 14 }}>{t.plans.limitsNote}</p> : null}
          {t.plans.howTo?.steps?.length ? (
            <div className="howto">
              <b>{t.plans.howTo.title}</b>
              <ol>{t.plans.howTo.steps.map((x, i) => <li key={i}>{x}</li>)}</ol>
              {t.plans.termsLink ? <p className="terms-link"><a href={legalRoutes.shopin}>{t.plans.termsLink}</a></p> : null}
            </div>
          ) : null}
        </div>
      </section>

      {launch.length && t.launch ? (
        <section className="band dark" id="te-falta-algo">
          <div className="wrap">
            <div className="sec-head"><span className="kicker">{t.launch.kicker}</span><h2>{t.launch.title}</h2>{t.launch.lead ? <p className="lead">{t.launch.lead}</p> : null}</div>
            <div className="launch">
              {launch.map((v) => (
                <a className="lnch" key={v.id} href={`#${serviceId(v.name)}`} data-cta="shopin-falta-algo">
                  <span className="q" aria-hidden="true">?</span>
                  <b>{v.hook || v.name}</b>
                  <span className="svc-name">{v.name}</span>
                  <span className="go">{t.launch.more}<ShopinIcon name="arrow" width={2.4} /></span>
                </a>
              ))}
            </div>
            {t.launch.cta ? <div className="ctas"><a className="btn btn-cta" href="#servicios" data-cta="shopin-falta-algo-todos">{t.launch.cta}</a></div> : null}
          </div>
        </section>
      ) : null}

      {services.length ? (
        <section className="band" id="servicios">
          <div className="wrap">
            <div className="sec-head"><span className="kicker">{t.services.kicker}</span><h2>{t.services.title}</h2><p className="lead">{t.services.lead}</p></div>
            <div className="grid g3 services">
              {services.map((v) => {
                const pr = servicePrice(v);
                return (
                  <div className="card svc" key={v.id} id={serviceId(v.name)}>
                    <h3>{v.name}</h3>
                    {v.summary ? <p>{v.summary}</p> : null}
                    {v.details ? <details className="svc-inc"><summary>{t.services.more}</summary><p>{v.details}</p></details> : null}
                    <div className="svc-price">
                      {pr ? <>{pr.from ? <small>{t.services.priceFrom} </small> : null}<b>{pr.amount}</b>{pr.billing ? <small> {pr.billing}</small> : null}</> : <b className="muted">{t.services.noPrice}</b>}
                      {v.min_months && v.min_months > 1 ? <small className="svc-min">{t.services.minimum.replace("{n}", String(v.min_months))}</small> : null}
                    </div>
                    <a className="btn btn-ghost btn-sm" href={`${SHOPIN_REQUEST}?cta=servicio&servicio=${encodeURIComponent(v.name)}`} data-cta="shopin-servicio">{t.services.ask}</a>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      <section className="band" style={{ paddingBlock: "clamp(40px,6vw,72px)" }}>
        <div className="wrap">
          <div className="cross">
            <img src={images.qotiOnDark} alt="Qoti" />
            <div><b>{t.cross.title}</b><p className="muted">{t.cross.text}</p></div>
            <a className="btn btn-ghost btn-sm" href="/qoti">{t.cross.cta}</a>
          </div>
        </div>
      </section>

      <section className="band soft" id="faq">
        <div className="wrap">
          <div className="sec-head center"><span className="kicker">{t.faq.kicker}</span><h2>{t.faq.title}</h2></div>
          <div className="faq">
            {t.faq.items.map((f, i) => <details key={i}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="cta-band on-dark" style={{ ["--cart-bg" as string]: `url(${JSON.stringify(images.shopinCartOnDark)})` }}>
            <div><h2>{t.finalCta.title}</h2><p>{t.finalCta.text}</p></div>
            <div className="ctas"><a className="btn btn-cta" href={req("final")} data-cta="shopin-final">{t.cta.main}</a></div>
          </div>
        </div>
      </section>
    </div>
  );
}
