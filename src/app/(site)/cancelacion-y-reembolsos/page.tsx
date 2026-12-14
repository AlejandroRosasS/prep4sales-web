import type { Metadata } from "next";
import { LegalArticle } from "@/components/LegalText";
import { getContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const d = (await getContent()).legal.cancellation;
  return {
    title: d.title,
    description: d.description,
    alternates: { canonical: "/cancelacion-y-reembolsos" },
    openGraph: { url: "/cancelacion-y-reembolsos", title: d.title, description: d.description , images: [(await getContent()).images.ogImage] },
  };
}

export default async function Page() {
  return <LegalArticle c={await getContent()} doc="cancellation" />;
}
