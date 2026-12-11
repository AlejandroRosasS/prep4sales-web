"use server";
import { serverClient } from "@/lib/supabase-server";

/**
 * 🌉 **LEADS DE DEMO, CITAS Y AGENDA DE QOTI, DESDE ESTE PANEL** (pedido de
 * Alejandro, 2026-12-11). Los datos viven en la base de Qoti; este panel los
 * gestiona por la API privada de Qoti (`POST https://qoti.prep4sales.com/api/web-admin`),
 * y lo mismo se ve y se cambia en qoti.prep4sales.com/plataforma.
 *
 * - El secreto `WEB_ADMIN_API_KEY` vive solo en el servidor (Vercel, este
 *   proyecto y el de Qoti con el mismo valor). El navegador nunca lo ve.
 * - Antes de llamar, se verifica que quien pide es editor de la web
 *   (`is_web_editor()`: admin de plataforma con verificación en dos pasos),
 *   igual que al publicar.
 * - Solo pasan las operaciones de esta lista.
 */

const OPS = [
  "leads.list",
  "leads.get",
  "leads.update",
  "appointments.list",
  "appointments.move",
  "agendas.list",
  "agendas.create",
  "agendas.save",
] as const;
export type QotiOp = (typeof OPS)[number];
export type QotiResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

export async function qotiAdmin<T = unknown>(op: QotiOp, input: Record<string, unknown> = {}): Promise<QotiResult<T>> {
  if (!(OPS as readonly string[]).includes(op)) return { ok: false, error: "op" };
  const sb = await serverClient();
  const { data: editor, error } = await sb.rpc("is_web_editor");
  if (error || editor !== true) return { ok: false, error: "denied" };

  const key = process.env.WEB_ADMIN_API_KEY?.trim();
  if (!key) return { ok: false, error: "not_configured" };
  const base = (process.env.QOTI_URL?.trim() || "https://qoti.prep4sales.com").replace(/\/+$/, "");
  try {
    const response = await fetch(`${base}/api/web-admin`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ ...input, op }),
      cache: "no-store",
    });
    if (response.status === 401 || response.status === 503) return { ok: false, error: "not_configured" };
    const body = (await response.json().catch(() => null)) as { ok?: boolean; data?: T; error?: string } | null;
    if (!body) return { ok: false, error: `http_${response.status}` };
    return body.ok ? { ok: true, data: body.data as T } : { ok: false, error: body.error ?? "unknown" };
  } catch {
    return { ok: false, error: "unreachable" };
  }
}
