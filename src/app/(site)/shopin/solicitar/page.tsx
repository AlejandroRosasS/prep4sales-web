import type { Metadata } from "next";
import "@/app/shopin-landing.css";
import { ShopinIcon } from "@/components/landing/ShopinIcons";
import { ShopinRequest } from "@/components/landing/ShopinRequest";
import { getContent } from "@/lib/content";
import { getShopinServices } from "@/lib/shopin-services";

export async function generateMetadata(): Promise<Metadata> {
  const { shopinPage: t } = await getContent();
  return {
    title: { absolute: t.meta.requestTitle },
    description: t.meta.requestDescription,
    alternates: { canonical: "/shopin/solicitar" },
    openGraph: { url: "/shopin/solicitar", title: t.meta.requestTitle, description: t.meta.requestDescription , images: [(await getContent()).images.ogImage] },
  };
}

export default async function ShopinSolicitar() {
  const [{ shopinPage: t }, services] = await Promise.all([getContent(), getShopinServices()]);
  const r = t.request;
  return (
    <div className="sl">
      <section className="band soft">
        <div className="wrap book">
          <div className="book-side">
            <a href="/shopin" className="muted" style={{ fontSize: 15, textDecoration: "none" }}>{r.back}</a>
            <span className="kicker">{r.kicker}</span>
            <h1 style={{ fontSize: "clamp(32px,4vw,46px)" }}>{r.title}</h1>
            <p className="lead">{r.lead}</p>
            <ul>{r.points.map((p, i) => <li key={i}><ShopinIcon name="check" width={2.4} />{p}</li>)}</ul>
          </div>
          <div className="panel">
            <ShopinRequest t={t} privacyHref="/privacidad" services={services.map((s) => s.name)} />
          </div>
        </div>
      </section>
    </div>
  );
}
