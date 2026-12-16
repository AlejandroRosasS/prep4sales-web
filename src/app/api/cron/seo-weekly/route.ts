import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/supabase-config";
import { syncSpeed } from "@/lib/seo/speedSync";
import { syncLinks } from "@/lib/seo/linksSync";

/**
 * Cron semanal de Google por producto (vercel.json, lunes 12:00 UTC = 7:00 Lima): velocidad en celular
 * (PageSpeed, PAGESPEED_API_KEY) y enlaces (Bing, BING_WEBMASTER_API_KEY; sin ella se salta).
 * Necesita CRON_SECRET y SUPABASE_SECRET_KEY (o SUPABASE_SERVICE_ROLE_KEY). Los botones de /admin funcionan igual.
 */
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !key) return Response.json({ ok: false, error: "Faltan variables de entorno." }, { status: 503 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ ok: false }, { status: 401 });
  const db = createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const [speed, links] = await Promise.all([syncSpeed(db), syncLinks(db)]);
    return Response.json({ ok: true, speed, links });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : "error" }, { status: 500 });
  }
}
