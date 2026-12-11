import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Gtm } from "@/components/Gtm";
import { productHref } from "@/content/defaults";
import { getContent } from "@/lib/content";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const c = await getContent();
  const nav = [
    { label: "Qoti", href: productHref(c, "qoti") },
    { label: "Shopin", href: productHref(c, "shopin") },
    { label: "¿Cuál es para ti?", href: "/#para-ti" },
    { label: "Nosotros", href: "/#nosotros" },
    { label: "Contacto", href: "/contacto" },
  ];
  return (
    <>
      <Gtm id={c.seo.gtmId || process.env.NEXT_PUBLIC_GTM_ID || ""} />
      <a className="skip" href="#main">Saltar al contenido</a>
      <Header nav={nav} logo={c.images.logoOnDark} />
      <main id="main">{children}</main>
      <Footer c={c} />
    </>
  );
}
