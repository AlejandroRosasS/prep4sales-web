"use server";
import { updateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/supabase-config";
import { serverClient } from "@/lib/supabase-server";

/** Tras publicar: verifica que quien llama es editor (admin de plataforma con 2FA) y refresca el sitio al instante. */
export async function refreshSite(): Promise<{ ok: boolean }> {
  const sb = await serverClient();
  const { data, error } = await sb.rpc("is_web_editor");
  if (error || data !== true) return { ok: false };
  updateTag(CONTENT_TAG);
  return { ok: true };
}
