import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/supabase-config";
import { runIndexNow } from "@/lib/seo/indexnow";

/**
 * Cron de cada hora (vercel.json): avisa a IndexNow las páginas del sitemap que cambiaron.
 * Necesita CRON_SECRET, SUPABASE_SECRET_KEY (o SUPABASE_SERVICE_ROLE_KEY) e INDEXNOW_KEY.
 * Solo escribe el estado en web_seo_engines; nunca toca el contenido de la web.
 */
export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !key) return Response.json({ ok: false, error: "Faltan variables de entorno." }, { status: 503 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ ok: false }, { status: 401 });
  const db = createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const r = await runIndexNow(db);
    return Response.json(r, { status: r.ok ? 200 : 502 });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : "error" }, { status: 500 });
  }
}
