"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Una ilustración de la web. Si en /admin › Ilustraciones se subió una versión (HTML + CSS),
 * se muestra esa, aislada en un iframe sin JavaScript para que su CSS no toque el resto de la página.
 * Si no, se muestra la original (children).
 */
export function Piece({ html, title, children }: { html?: string; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [h, setH] = useState(320);

  useEffect(() => {
    const f = ref.current;
    if (!html || !f) return;
    let ro: ResizeObserver | null = null;
    const measure = () => {
      const d = f.contentDocument;
      if (!d?.documentElement) return;
      setH(Math.max(d.documentElement.scrollHeight, d.body?.scrollHeight ?? 0));
    };
    const onLoad = () => {
      measure();
      const d = f.contentDocument;
      if (d?.body) { ro?.disconnect(); ro = new ResizeObserver(measure); ro.observe(d.body); }
      setTimeout(measure, 600);
    };
    f.addEventListener("load", onLoad);
    window.addEventListener("resize", measure);
    if (f.contentDocument?.readyState === "complete") onLoad();
    return () => { f.removeEventListener("load", onLoad); window.removeEventListener("resize", measure); ro?.disconnect(); };
  }, [html]);

  if (!html) return <>{children}</>;
  return (
    <iframe ref={ref} className="piece-frame" title={title} srcDoc={html} sandbox="allow-same-origin" loading="lazy"
      style={{ width: "100%", height: h, border: 0, display: "block", background: "transparent", colorScheme: "normal" }} />
  );
}
