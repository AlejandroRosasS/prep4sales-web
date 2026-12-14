"use client";
import { useState } from "react";
import { defaults, type Content } from "@/content/defaults";
import { toast } from "@/components/admin/Toast";

type Key = keyof Content["images"];
type Meta = { key: Key; name: string; where: string; size: string; dark?: boolean; file: string };

const GROUPS: { title: string; help: string; items: Meta[] }[] = [
  {
    title: "Logos de Prep4Sales",
    help: "PNG con fondo transparente, unos 600 px de ancho.",
    items: [
      { key: "logoOnDark", name: "Logo Prep4Sales sobre azul", where: "Menú superior, pie de página y panel", size: "600 × 140 px aprox.", dark: true, file: "prep4sales-logo-sobre-azul" },
      { key: "logoOnLight", name: "Logo Prep4Sales sobre blanco", where: "Ficha de Google (datos de la empresa) y login del panel", size: "600 × 140 px aprox.", file: "prep4sales-logo-sobre-blanco" },
    ],
  },
  {
    title: "Logos de Qoti y Shopin",
    help: "Se ven en la portada, en el selector «¿Cuál es para ti?» y en las landings.",
    items: [
      { key: "qotiOnDark", name: "Logo Qoti sobre azul", where: "Portada (puerta Qoti y ventana del forecast), selector y aviso de Qoti en /shopin", size: "400 × 130 px aprox.", dark: true, file: "qoti-logo-sobre-azul" },
      { key: "qotiOnLight", name: "Logo Qoti sobre blanco", where: "Bloque Qoti de la portada", size: "400 × 130 px aprox.", file: "qoti-logo-sobre-blanco" },
      { key: "qotiMarkOnDark", name: "Ícono «Q» de Qoti sobre azul", where: "Ilustraciones del sistema y del celular en /qoti", size: "Cuadrado, 128 × 128 px", dark: true, file: "qoti-icono-q" },
      { key: "shopinOnLight", name: "Logo Shopin sobre blanco", where: "Portada (puerta Shopin, bloque y ventana) y selector", size: "500 × 130 px aprox.", file: "shopin-logo-sobre-blanco" },
      { key: "shopinCartOnLight", name: "Carrito de Shopin (negro)", where: "Tienda y aviso de pedido de ejemplo en /shopin", size: "Cuadrado, 128 × 128 px", file: "shopin-carrito-negro" },
      { key: "shopinCartOnDark", name: "Carrito de Shopin (blanco)", where: "Marca de agua del llamado final en /shopin", size: "Cuadrado, 256 × 256 px", dark: true, file: "shopin-carrito-blanco" },
    ],
  },
  {
    title: "Ícono del sitio y redes sociales",
    help: "Los navegadores y las redes guardan estas imágenes en caché: un cambio puede tardar en verse.",
    items: [
      { key: "favicon", name: "Ícono del sitio (favicon)", where: "Pestaña del navegador, favoritos y resultados de Google", size: "Cuadrado, PNG o ICO de 48 × 48 px o más (ideal 512 × 512)", file: "favicon" },
      { key: "appleIcon", name: "Ícono para celulares (Apple)", where: "Cuando alguien guarda la web en la pantalla de inicio del iPhone o iPad", size: "PNG cuadrado de 180 × 180 px, sin transparencia", file: "apple-touch-icon" },
      { key: "ogImage", name: "Imagen para compartir", where: "Vista previa al compartir cualquier página en WhatsApp, LinkedIn, Facebook o X", size: "1200 × 630 px, JPG o PNG", dark: true, file: "imagen-para-compartir" },
    ],
  },
];

const extOf = (src: string, type?: string) =>
  (type?.split("/")[1]?.replace("x-icon", "ico").replace("vnd.microsoft.icon", "ico").replace("svg+xml", "svg").replace("jpeg", "jpg") ||
    src.split("?")[0].split(".").pop() ||
    "png").toLowerCase();

async function download(src: string, file: string) {
  try {
    const r = await fetch(src);
    if (!r.ok) throw new Error(String(r.status));
    const blob = await r.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${file}.${extOf(src, blob.type)}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  } catch {
    window.open(src, "_blank", "noopener");
  }
}

/** Todas las imágenes de la web: ver dónde se usan, descargarlas y reemplazarlas. */
export function ImagesPanel({ images, onChange, upload }: {
  images: Content["images"];
  onChange: (v: Content["images"]) => void;
  upload: (f: File) => Promise<string | null>;
}) {
  const [busy, setBusy] = useState<Key | null>(null);
  const all = GROUPS.flatMap((g) => g.items);

  async function downloadAll() {
    for (const m of all) {
      await download(images[m.key], m.file);
      await new Promise((r) => setTimeout(r, 350));
    }
    toast(`Se descargaron ${all.length} imágenes`, true);
  }

  return (
    <>
      <div className="adm-sec adm-img-head">
        <p className="adm-help">Aquí están todas las imágenes de la web. Puedes descargar la actual, reemplazarla o volver a la original. Los cambios se ven en la web al publicar.</p>
        <button type="button" className="btn btn-ghost" onClick={downloadAll}>Descargar todas</button>
      </div>
      {GROUPS.map((g) => (
        <section className="adm-sec" key={g.title}>
          <h2>{g.title}</h2>
          <p className="adm-help">{g.help}</p>
          <div className="adm-imgs">
            {g.items.map((m) => {
              const src = images[m.key];
              const changed = src !== defaults.images[m.key];
              const id = `img-${m.key}`;
              return (
                <div className="adm-imgc" key={m.key}>
                  <div className={`adm-imgc-pic${m.dark ? " dark" : ""}${m.key === "ogImage" ? " wide" : ""}`}>
                    {src ? <img src={src} alt={m.name} /> : <span>Sin imagen</span>}
                  </div>
                  <div className="adm-imgc-body">
                    <b>{m.name}{changed ? <span className="adm-badge st-contactado">Cambiada</span> : null}</b>
                    <small><strong>Dónde se ve:</strong> {m.where}</small>
                    <small><strong>Tamaño:</strong> {m.size}</small>
                    <div className="adm-imgc-acts">
                      <button type="button" className="adm-mini" onClick={() => download(src, m.file)} disabled={!src}>Descargar</button>
                      <label className="adm-mini" htmlFor={id} aria-disabled={busy === m.key}>{busy === m.key ? "Subiendo…" : "Reemplazar"}</label>
                      <input id={id} data-path={`images.${m.key}`} type="file" hidden
                        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,image/vnd.microsoft.icon,.ico"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          if (!f) return;
                          setBusy(m.key);
                          const url = await upload(f);
                          setBusy(null);
                          if (url) { onChange({ ...images, [m.key]: url }); toast(`${m.name}: lista para publicar`, true); }
                        }} />
                      {changed ? (
                        <button type="button" className="adm-mini" onClick={() => onChange({ ...images, [m.key]: defaults.images[m.key] })}>Volver a la original</button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
