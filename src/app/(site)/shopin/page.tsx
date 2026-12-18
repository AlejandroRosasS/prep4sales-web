import type { Metadata } from "next";
import "@/app/shopin-landing.css";
import { ShopinLanding } from "@/components/landing/ShopinLanding";
import { getContent } from "@/lib/content";
import { getShopinServices } from "@/lib/shopin-services";
import { SITE_URL, absUrl } from "@/content/defaults";
import { ldScript, presenceOf, productLd } from "@/lib/presence";

export async function generateMetadata(): Promise<Metadata> {
  const { shopinPage: t } = await getContent();
  return {
    title: { absolute: t.meta.title },
    description: t.meta.description,
    alternates: { canonical: "/shopin" },
    openGraph: { url: "/shopin", title: t.meta.title, description: t.meta.description , images: [(await getContent()).images.ogImage] },
  };
}

export default async function ShopinPage() {
  const [c, services] = await Promise.all([getContent(), getShopinServices()]);
  const ld = productLd({ siteUrl: SITE_URL, path: "/shopin", name: c.products.shopin.name, description: c.shopinPage.meta.description, image: absUrl(c.images.ogImage), presence: presenceOf(c.products.shopin.presence), category: "Tienda online, inventario y ventas para negocios" });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldScript(ld) }} />
      <ShopinLanding t={c.shopinPage} images={c.images} pieces={c.pieces} services={services} picks={c.shopinLaunch.picks} />
    </>
  );
}
