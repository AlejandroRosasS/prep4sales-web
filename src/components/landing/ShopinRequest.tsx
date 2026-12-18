"use client";
import { useEffect, useState } from "react";
import type { ShopinPage } from "@/content/defaults";
import { track } from "@/lib/track";
import { ShopinIcon } from "./ShopinIcons";

const okMail = (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
type Field = "name" | "phone" | "email" | "company" | "category" | "size";

/** Formulario «Quiero mi tienda»: guarda el lead (interés Shopin) para el alta manual. */
export function ShopinRequest({ t, privacyHref, services = [] }: { t: ShopinPage; privacyHref: string; services?: string[] }) {
  const r = t.request;
  const [where, setWhere] = useState<string[]>([]);
  const [plan, setPlan] = useState(r.planOptions[0] ?? "");
  const [origin, setOrigin] = useState("directo");
  const [service, setService] = useState("");
  const [bad, setBad] = useState<Partial<Record<Field, boolean>>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error" | "limited">("idle");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const p = q.get("plan");
    if (p && r.planOptions.includes(p)) setPlan(p);
    const c = q.get("cta");
    if (c) setOrigin(c.slice(0, 40));
    const sv = q.get("servicio");
    if (sv && services.includes(sv)) setService(sv);
  }, [r.planOptions, services]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const errs: Record<Field, boolean> = {
      name: !v("name"), phone: !v("phone"), email: !okMail(v("email")), company: !v("company"), category: !v("category"), size: !v("size"),
    };
    setBad(errs);
    const first = (Object.keys(errs) as Field[]).find((k) => errs[k]);
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setState("sending");
    const q = new URLSearchParams(window.location.search);
    const utm = Object.fromEntries([...q].filter(([k]) => k.startsWith("utm_")));
    const message = [
      `Qué vende: ${v("category")}`,
      `Productos: ${v("size")}`,
      `Dónde vende hoy: ${where.length ? where.join(", ") : "—"}`,
      `Plan que le interesa: ${plan || "—"}`,
      ...(service ? [`Servicio adicional: ${service}`] : []),
      `Botón: ${origin}`,
    ].join("\n");
    try {
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: v("name"), email: v("email"), company: v("company"), phone: v("phone"), message,
          interest: "shopin", website: v("website"), utm, referrer: document.referrer || "",
        }),
      });
      if (res.status === 429) return setState("limited");
      if (!res.ok) throw new Error(String(res.status));
      setState("done");
      track("generate_lead", { form: "shopin_solicitud_tienda", interest: "shopin", plan, cta: origin });
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="done" role="status">
        <div className="ok"><ShopinIcon name="check" width={2.5} /></div>
        <h3 style={{ fontSize: 24 }}>{r.doneTitle}</h3>
        <p className="muted">{r.doneText}</p>
        <a className="btn btn-ghost btn-sm" href="/shopin">{r.doneBack}</a>
      </div>
    );
  }

  const field = (k: Field, label: string, input: React.ReactNode, err: string) => (
    <div className={`field${bad[k] ? " bad" : ""}`}>
      <label htmlFor={`r-${k}`}>{label}</label>
      {input}
      <span className="err">{err}</span>
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
      <div className="fgrid">
        {field("name", r.name, <input id="r-name" name="name" autoComplete="name" required />, "Escribe tu nombre.")}
        {field("phone", r.whatsapp, <input id="r-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+51 9…" required />, "Escribe tu número.")}
        {field("email", r.email, <input id="r-email" name="email" type="email" autoComplete="email" required />, "Escribe un correo válido.")}
        {field("company", r.business, <input id="r-company" name="company" autoComplete="organization" required />, "Escribe el nombre de tu negocio.")}
        {field("category", r.category, (
          <select id="r-category" name="category" required defaultValue=""><option value="">Elige una opción</option>{r.categories.map((c) => <option key={c}>{c}</option>)}</select>
        ), "Elige una opción.")}
        {field("size", r.size, (
          <select id="r-size" name="size" required defaultValue=""><option value="">Elige un rango</option>{r.sizes.map((c) => <option key={c}>{c}</option>)}</select>
        ), "Elige un rango.")}
        <div className="field full">
          <span className="lbl" id="l-where">{r.where} <span className="sl-hint">{r.whereHint}</span></span>
          <div className="chips" role="group" aria-labelledby="l-where">
            {r.whereOptions.map((w) => (
              <button key={w} type="button" aria-pressed={where.includes(w)} onClick={() => setWhere((a) => (a.includes(w) ? a.filter((x) => x !== w) : [...a, w]))}>{w}</button>
            ))}
          </div>
        </div>
        <div className="field full">
          {service ? <p className="muted" style={{ margin: "0 0 8px" }}>Servicio adicional: <b>{service}</b></p> : null}
          <span className="lbl" id="l-plan">{r.plan}</span>
          <div className="chips" role="group" aria-labelledby="l-plan">
            {r.planOptions.map((p) => <button key={p} type="button" aria-pressed={plan === p} onClick={() => setPlan(p)}>{p}</button>)}
          </div>
        </div>
      </div>
      {state === "error" || state === "limited" ? (
        <p role="alert" style={{ color: "var(--danger)", marginTop: 14 }}>{state === "limited" ? r.rateLimited : r.error}</p>
      ) : null}
      <div className="form-foot">
        <p className="legal">{r.legal} <a href={privacyHref}>Política de privacidad</a> · <a href="/shopin/condiciones">Condiciones del servicio Shopin</a></p>
        <button className="btn btn-cta" type="submit" disabled={state === "sending"}>{state === "sending" ? "Enviando…" : r.submit}</button>
      </div>
    </form>
  );
}
