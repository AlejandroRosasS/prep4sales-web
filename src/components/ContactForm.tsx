"use client";
import { useState } from "react";
import Link from "next/link";
import type { Content } from "@/content/defaults";
import { track } from "@/lib/track";

const okMail = (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);

export function ContactForm({ initialInterest, c }: { initialInterest: string; c: Content }) {
  const contact = c.contact;
  const site = c.site;
  const interests = [
    { value: "qoti", label: contact.interestQoti },
    { value: "shopin", label: contact.interestShopin },
    { value: "ambos", label: contact.interestBoth },
    { value: "otro", label: contact.interestOther },
  ];
  const [interest, setInterest] = useState(initialInterest);
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [firstName, setFirstName] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const errs = { name: !v("name"), email: !okMail(v("email")), company: !v("company") };
    setBad(errs);
    const firstBad = (Object.keys(errs) as (keyof typeof errs)[]).find((k) => errs[k]);
    if (firstBad) {
      (form.elements.namedItem(firstBad) as HTMLElement | null)?.focus();
      return;
    }
    setState("sending");
    const params = new URLSearchParams(window.location.search);
    const utm = Object.fromEntries([...params].filter(([k]) => k.startsWith("utm_")));
    try {
      const r = await fetch("/api/contacto", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: v("name"), email: v("email"), company: v("company"), phone: v("phone"), message: v("message"),
          interest, website: v("website"), utm, referrer: document.referrer || "",
        }),
      });
      if (!r.ok) throw new Error(String(r.status));
      setFirstName(v("name").split(" ")[0]);
      setState("done");
      track("generate_lead", { form: "p4s_contacto", interest });
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="done" role="status">
        <div className="ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg></div>
        <h3 style={{ fontSize: 24 }}>{contact.done}</h3>
        <p className="muted">Gracias, {firstName}. Te respondemos por correo.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="fgrid">
        <div className={`field${bad.name ? " bad" : ""}`}>
          <label htmlFor="c-name">Nombre y apellido</label>
          <input id="c-name" name="name" autoComplete="name" required aria-invalid={!!bad.name} />
          <span className="err">Escribe tu nombre.</span>
        </div>
        <div className={`field${bad.email ? " bad" : ""}`}>
          <label htmlFor="c-mail">Correo</label>
          <input id="c-mail" name="email" type="email" autoComplete="email" required aria-invalid={!!bad.email} />
          <span className="err">Escribe un correo válido.</span>
        </div>
        <div className={`field${bad.company ? " bad" : ""}`}>
          <label htmlFor="c-co">Empresa o negocio</label>
          <input id="c-co" name="company" autoComplete="organization" required aria-invalid={!!bad.company} />
          <span className="err">Escribe el nombre.</span>
        </div>
        <div className="field">
          <label htmlFor="c-ph">WhatsApp o teléfono <span className="opt-t">(opcional)</span></label>
          <input id="c-ph" name="phone" type="tel" inputMode="tel" autoComplete="tel" />
        </div>
        <div className="field full">
          <span className="lbl" id="l-int">¿Qué te interesa?</span>
          <div className="chips" role="group" aria-labelledby="l-int">
            {interests.map((i) => (
              <button key={i.value} type="button" aria-pressed={interest === i.value} onClick={() => setInterest(i.value)}>{i.label}</button>
            ))}
          </div>
        </div>
        <div className="field full">
          <label htmlFor="c-msg">Mensaje <span className="opt-t">(opcional)</span></label>
          <textarea id="c-msg" name="message" />
        </div>
        <div className="hp" aria-hidden="true">
          <label htmlFor="c-web">No llenar</label>
          <input id="c-web" name="website" tabIndex={-1} autoComplete="off" />
        </div>
      </div>
      <div className="form-foot">
        <p className="legal">{contact.legal} <Link href="/privacidad">Política de privacidad</Link></p>
        <button className="btn btn-cta" type="submit" disabled={state === "sending"}>{state === "sending" ? "Enviando…" : "Enviar"}</button>
      </div>
      {state === "error" ? (
        <p className="form-error" role="alert">No pudimos enviar tu mensaje. Inténtalo otra vez o escríbenos a <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
      ) : null}
    </form>
  );
}
