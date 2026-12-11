import { NextResponse } from "next/server";
import { complaints } from "@/content/legal";
import { complaintSections, parseComplaint, type Complaint } from "@/lib/complaints";
import { getContent } from "@/lib/content";
import { SITE_KEY } from "@/content/defaults";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Registra la hoja en el Supabase compartido (tabla web_complaints) y devuelve su número correlativo
 * del año (000001-2026). La tabla no se puede leer ni escribir con la clave pública: solo esta función
 * (security definer) inserta y devuelve el número. Ver supabase/web_complaints.sql.
 */
async function store(c: Omit<Complaint, "code" | "createdAt">): Promise<{ code: string; createdAt: string }> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/web_file_complaint`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${SUPABASE_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ p_site: SITE_KEY, p_body: c }),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`supabase ${r.status} ${await r.text().catch(() => "")}`);
  const row = (await r.json()) as { code: string; created_at: string } | { code: string; created_at: string }[];
  const one = Array.isArray(row) ? row[0] : row;
  if (!one?.code) throw new Error("supabase sin número");
  return { code: one.code, createdAt: one.created_at };
}

function sheetHtml(c: Complaint, intro: string) {
  return `<p>${esc(intro)}</p>${complaintSections(c)
    .map(
      (s) =>
        `<h3 style="margin:18px 0 6px">${esc(s.title)}</h3><table cellpadding="5" style="border-collapse:collapse">${s.rows
          .map(([k, v]) => `<tr><td style="vertical-align:top"><b>${esc(k)}</b></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
          .join("")}</table>`,
    )
    .join("")}<p style="margin-top:18px;color:#555">${complaints.notes.map(esc).join("<br>")}</p>`;
}

const sheetText = (c: Complaint, intro: string) =>
  [intro, "", ...complaintSections(c).flatMap((s) => ["", s.title, ...s.rows.map(([k, v]) => `${k}: ${v}`)]), "", ...complaints.notes].join("\n");

async function send(key: string, body: Record<string, unknown>) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`resend ${r.status} ${await r.text().catch(() => "")}`);
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  // Honeypot: los bots llenan el campo oculto.
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: false }, { status: 400 });
  const { input, errors } = parseComplaint(body);
  if (body.minor === true && input.consumer.guardian.length < 3) errors.guardian = "Escribe el nombre del padre, madre o apoderado.";
  if (body.agree !== true) errors.agree = "Marca la casilla para continuar.";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });
  if (body.minor !== true) input.consumer.guardian = "";

  const co = (await getContent()).company;
  const base = { ...input, provider: { legalName: co.legalName, ruc: co.ruc, address: co.address } };
  let c: Complaint;
  try {
    c = { ...base, ...(await store(base)) };
  } catch (e) {
    console.error("[reclamaciones] no se pudo registrar la hoja", e);
    return NextResponse.json({ ok: false, error: "store_failed" }, { status: 502 });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.COMPLAINTS_TO || process.env.CONTACT_TO || "contact@prep4sales.com";
  const from = process.env.CONTACT_FROM || "Prep4Sales <web@prep4sales.com>";
  if (!key) {
    console.error("[reclamaciones] RESEND_API_KEY no configurada: la hoja quedó registrada sin aviso por correo", { code: c.code });
    return NextResponse.json({ ok: true, complaint: c, copySent: false });
  }

  const label = c.kind === "reclamo" ? "Reclamo" : "Queja";
  try {
    await send(key, {
      from,
      to: to.split(",").map((s) => s.trim()),
      reply_to: c.consumer.email,
      subject: `[Libro de reclamaciones] ${label} N.º ${c.code} · ${c.consumer.name}`,
      html: sheetHtml(c, `Nueva hoja en el Libro de reclamaciones de prep4sales.com. Hay que responder en un plazo máximo de ${complaints.responseDays} días hábiles.`),
      text: sheetText(c, "Nueva hoja en el Libro de reclamaciones de prep4sales.com."),
    });
  } catch (e) {
    // La hoja ya está registrada en la base: se sigue para que el consumidor reciba su copia.
    console.error("[reclamaciones] no se pudo avisar a la empresa", { code: c.code }, e);
  }

  // Copia para quien reclama (la exige el reglamento). Si falla, la constancia igual se muestra en pantalla.
  let copySent = true;
  try {
    await send(key, {
      from,
      to: [c.consumer.email],
      reply_to: to.split(",")[0].trim(),
      subject: `Tu hoja de reclamación N.º ${c.code} · Prep4Sales`,
      html: sheetHtml(c, `Hola, ${c.consumer.name}. Registramos tu ${label.toLowerCase()}. Te responderemos a este correo en un plazo máximo de ${complaints.responseDays} días hábiles. Esta es tu copia de la hoja:`),
      text: sheetText(c, `Hola, ${c.consumer.name}. Registramos tu ${label.toLowerCase()}. Te responderemos en un plazo máximo de ${complaints.responseDays} días hábiles.`),
    });
  } catch (e) {
    copySent = false;
    console.error("[reclamaciones] no se pudo enviar la copia al consumidor", { code: c.code }, e);
  }
  return NextResponse.json({ ok: true, complaint: c, copySent });
}
