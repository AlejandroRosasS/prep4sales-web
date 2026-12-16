import type { Metadata } from "next";
import "@/app/qoti-landing.css";
import { QotiLanding } from "@/components/landing/QotiLanding";
import { getContent } from "@/lib/content";
import { SITE_URL, absUrl } from "@/content/defaults";
import { ldScript, presenceOf, productLd } from "@/lib/presence";

export async function generateMetadata(): Promise<Metadata> {
  const { qotiPage: t } = await getContent();
  return {
    title: { absolute: t.meta.homeTitle },
    description: t.meta.homeDescription,
    alternates: { canonical: "/qoti" },
    openGraph: { url: "/qoti", title: t.meta.homeTitle, description: t.meta.homeDescription , images: [(await getContent()).images.ogImage] },
  };
}

export default async function QotiPage() {
  const c = await getContent();
  const ld = productLd({ siteUrl: SITE_URL, path: "/qoti", name: c.products.qoti.name, description: c.qotiPage.meta.homeDescription, image: absUrl(c.images.ogImage), presence: presenceOf(c.products.qoti.presence), category: "Software de cotizaciones y gestión comercial B2B" });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldScript(ld) }} />
      <QotiLanding t={c.qotiPage} demo={c.qotiPage.demoHref} signIn={c.qotiPage.signInHref} mark={c.images.qotiMarkOnDark} pieces={c.pieces} />
    </>
  );
}
