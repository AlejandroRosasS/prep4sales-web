import type { Metadata } from "next";
import { ComplaintForm } from "@/components/ComplaintForm";
import { complaints } from "@/content/legal";
import { getContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: complaints.title,
    description: complaints.description,
    alternates: { canonical: "/libro-de-reclamaciones" },
    openGraph: { url: "/libro-de-reclamaciones", images: [(await getContent()).images.ogImage] },
  };
}

export default async function Page() {
  const c = await getContent();
  return (
    <section className="band soft">
      <div className="wrap" style={{ maxWidth: 860 }}>
        <div className="sec-head no-print">
          <span className="kicker">Prep4Sales</span>
          <h1 style={{ fontSize: "clamp(30px,4vw,42px)" }}>{complaints.title}</h1>
          <p className="lead">{complaints.lead}</p>
        </div>
        <div className="panel">
          <ComplaintForm company={{ legalName: c.company.legalName, ruc: c.company.ruc, address: c.company.address, email: c.site.email }} />
        </div>
      </div>
    </section>
  );
}
