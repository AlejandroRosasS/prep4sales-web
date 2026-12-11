import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { contact } from "@/content/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Conversemos sobre tu negocio: agenda una demo de Qoti o solicita tu tienda Shopin. Te respondemos y te llevamos con el equipo del producto que te sirve.",
  alternates: { canonical: "/contacto" },
  openGraph: { url: "/contacto" },
};

const VALID = new Set(contact.interests.map((i) => i.value));

export default async function Contacto({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const raw = typeof sp.interes === "string" ? sp.interes : "";
  const interest = VALID.has(raw) ? raw : "qoti";
  return (
    <section className="band soft">
      <div className="wrap book">
        <div className="book-side">
          <Link href="/" className="muted" style={{ fontSize: 15, textDecoration: "none" }}>← Volver a Prep4Sales</Link>
          <span className="kicker">{contact.kicker}</span>
          <h1 style={{ fontSize: "clamp(32px,4vw,46px)" }}>{contact.title}</h1>
          <p className="lead">{contact.lead}</p>
        </div>
        <div className="panel">
          <ContactForm initialInterest={interest} />
        </div>
      </div>
    </section>
  );
}
