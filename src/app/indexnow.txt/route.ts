import { connection } from "next/server";
import { indexNowKey } from "@/lib/seo/indexnow";

/**
 * Llave de IndexNow en texto plano (www.prep4sales.com/indexnow.txt). Sale de INDEXNOW_KEY en Vercel.
 * Dinámica a propósito: await connection() evita que se prerenderice con la llave de otro momento.
 */
export async function GET() {
  await connection();
  const key = indexNowKey();
  if (!key) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return new Response(key, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
