import { complaints } from "@/content/legal";

export type ComplaintInput = {
  consumer: { name: string; docType: "DNI" | "CE" | "Pasaporte" | "RUC"; docNumber: string; address: string; phone: string; email: string; guardian: string };
  item: { service: string; description: string; amount: string };
  kind: "reclamo" | "queja";
  detail: string;
  request: string;
};

export type Complaint = ComplaintInput & {
  code: string;
  createdAt: string;
  provider: { legalName: string; ruc: string; address: string };
};

export const DOC_TYPES = ["DNI", "CE", "Pasaporte", "RUC"] as const;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Valida y normaliza lo que llega del formulario. Devuelve los errores por campo (vacío = OK). */
export function parseComplaint(raw: unknown): { input: ComplaintInput; errors: Record<string, string> } {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, Record<string, unknown> | unknown>;
  const c = (r.consumer && typeof r.consumer === "object" ? r.consumer : {}) as Record<string, unknown>;
  const it = (r.item && typeof r.item === "object" ? r.item : {}) as Record<string, unknown>;
  const docType = (DOC_TYPES as readonly string[]).includes(str(c.docType, 12)) ? (str(c.docType, 12) as ComplaintInput["consumer"]["docType"]) : "DNI";
  const input: ComplaintInput = {
    consumer: {
      name: str(c.name, 160),
      docType,
      docNumber: str(c.docNumber, 20).replace(/\s/g, ""),
      address: str(c.address, 240),
      phone: str(c.phone, 40),
      email: str(c.email, 200),
      guardian: str(c.guardian, 160),
    },
    item: {
      service: complaints.services.includes(str(it.service, 40)) ? str(it.service, 40) : "Otro",
      description: str(it.description, 1000),
      amount: str(it.amount, 20).replace(",", "."),
    },
    kind: str(r.kind, 10) === "queja" ? "queja" : "reclamo",
    detail: str(r.detail, 4000),
    request: str(r.request, 2000),
  };
  const e: Record<string, string> = {};
  const k = input.consumer;
  if (k.name.length < 3) e.name = "Escribe tu nombre completo.";
  const okDoc = { DNI: /^\d{8}$/, RUC: /^\d{11}$/, CE: /^[A-Za-z0-9]{6,15}$/, Pasaporte: /^[A-Za-z0-9]{6,15}$/ }[k.docType];
  if (!okDoc.test(k.docNumber)) e.doc = k.docType === "DNI" ? "El DNI tiene 8 dígitos." : k.docType === "RUC" ? "El RUC tiene 11 dígitos." : "Revisa el número de documento.";
  if (k.address.length < 5) e.address = "Escribe tu domicilio.";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(k.email)) e.email = "Escribe un correo válido: ahí te enviaremos la respuesta.";
  if (input.item.amount && !(Number(input.item.amount) >= 0)) e.amount = "Escribe un monto válido.";
  if (input.item.description.length < 3) e.description = "Cuéntanos qué servicio o cobro es.";
  if (input.detail.length < 10) e.detail = "Cuéntanos qué pasó (al menos 10 caracteres).";
  if (input.request.length < 3) e.request = "Cuéntanos qué solución esperas.";
  return { input, errors: e };
}

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("es-PE", { dateStyle: "long", timeStyle: "short", timeZone: "America/Lima" }).format(new Date(iso));

/** Contenido de la hoja en el orden del formato oficial. Lo usan la constancia en pantalla y los correos. */
export function complaintSections(c: Complaint): { title: string; rows: [string, string][] }[] {
  const amount = c.item.amount ? `S/ ${Number(c.item.amount).toFixed(2)}` : "—";
  return [
    {
      title: "Hoja de reclamación",
      rows: [["N.º", c.code], ["Fecha", fmt(c.createdAt)]],
    },
    { title: "Proveedor", rows: [["Razón social", c.provider.legalName], ["RUC", c.provider.ruc], ["Dirección", c.provider.address]] },
    {
      title: "1. Identificación del consumidor reclamante",
      rows: [
        ["Nombre", c.consumer.name],
        [c.consumer.docType, c.consumer.docNumber],
        ["Domicilio", c.consumer.address],
        ["Teléfono", c.consumer.phone || "—"],
        ["Correo", c.consumer.email],
        ...(c.consumer.guardian ? ([["Padre, madre o apoderado (menor de edad)", c.consumer.guardian]] as [string, string][]) : []),
      ],
    },
    {
      title: "2. Identificación del bien contratado",
      rows: [
        ["Tipo", "Servicio"],
        ["Servicio", c.item.service],
        ["Monto reclamado", amount],
        ["Descripción", c.item.description],
      ],
    },
    {
      title: "3. Detalle de la reclamación y pedido del consumidor",
      rows: [
        ["Tipo", c.kind === "reclamo" ? "Reclamo" : "Queja"],
        ["Detalle", c.detail],
        ["Pedido", c.request],
      ],
    },
    {
      title: "4. Observaciones y acciones adoptadas por el proveedor",
      rows: [["Estado", `Pendiente de respuesta (plazo máximo: ${complaints.responseDays} días hábiles)`]],
    },
  ];
}
