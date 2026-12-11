"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { complaints, legalRoutes } from "@/content/legal";
import { complaintSections, DOC_TYPES, parseComplaint, type Complaint } from "@/lib/complaints";

function Sheet({ c }: { c: Complaint }) {
  return (
    <div className="sheet">
      {complaintSections(c).map((s) => (
        <div key={s.title}>
          <h3>{s.title}</h3>
          <dl>
            {s.rows.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

/** Hoja de reclamación virtual: al enviarla muestra la constancia y llega una copia al correo de quien reclama. */
type Company = { legalName: string; ruc: string; address: string; email: string };

export function ComplaintForm({ company }: { company: Company }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [docType, setDocType] = useState<(typeof DOC_TYPES)[number]>("DNI");
  const [kind, setKind] = useState<"reclamo" | "queja">("reclamo");
  const [minor, setMinor] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [done, setDone] = useState<{ c: Complaint; copySent: boolean } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "");
    const payload = {
      consumer: { name: v("name"), docType, docNumber: v("docNumber"), address: v("address"), phone: v("phone"), email: v("email"), guardian: v("guardian") },
      item: { service: v("service"), description: v("description"), amount: v("amount") },
      kind,
      detail: v("detail"),
      request: v("request"),
      minor,
      agree: fd.get("agree") === "on",
      website: v("website"),
    };
    const er = parseComplaint(payload).errors;
    if (minor && v("guardian").trim().length < 3) er.guardian = "Escribe el nombre del padre, madre o apoderado.";
    if (!payload.agree) er.agree = "Marca la casilla para continuar.";
    setErrors(er);
    const first = Object.keys(er)[0];
    if (first) {
      document.getElementById(`lr-${first}`)?.focus();
      return;
    }
    setState("sending");
    try {
      const r = await fetch("/api/reclamaciones", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; complaint?: Complaint; copySent?: boolean; errors?: Record<string, string> };
      if (r.status === 422 && j.errors) {
        setErrors(j.errors);
        setState("idle");
        return;
      }
      if (!r.ok || !j.complaint) throw new Error(String(r.status));
      setDone({ c: j.complaint, copySent: !!j.copySent });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setState("error");
    }
  }

  if (done) {
    return (
      <div className="stack-lg">
        <div className="done-row no-print" role="status">
          <div className="ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg></div>
          <div>
            <h2 style={{ fontSize: 24 }}>Registramos tu hoja N.º {done.c.code}</h2>
            <p className="muted">
              Te responderemos a <b>{done.c.consumer.email}</b> en un plazo máximo de {complaints.responseDays} días hábiles.
              {done.copySent ? " Te enviamos una copia a ese correo." : " Guarda esta constancia: no pudimos enviarte la copia por correo."}
            </p>
          </div>
        </div>
        <Sheet c={done.c} />
        <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <button className="btn btn-navy" type="button" onClick={() => window.print()}>Imprimir o guardar en PDF</button>
          <Link className="btn btn-ghost" href="/">Volver a Prep4Sales</Link>
        </div>
      </div>
    );
  }

  const f = (k: string) => `field${errors[k] ? " bad" : ""}`;
  const err = (k: string) => (errors[k] ? <span className="err" id={`lr-${k}-err`}>{errors[k]}</span> : null);
  const inv = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `lr-${k}-err` } : {});

  return (
    <form onSubmit={onSubmit} noValidate className="stack-lg">
      <div className="sheet-provider">
        <b>{company.legalName}</b> · RUC {company.ruc}<br />
        {company.address}
      </div>

      <fieldset>
        <legend>1. Identificación del consumidor reclamante</legend>
        <div className="fgrid">
          <div className={`${f("name")} full`}>
            <label htmlFor="lr-name">Nombre y apellidos</label>
            <input id="lr-name" name="name" autoComplete="name" {...inv("name")} />
            {err("name")}
          </div>
          <div className="field">
            <label htmlFor="lr-docType">Tipo de documento</label>
            <select id="lr-docType" value={docType} onChange={(e) => setDocType(e.target.value as typeof docType)}>
              {DOC_TYPES.map((d) => <option key={d} value={d}>{d === "CE" ? "Carné de extranjería" : d}</option>)}
            </select>
          </div>
          <div className={f("doc")}>
            <label htmlFor="lr-doc">Número de documento</label>
            <input id="lr-doc" name="docNumber" inputMode={docType === "DNI" || docType === "RUC" ? "numeric" : "text"} {...inv("doc")} />
            {err("doc")}
          </div>
          <div className={`${f("address")} full`}>
            <label htmlFor="lr-address">Domicilio</label>
            <input id="lr-address" name="address" autoComplete="street-address" {...inv("address")} />
            {err("address")}
          </div>
          <div className={f("email")}>
            <label htmlFor="lr-email">Correo</label>
            <input id="lr-email" name="email" type="email" autoComplete="email" {...inv("email")} />
            {err("email")}
          </div>
          <div className="field">
            <label htmlFor="lr-phone">Teléfono <span className="opt-t">(opcional)</span></label>
            <input id="lr-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" />
          </div>
          <label className="check full">
            <input type="checkbox" checked={minor} onChange={(e) => setMinor(e.target.checked)} />
            <span>Soy menor de edad</span>
          </label>
          {minor ? (
            <div className={`${f("guardian")} full`}>
              <label htmlFor="lr-guardian">Nombre del padre, madre o apoderado</label>
              <input id="lr-guardian" name="guardian" {...inv("guardian")} />
              {err("guardian")}
            </div>
          ) : null}
        </div>
      </fieldset>

      <fieldset>
        <legend>2. Identificación del bien contratado</legend>
        <div className="fgrid">
          <div className="field">
            <label htmlFor="lr-service">Servicio</label>
            <select id="lr-service" name="service" defaultValue={complaints.services[0]}>
              {complaints.services.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className={f("amount")}>
            <label htmlFor="lr-amount">Monto reclamado en S/ <span className="opt-t">(opcional)</span></label>
            <input id="lr-amount" name="amount" inputMode="decimal" {...inv("amount")} />
            {err("amount")}
          </div>
          <div className={`${f("description")} full`}>
            <label htmlFor="lr-description">Descripción del servicio o cobro</label>
            <input id="lr-description" name="description" placeholder="Por ejemplo: plan Pro de Shopin, cobro del 5 de diciembre" {...inv("description")} />
            {err("description")}
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>3. Detalle de la reclamación y pedido del consumidor</legend>
        <div className="fgrid">
          <div className="field full">
            <span className="lbl" id="lr-kind-l">Tipo</span>
            <div className="chips" role="group" aria-labelledby="lr-kind-l">
              {(["reclamo", "queja"] as const).map((k) => (
                <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{k === "reclamo" ? "Reclamo" : "Queja"}</button>
              ))}
            </div>
            <p className="muted small"><b>Reclamo:</b> {complaints.defs.reclamo} <b>Queja:</b> {complaints.defs.queja}</p>
          </div>
          <div className={`${f("detail")} full`}>
            <label htmlFor="lr-detail">Detalle</label>
            <textarea id="lr-detail" name="detail" {...inv("detail")} />
            {err("detail")}
          </div>
          <div className={`${f("request")} full`}>
            <label htmlFor="lr-request">Pedido: ¿qué solución esperas?</label>
            <textarea id="lr-request" name="request" {...inv("request")} />
            {err("request")}
          </div>
        </div>
      </fieldset>

      <div className="hp" aria-hidden="true">
        <label htmlFor="lr-web">No llenar</label>
        <input id="lr-web" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <ul className="muted small notes">
        {complaints.notes.map((n) => <li key={n}>{n}</li>)}
      </ul>

      <div className={f("agree")}>
        <label className="check">
          <input id="lr-agree" type="checkbox" name="agree" {...inv("agree")} />
          <span>Declaro que los datos son verdaderos y acepto que se usen para atender mi reclamo, según la <Link href={legalRoutes.privacy}>Política de privacidad</Link>.</span>
        </label>
        {err("agree")}
      </div>

      <div className="form-foot">
        <span />
        <button className="btn btn-cta" type="submit" disabled={state === "sending"}>{state === "sending" ? "Enviando…" : "Enviar hoja de reclamación"}</button>
      </div>
      {state === "error" ? (
        <p className="form-error" role="alert">No pudimos registrar tu hoja. Inténtalo otra vez o escríbenos a <a href={`mailto:${company.email}`}>{company.email}</a>.</p>
      ) : null}
    </form>
  );
}
