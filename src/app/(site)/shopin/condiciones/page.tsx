import type { Metadata } from "next";
import { LegalArticle } from "@/components/LegalText";
import { getContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const d = (await getContent()).legal.shopin;
  return {
    title: d.title,
    description: d.description,
    alternates: { canonical: "/shopin/condiciones" },
    openGraph: { url: "/shopin/condiciones", title: d.title, description: d.description , images: [(await getContent()).images.ogImage] },
  };
}

export default async function Page() {
  return <LegalArticle c={await getContent()} doc="shopin" />;
}
