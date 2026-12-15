import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/supabase-config";
import { syncProducts } from "@/lib/seo/sync";

/**
 * Cron diario de Google por producto (vercel.json, 11:00 UTC = 6:00 Lima). Necesita en Vercel:
 * CRON_SECRET (Vercel lo manda como Bearer), SUPABASE_SECRET_KEY (la compartida del equipo en Vercel;
 * también vale SUPABASE_SERVICE_ROLE_KEY) y GA_SERVICE_ACCOUNT.
 * Sin ellas responde 503 y no hace nada; el botón «Sincronizar ahora» de /admin sigue funcionando.
 */
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !key || !process.env.GA_SERVICE_ACCOUNT) return Response.json({ ok: false, error: "Faltan variables de entorno." }, { status: 503 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ ok: false }, { status: 401 });
  const db = createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const lines = await syncProducts(db, { budgetMs: 250_000 });
    return Response.json({ ok: true, lines });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : "error" }, { status: 500 });
  }
}
