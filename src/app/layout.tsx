import type { Metadata, Viewport } from "next";
import { Manrope, Nunito } from "next/font/google";
import { SITE_URL, absUrl, defaults } from "@/content/defaults";
import { getContent } from "@/lib/content";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-manrope", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700", "800", "900"], variable: "--font-nunito", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  const gsv = c.seo.googleVerification || process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
  const bing = c.seo.bingVerification.trim();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: c.seo.title, template: "%s | Prep4Sales" },
    description: c.seo.description,
    alternates: { canonical: "/" },
    icons: {
      // Google prefiere /favicon.ico y tamaños múltiplos de 48 px.
      icon: c.images.favicon === defaults.images.favicon
        ? [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/brand/favicon-96.png", sizes: "96x96", type: "image/png" }, { url: "/brand/favicon-192.png", sizes: "192x192", type: "image/png" }]
        : [{ url: "/favicon.ico", sizes: "48x48" }, { url: c.images.favicon }],
      shortcut: "/favicon.ico",
      apple: c.images.appleIcon,
    },
    openGraph: { type: "website", siteName: c.site.name, locale: "es_PE", url: "/", title: c.seo.title, description: c.seo.description, images: [c.images.ogImage] },
    twitter: { card: "summary_large_image", title: c.seo.title, description: c.seo.description, images: [c.images.ogImage] },
    ...(c.seo.indexing ? {} : { robots: { index: false, follow: false } }),
    ...(gsv || bing ? { verification: { ...(gsv ? { google: gsv } : {}), ...(bing ? { other: { "msvalidate.01": bing } } : {}) } } : {}),
  };
}

export const viewport: Viewport = { themeColor: "#002A5C" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = await getContent();
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#org`,
    name: c.site.name,
    url: SITE_URL,
    logo: absUrl(c.images.logoOnLight),
    email: c.site.email,
    slogan: c.site.slogan,
    legalName: c.company.legalName,
    taxID: c.company.ruc,
    ...(c.company.phone ? { telephone: c.company.phone } : {}),
    ...(c.company.address ? { address: { "@type": "PostalAddress", streetAddress: c.company.address, addressCountry: "PE" } } : {}),
  };
  return (
    <html lang="es-PE" className={`${manrope.variable} ${nunito.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd).replace(/</g, "\\u003c") }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
