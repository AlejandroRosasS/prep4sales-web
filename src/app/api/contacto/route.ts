import { NextResponse } from "next/server";
import { SITE_KEY } from "@/content/defaults";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

const INTERESTS: Record<string, string> = { qoti: "Qoti (demo)", shopin: "Shopin (tienda)", ambos: "Los dos", otro: "Otra consulta" };
const okMail = (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  // Honeypot: los bots llenan el campo oculto; les respondemos OK sin enviar nada.
  if (str(body.website, 200)) return NextResponse.json({ ok: true });

  const lead = {
    name: str(body.name, 120),
    email: str(body.email, 200),
    company: str(body.company, 160),
    phone: str(body.phone, 40),
    message: str(body.message, 4000),
    interest: INTERESTS[str(body.interest, 20)] ?? "Otra consulta",
    referrer: str(body.referrer, 500),
    utm: "",
  };
  const utmObj: Record<string, string> =
    body.utm && typeof body.utm === "object" && !Array.isArray(body.utm)
      ? Object.fromEntries(Object.entries(body.utm as Record<string, unknown>).slice(0, 10).map(([k, v]) => [str(k, 40), str(v, 120)]))
      : {};
  lead.utm = Object.entries(utmObj).map(([k, v]) => `${k}=${v}`).join(" · ");
  if (!lead.name || !okMail(lead.email) || !lead.company) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 422 });
  }

  // 1) Guardar el lead (panel /admin › Leads). Es la fuente de verdad; el correo es aviso.
  const interestKey = INTERESTS[str(body.interest, 20)] ? str(body.interest, 20) : "otro";
  let saved = false;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/web_submit_lead`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${SUPABASE_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        p_site: SITE_KEY, p_name: lead.name, p_email: lead.email, p_company: lead.company, p_phone: lead.phone,
        p_message: lead.message, p_interest: interestKey, p_referrer: lead.referrer, p_utm: utmObj,
      }),
    });
    saved = r.ok;
    if (!r.ok) {
      const t = await r.text().catch(() => "");
      if (t.includes("rate_limited")) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
      console.error("[contacto] no se guardó el lead", r.status, t);
    }
  } catch (e) {
    console.error("[contacto] error guardando el lead", e);
  }

  // 2) Aviso por correo (si Resend está configurado).
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO || "contact@prep4sales.com";
  const from = process.env.CONTACT_FROM || "Prep4Sales <web@prep4sales.com>";
  if (!key) {
    if (!saved) console.error("[contacto] lead perdido: ni base ni RESEND_API_KEY");
    return NextResponse.json({ ok: saved }, { status: saved ? 200 : 503 });
  }

  const rows: [string, string][] = [
    ["Interés", lead.interest], ["Nombre", lead.name], ["Correo", lead.email], ["Empresa", lead.company],
    ["Teléfono", lead.phone], ["Mensaje", lead.message], ["Origen", lead.referrer], ["UTM", lead.utm],
  ];
  const html = `<h2>Nuevo contacto desde prep4sales.com</h2><table cellpadding="6">${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
    .join("")}</table>`;
  const text = rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n");

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from,
      to: to.split(",").map((s) => s.trim()),
      reply_to: lead.email,
      subject: `[prep4sales.com] ${lead.interest} · ${lead.company}`,
      // El detalle completo y su estado viven en www.prep4sales.com/admin › Leads.
      html,
      text,
    }),
  });
  if (!r.ok) console.error("[contacto] Resend respondió", r.status, await r.text().catch(() => ""));
  const ok = saved || r.ok;
  return NextResponse.json({ ok }, { status: ok ? 200 : 502 });
}
