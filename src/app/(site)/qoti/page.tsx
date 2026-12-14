import type { Metadata } from "next";
import "@/app/qoti-landing.css";
import { QotiLanding } from "@/components/landing/QotiLanding";
import { getContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { qotiPage: t } = await getContent();
  return {
    title: { absolute: t.meta.homeTitle },
    description: t.meta.homeDescription,
    alternates: { canonical: "/qoti" },
    openGraph: { url: "/qoti", title: t.meta.homeTitle, description: t.meta.homeDescription , images: [(await getContent()).images.ogImage] },
  };
}

export default async function QotiPage() {
  const c = await getContent();
  return <QotiLanding t={c.qotiPage} demo={c.qotiPage.demoHref} signIn={c.qotiPage.signInHref} mark={c.images.qotiMarkOnDark} pieces={c.pieces} />;
}
