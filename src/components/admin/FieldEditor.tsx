"use client";
import { useState } from "react";
import { labelFor, LIMITS } from "@/components/admin/labels";

type Upload = (f: File) => Promise<string | null>;
type Props = { path: string; value: unknown; onChange: (v: never) => void; upload: Upload; nested?: boolean };


const LONG = /(lead|text|description|about|legal|Text|Description)$/;

/** Editor genérico: dibuja un campo por cada clave del contenido según su tipo. */
export function FieldEditor({ path, value, onChange, upload }: Props) {
  const set = onChange as (v: unknown) => void;
  const key = path.split(".").pop() ?? "";

  if (typeof value === "boolean") {
    return (
      <label className="adm-chk">
        <input type="checkbox" data-path={path} checked={value} onChange={(e) => set(e.target.checked)} />
        {labelFor(path)}
      </label>
    );
  }

  if (typeof value === "string") {
    if (path.startsWith("images.") || key === "image") return <ImageField path={path} value={value} onChange={set} upload={upload} />;
    return <TextField path={path} value={value} onChange={set} long={LONG.test(key) || value.length > 90} />;
  }

  if (Array.isArray(value)) {
    const isText = value.every((x) => typeof x === "string");
    const blank = isText ? "" : Object.fromEntries(Object.entries((value[0] as object) ?? {}).map(([k, v]) => [k, typeof v === "boolean" ? false : ""]));
    return (
      <div className="adm-f">
        <span className="lbl">{labelFor(path)}</span>
        {value.map((item, i) => (
          <div className="adm-row" key={i}>
            {isText ? (
              <textarea aria-label={`${labelFor(path)} ${i + 1}`} data-path={`${path}.${i}`} value={item as string} rows={2}
                onChange={(e) => set(value.map((x, j) => (j === i ? e.target.value : x)))} />
            ) : (
              <div className="adm-sec" style={{ padding: 14 }}>
                {Object.entries(item as Record<string, unknown>).map(([k, v]) => (
                  <FieldEditor key={k} path={`${path}.${k}`} value={v} upload={upload} nested
                    onChange={((nv: unknown) => set(value.map((x, j) => (j === i ? { ...(x as object), [k]: nv } : x)))) as never} />
                ))}
              </div>
            )}
            <span style={{ display: "grid", gap: 4 }}>
              <button type="button" className="adm-mini" aria-label="Subir" disabled={i === 0}
                onClick={() => { const a = [...value]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; set(a); }}>↑</button>
              <button type="button" className="adm-mini danger" aria-label="Quitar"
                onClick={() => set(value.filter((_, j) => j !== i))}>Quitar</button>
            </span>
          </div>
        ))}
        <button type="button" className="adm-mini" style={{ justifySelf: "start" }} onClick={() => set([...value, blank])}>+ Agregar</button>
      </div>
    );
  }

  if (value && typeof value === "object") {
    const body = Object.entries(value as Record<string, unknown>).map(([k, v]) => (
      <FieldEditor key={k} path={`${path}.${k}`} value={v} upload={upload} nested
        onChange={((nv: unknown) => set({ ...(value as object), [k]: nv })) as never} />
    ));
    return path.includes(".") ? (
      <div className="adm-sec" style={{ padding: 16 }}><h3>{labelFor(path)}</h3>{body}</div>
    ) : (
      <section className="adm-sec"><h2>{labelFor(path)}</h2>{body}</section>
    );
  }
  return null;
}

function TextField({ path, value, onChange, long }: { path: string; value: string; onChange: (v: string) => void; long: boolean }) {
  const id = `f-${path.replace(/\W/g, "-")}`;
  const limit = LIMITS[path];
  return (
    <div className="adm-f">
      <label htmlFor={id}>{labelFor(path)}</label>
      {long ? (
        <textarea id={id} data-path={path} value={value} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} data-path={path} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {limit ? <span className={`cnt${value.length > limit ? " over" : ""}`}>{value.length} / {limit}</span> : null}
    </div>
  );
}

function ImageField({ path, value, onChange, upload }: { path: string; value: string; onChange: (v: string) => void; upload: Upload }) {
  const [busy, setBusy] = useState(false);
  const id = `f-${path.replace(/\W/g, "-")}`;
  const light = /OnLight$/.test(path);
  return (
    <div className="adm-f">
      <label htmlFor={id}>{labelFor(path)}</label>
      <div className="adm-img">
        <span className={`thumb${light ? " light" : ""}`}>{value ? <img src={value} alt="" /> : null}</span>
        <input id={id} data-path={path} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" disabled={busy} style={{ width: "auto", minHeight: 0 }}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setBusy(true);
            const url = await upload(f);
            setBusy(false);
            if (url) onChange(url);
          }} />
        {busy ? <span className="adm-help">Subiendo…</span> : null}
      </div>
    </div>
  );
}
