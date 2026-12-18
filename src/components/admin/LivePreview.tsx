"use client";
import type { ShopinService } from "@/lib/shopin-services";
import { useEffect, useRef, useState } from "react";
import { productHref, type Content } from "@/content/defaults";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeView } from "@/components/HomeView";
import { ContactView } from "@/components/ContactView";
import { QotiLanding } from "@/components/landing/QotiLanding";
import { ShopinLanding } from "@/components/landing/ShopinLanding";
import "@/app/qoti-landing.css";
import "@/app/shopin-landing.css";
import { labelFor } from "@/components/admin/labels";

const WIDTH = 1280;
/** Dónde vive cada grupo en la página (selectores, en orden). */
const SCOPE: Record<string, string[]> = {
  hero: [".hero"], qotiBlock: ["#qoti"], shopinBlock: ["#shopin"], selector: ["#para-ti"], why: ["#nosotros"],
  finalCta: [".cta-band"], qotiPage: ["main"], shopinPage: ["main"], contact: ["main"], footer: ["footer"], site: [".hero", "footer"], images: ["header", ".hero", "#qoti", "#shopin"],
};

const visible = (el: Element) => el.getClientRects().length > 0;
const norm = (s: string | null) => (s ?? "").replace(/\s+/g, " ");

/** Texto que se busca: el trozo más largo del valor (hasta 60 caracteres). */
function needle(v: string) {
  const best = v.split("\n").map((c) => c.replace(/\s+/g, " ").trim()).filter((c) => c.length >= 2).sort((a, b) => b.length - a.length)[0];
  return best ? best.slice(0, 60).trim() : null;
}
function findText(root: Element, n: string, upper = false): Element | null {
  const has = (el: Element) => { const t = norm(el.textContent); return t.includes(n) || (upper && t.includes(n.toUpperCase())); };
  if (!visible(root) || !has(root)) return null;
  let cur = root;
  for (;;) {
    const next = [...cur.children].find((c) => visible(c) && has(c));
    if (!next) return cur;
    cur = next;
  }
}
function findTarget(root: HTMLElement, group: string, value: unknown): Element | null {
  const areas = (SCOPE[group] ?? []).flatMap((s) => [...root.querySelectorAll(s)]).filter(visible);
  const scopes = areas.length ? areas : [root];
  if (typeof value === "string" && value.trim()) {
    for (const a of scopes) {
      if (group === "images") {
        const img = [...a.querySelectorAll("img")].find((i) => visible(i) && i.getAttribute("src") === value);
        if (img) return img;
        continue;
      }
      const n = needle(value);
      const el = n ? findText(a, n, true) : null;
      if (el) return el;
    }
  }
  return scopes[0] ?? null;
}

export type Focus = { path: string; value: unknown } | null;

/** La web en miniatura al lado del editor: resalta lo que estás editando y lleva el scroll hasta ahí, como en Shopin. */
export function LivePreview({ c, focus, page = "home", services = [] }: { c: Content; focus: Focus; page?: "home" | "qoti" | "shopin"; services?: ShopinService[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [hl, setHl] = useState<{ top: number; left: number; w: number; h: number } | null>(null);
  const scrolledFor = useRef<string | null>(null);
  const group = focus?.path.split(".")[0] ?? (page === "home" ? "hero" : page === "qoti" ? "qotiPage" : "shopinPage");

  useEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const ro = new ResizeObserver(() => setBox({ w: o.clientWidth, h: i.offsetHeight }));
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);
  const scale = box.w ? Math.min(1, box.w / WIDTH) : 0;

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const o = outer.current, i = inner.current, sc = scroller.current;
      if (!o || !i || !sc || !focus) return setHl(null);
      const el = findTarget(i, group, focus.value);
      if (!el) return setHl(null);
      const r = el.getBoundingClientRect();
      const or = o.getBoundingClientRect();
      setHl({ top: r.top - or.top - 4, left: r.left - or.left - 4, w: r.width + 8, h: r.height + 8 });
      if (scrolledFor.current !== focus.path) {
        scrolledFor.current = focus.path;
        const sr = sc.getBoundingClientRect();
        const top = r.top - sr.top + sc.scrollTop;
        const room = sc.clientHeight;
        sc.scrollTo({ top: Math.max(0, r.height > room - 40 ? top - 20 : top - (room - r.height) / 2), behavior: "smooth" });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [focus, group, c, scale, box.h]);

  const nav = [
    { label: "Qoti", href: productHref(c, "qoti") },
    { label: "Shopin", href: productHref(c, "shopin") },
    { label: "¿Cuál es para ti?", href: "/#para-ti" },
    { label: "Nosotros", href: "/#nosotros" },
    { label: "Contacto", href: "/contacto" },
  ];
  const where = page === "qoti" ? "Landing Qoti" : page === "shopin" ? "Landing Shopin" : group === "contact" ? "Contacto" : "Inicio";
  const label = focus ? `Editando: ${labelFor(focus.path.replace(/\.\d+$/, ""))}` : "";

  return (
    <aside className="adm-live" aria-label="Vista previa">
      <div className="adm-prev-bar">Vista previa · {where} · aún no publicada</div>
      <div className="adm-live-scroll" ref={scroller}>
        <div ref={outer} className="adm-live-outer" style={{ height: box.h * scale || 400 }}>
          <div ref={inner} className="adm-live-page" style={{ width: WIDTH, transform: `scale(${scale})`, visibility: scale ? "visible" : "hidden" }} inert>
            <Header nav={nav} logo={c.images.logoOnDark} />
            <main>{page === "qoti" ? <QotiLanding t={c.qotiPage} demo={c.qotiPage.demoHref} signIn={c.qotiPage.signInHref} mark={c.images.qotiMarkOnDark} pieces={c.pieces} /> : page === "shopin" ? <ShopinLanding t={c.shopinPage} images={c.images} pieces={c.pieces} services={services} picks={c.shopinLaunch.picks} /> : group === "contact" ? <ContactView c={c} interest="qoti" /> : <HomeView c={c} />}</main>
            <Footer c={c} />
          </div>
          {hl ? (
            <div className={`adm-hl${hl.top < 24 ? " below" : ""}${hl.left > box.w * 0.45 ? " right" : ""}`} style={{ top: hl.top, left: hl.left, width: hl.w, height: hl.h }} aria-hidden="true">
              {label ? <span>{label}</span> : null}
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
