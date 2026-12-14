import type { Metadata } from "next";
import { LegalArticle } from "@/components/LegalText";
import { getContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const d = (await getContent()).legal.privacy;
  return {
    title: d.title,
    description: d.description,
    alternates: { canonical: "/privacidad" },
    openGraph: { url: "/privacidad", title: d.title, description: d.description , images: [(await getContent()).images.ogImage] },
  };
}

export default async function Page() {
  return <LegalArticle c={await getContent()} doc="privacy" />;
}
