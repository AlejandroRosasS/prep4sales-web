import type { Metadata } from "next";
import { ContactView } from "@/components/ContactView";
import { getContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  return {
    title: c.seo.contactTitle,
    description: c.seo.contactDescription,
    alternates: { canonical: "/contacto" },
    openGraph: { url: "/contacto", title: c.seo.contactTitle, description: c.seo.contactDescription , images: [(await getContent()).images.ogImage] },
  };
}

const VALID = new Set(["qoti", "shopin", "ambos", "otro"]);

export default async function Contacto({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [sp, c] = await Promise.all([searchParams, getContent()]);
  const raw = typeof sp.interes === "string" ? sp.interes : "";
  const interest = VALID.has(raw) ? raw : "qoti";
  return <ContactView c={c} interest={interest} />;
}
