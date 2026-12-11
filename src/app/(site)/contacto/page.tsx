import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { getContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  return {
    title: c.seo.contactTitle,
    description: c.seo.contactDescription,
    alternates: { canonical: "/contacto" },
    openGraph: { url: "/contacto", title: c.seo.contactTitle, description: c.seo.contactDescription },
  };
}

const VALID = new Set(["qoti", "shopin", "ambos", "otro"]);

export default async function Contacto({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [sp, c] = await Promise.all([searchParams, getContent()]);
  const raw = typeof sp.interes === "string" ? sp.interes : "";
  const interest = VALID.has(raw) ? raw : "qoti";
  return (
    <section className="band soft">
      <div className="wrap book">
        <div className="book-side">
          <Link href="/" className="muted" style={{ fontSize: 15, textDecoration: "none" }}>← Volver a Prep4Sales</Link>
          <span className="kicker">{c.contact.kicker}</span>
          <h1 style={{ fontSize: "clamp(32px,4vw,46px)" }}>{c.contact.title}</h1>
          <p className="lead">{c.contact.lead}</p>
        </div>
        <div className="panel">
          <ContactForm initialInterest={interest} c={c} />
        </div>
      </div>
    </section>
  );
}
