import { defaults, mergeContent, SITE_KEY, type Content } from "@/content/defaults";
import { CONTENT_TAG, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

/** Lee lo publicado en el gestor de contenido. Se cachea por tag y se refresca al publicar. Si la base falla, se sirven los defaults. */
export async function getContent(): Promise<Content> {
  try {
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/web_docs?site=eq.${SITE_KEY}&stage=eq.published&select=body`,
      { headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${SUPABASE_KEY}` }, next: { tags: [CONTENT_TAG], revalidate: 3600 } },
    );
    if (!r.ok) return defaults;
    const rows = (await r.json()) as { body: unknown }[];
    return mergeContent(defaults, rows[0]?.body);
  } catch {
    return defaults;
  }
}
