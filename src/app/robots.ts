import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { SITE_URL } from "@/content/defaults";
import { getContent } from "@/lib/content";

// Solo el dominio de producción se indexa; los previews de Vercel no.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host") ?? "";
  const prodHost = new URL(SITE_URL).host;
  const c = await getContent();
  if (host !== prodHost || !c.seo.indexing) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] }, sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL };
}
