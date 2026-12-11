import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import type { Content } from "@/content/defaults";

export function ContactView({ c, interest }: { c: Content; interest: string }) {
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
