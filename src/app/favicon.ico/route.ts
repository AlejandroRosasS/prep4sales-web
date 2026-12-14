import { defaults } from "@/content/defaults";
import { getContent } from "@/lib/content";

// Google y los navegadores piden /favicon.ico directo: se sirve el archivo (sin redirección).
// Si en /admin › Imágenes se subió otro ícono, se entrega ese.
export async function GET(req: Request) {
  const c = await getContent();
  const headers = { "cache-control": "public, max-age=3600, s-maxage=86400" };
  if (c.images.favicon && c.images.favicon !== defaults.images.favicon) {
    try {
      const r = await fetch(c.images.favicon, { next: { tags: ["web-content"], revalidate: 3600 } });
      if (r.ok) return new Response(await r.arrayBuffer(), { headers: { ...headers, "content-type": r.headers.get("content-type") || "image/png" } });
    } catch {}
  }
  const r = await fetch(new URL("/brand/favicon.ico", req.url));
  return new Response(await r.arrayBuffer(), { status: r.ok ? 200 : 404, headers: { ...headers, "content-type": "image/x-icon" } });
}
