"use client";
import { useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SITE_KEY, type Content, type PieceKey } from "@/content/defaults";
import { toast } from "@/components/admin/Toast";

const META: { key: PieceKey; name: string; where: string }[] = [
  { key: "home-qoti", name: "Ventana de Qoti", where: "Portada, bloque Qoti" },
  { key: "home-shopin", name: "Ventana de Shopin", where: "Portada, bloque Shopin" },
  { key: "qoti-hero", name: "Forecast y aprobación en el celular", where: "Landing Qoti, arriba (con animación)" },
  { key: "qoti-forecast", name: "Pronóstico de la cotización", where: "Landing Qoti, pilar 1" },
  { key: "qoti-goals", name: "Objetivos del mes", where: "Landing Qoti, pilar 2" },
  { key: "qoti-approvals", name: "Solicitud de aprobación", where: "Landing Qoti, pilar 3" },
  { key: "shopin-hero", name: "Tienda y celular", where: "Landing Shopin, arriba (con animación)" },
];
const MAX = 400_000;
type Version = { id: string; file_name: string; created_at: string };

const stamp = () => new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
function saveText(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/html;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
const fmt = (d: string) => new Date(d).toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" });

/** Ilustraciones de la web como HTML + CSS: descargar, subir una versión, historial y volver a la original. */
export function PiecesPanel({ sb, pieces, published, onChange }: {
  sb: SupabaseClient;
  pieces: Content["pieces"];
  published: Content["pieces"];
  onChange: (v: Content["pieces"]) => void;
}) {
  return (
    <>
      <div className="adm-sec">
        <p className="adm-help">
          Cada ilustración de la web es un archivo HTML con su CSS. Descárgalo, edítalo (en tu editor o conmigo) y súbelo como nueva versión: queda en el historial y puedes volver a cualquier versión anterior o a la original. Se muestra aislada y sin JavaScript, así que usa solo HTML y CSS (las animaciones CSS sí funcionan). Los cambios salen a la web al publicar.
        </p>
      </div>
      <div className="adm-pcs">
        {META.map((m) => (
          <PieceCard key={m.key} m={m} sb={sb} html={pieces[m.key]} live={published[m.key]}
            onSet={(v) => onChange({ ...pieces, [m.key]: v })} />
        ))}
      </div>
    </>
  );
}

function PieceCard({ m, sb, html, live, onSet }: {
  m: (typeof META)[number];
  sb: SupabaseClient;
  html: string;
  live: string;
  onSet: (v: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [versions, setVersions] = useState<Version[] | null>(null);
  const id = `pc-${m.key}`;
  const original = `/pieces/${m.key}.html`;
  const state = html ? (html === live ? "Versión subida · publicada" : "Versión subida · sin publicar") : live ? "Original · sin publicar" : "Original";

  async function loadVersions() {
    const { data, error } = await sb.from("web_piece_versions").select("id, file_name, created_at")
      .eq("site", SITE_KEY).eq("piece", m.key).order("created_at", { ascending: false }).limit(50);
    if (error) toast(`No se pudo leer el historial: ${error.message}`, false);
    setVersions((data ?? []) as Version[]);
  }

  async function download() {
    if (html) return saveText(html, `${m.key}-${stamp()}.html`);
    const r = await fetch(original);
    if (!r.ok) return toast("No se pudo descargar la original", false);
    saveText(await r.text(), `${m.key}-original.html`);
  }

  async function upload(f: File) {
    if (!/\.html?$/i.test(f.name) && f.type !== "text/html") return toast("Sube un archivo .html", false);
    if (f.size > MAX) return toast("El archivo pasa de 400 KB: quita imágenes incrustadas o súbelas en Imágenes", false);
    const text = await f.text();
    if (!/<[a-z!]/i.test(text)) return toast("El archivo no parece HTML", false);
    setBusy(true);
    const { error } = await sb.from("web_piece_versions").insert({ site: SITE_KEY, piece: m.key, html: text, file_name: f.name.slice(0, 200) });
    setBusy(false);
    if (error) return toast(`No se pudo guardar la versión: ${error.message}`, false);
    onSet(text);
    if (open) loadVersions(); else setVersions(null);
    toast(/<script/i.test(text) ? `${m.name}: subida. Ojo: su JavaScript no se ejecuta en la web` : `${m.name}: versión subida, lista para publicar`, !/<script/i.test(text));
  }

  async function getHtml(v: Version) {
    const { data, error } = await sb.from("web_piece_versions").select("html").eq("id", v.id).single();
    if (error || !data) { toast("No se pudo leer esa versión", false); return null; }
    return (data as { html: string }).html;
  }

  return (
    <div className="adm-pc">
      <div className="adm-pc-pic">
        <iframe title={`Vista de ${m.name}`} sandbox="allow-same-origin" loading="lazy"
          {...(html ? { srcDoc: html } : { src: original })} />
      </div>
      <div className="adm-pc-body">
        <b>{m.name}</b>
        <small><strong>Dónde se ve:</strong> {m.where}</small>
        <small><strong>Estado:</strong> {state}</small>
        <div className="adm-imgc-acts">
          <button type="button" className="adm-mini" onClick={download}>Descargar HTML</button>
          <label className="adm-mini" htmlFor={id}>{busy ? "Subiendo…" : "Subir versión"}</label>
          <input id={id} type="file" hidden accept=".html,.htm,text/html"
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} />
          {html ? <button type="button" className="adm-mini" onClick={() => { onSet(""); toast(`${m.name}: vuelve a la original al publicar`, true); }}>Volver a la original</button> : null}
          <button type="button" className="adm-mini" aria-expanded={open} onClick={() => { if (!open) loadVersions(); setOpen(!open); }}>Historial</button>
        </div>
        {open ? (
          <div className="adm-pc-hist">
            {versions === null ? <small>Cargando…</small> : versions.length === 0 ? <small>Todavía no hay versiones subidas.</small> : (
              <ul>
                {versions.map((v) => (
                  <li key={v.id}>
                    <span>{fmt(v.created_at)}<small>{v.file_name}</small></span>
                    <button type="button" className="adm-mini" onClick={async () => { const t = await getHtml(v); if (t) saveText(t, `${m.key}-${v.created_at.slice(0, 10)}.html`); }}>Descargar</button>
                    <button type="button" className="adm-mini" onClick={async () => { const t = await getHtml(v); if (t) { onSet(t); toast(`${m.name}: versión del ${fmt(v.created_at)} lista para publicar`, true); } }}>Usar esta</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
