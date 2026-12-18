import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type { Content } from "@/content/defaults";
import type { LegalKey } from "@/content/legal";
import { fillLegal } from "@/lib/legal";

// Solo dos marcas: **negrita** y [texto](/ruta o https://…).
const TOKEN = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function Rich({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    if (m[1]) out.push(<strong key={i}>{m[1]}</strong>);
    else if (m[3].startsWith("/")) out.push(<Link key={i} href={m[3]}>{m[2]}</Link>);
    else out.push(<a key={i} href={m[3]} target="_blank" rel="noreferrer">{m[2]}</a>);
    last = i + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out.map((n, i) => <Fragment key={i}>{n}</Fragment>)}</>;
}

/** Página legal (términos, cancelación, privacidad) desde el contenido publicado, con los datos de la empresa. */
export function LegalArticle({ c, doc }: { c: Content; doc: LegalKey }) {
  const d = c.legal[doc];
  return (
    <section className="band">
      <div className="wrap prose">
        <span className="kicker">Prep4Sales</span>
        <h1 style={{ fontSize: "clamp(30px,4vw,42px)" }}>{d.title}</h1>
        <p className="lead"><Rich text={fillLegal(d.lead, c)} /></p>
        {(d.updated || c.legal.updated) ? <p className="muted" style={{ fontSize: 14 }}>Última actualización: {d.updated || c.legal.updated}</p> : null}
        {d.sections.map((s, si) => (
          <Fragment key={si}>
            {s.title ? <h2>{s.title}</h2> : null}
            {fillLegal(s.text, c).split(/\n\s*\n/).filter((p) => p.trim()).map((p, i) => <p key={i}><Rich text={p.trim()} /></p>)}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
