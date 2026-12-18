import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/defaults";
import { getPublishedAt } from "@/lib/content";

/**
 * lastmod = fecha de la última publicación en /admin (todo el texto de la web sale de ese contenido).
 * Antes era «ahora» en cada lectura: los buscadores no podían saber qué cambió de verdad, y el cron de IndexNow
 * habría reenviado todas las páginas cada hora. Si la base no responde, se omite lastmod.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const at = await getPublishedAt();
  const page = (path: string, changeFrequency: "weekly" | "monthly" | "yearly", priority: number) => ({
    url: `${SITE_URL}${path}`,
    ...(at ? { lastModified: at } : {}),
    changeFrequency,
    priority,
  });
  return [
    page("/", "weekly", 1),
    page("/qoti", "weekly", 0.9),
    page("/shopin", "weekly", 0.9),
    page("/shopin/solicitar", "monthly", 0.7),
    page("/shopin/condiciones", "yearly", 0.3),
    page("/contacto", "monthly", 0.8),
    page("/terminos", "yearly", 0.2),
    page("/cancelacion-y-reembolsos", "yearly", 0.2),
    page("/privacidad", "yearly", 0.2),
    page("/libro-de-reclamaciones", "yearly", 0.2),
  ];
}
