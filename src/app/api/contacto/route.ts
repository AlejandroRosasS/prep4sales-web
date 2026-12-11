import { NextResponse } from "next/server";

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
    utm: body.utm && typeof body.utm === "object"
      ? Object.entries(body.utm as Record<string, unknown>).slice(0, 10).map(([k, v]) => `${str(k, 40)}=${str(v, 120)}`).join(" · ")
      : "",
  };
  if (!lead.name || !okMail(lead.email) || !lead.company) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 422 });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO || "contact@prep4sales.com";
  const from = process.env.CONTACT_FROM || "Prep4Sales <web@prep4sales.com>";
  if (!key) {
    console.error("[contacto] RESEND_API_KEY no configurada; lead no enviado", { interest: lead.interest });
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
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
      html,
      text,
    }),
  });
  if (!r.ok) {
    console.error("[contacto] Resend respondió", r.status, await r.text().catch(() => ""));
    return NextResponse.json({ ok: false, error: "send_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
