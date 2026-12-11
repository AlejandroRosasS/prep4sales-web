"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SITE_KEY } from "@/content/defaults";
import { browserClient } from "@/lib/supabase-browser";
import { toast } from "@/components/admin/Toast";

export type Lead = {
  id: string; created_at: string; name: string; email: string; company: string; phone: string; message: string;
  interest: string; referrer: string; utm: Record<string, string>; status: string; notes: string; status_changed_at: string;
};

export const STATUSES: [string, string][] = [
  ["nuevo", "Nuevo"],
  ["contactado", "Contactado"],
  ["calificado", "Calificado"],
  ["demo", "Demo / reunión agendada"],
  ["ganado", "Ganado"],
  ["perdido", "Perdido"],
  ["descartado", "Descartado (spam o no aplica)"],
];
const STATUS_LABEL = Object.fromEntries(STATUSES);
const INTEREST: Record<string, string> = { qoti: "Qoti", shopin: "Shopin", ambos: "Los dos", otro: "Otra consulta" };
const OPEN = new Set(["nuevo", "contactado", "calificado", "demo"]);
const fmt = (d: string) => new Date(d).toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" });
const ago = (d: string) => {
  const h = (Date.now() - new Date(d).getTime()) / 36e5;
  return h < 1 ? "hace menos de 1 h" : h < 48 ? `hace ${Math.floor(h)} h` : `hace ${Math.floor(h / 24)} días`;
};

export function useNewLeadsCount() {
  const [n, setN] = useState(0);
  useEffect(() => {
    browserClient().from("web_leads").select("id", { count: "exact", head: true }).eq("site", SITE_KEY).eq("status", "nuevo")
      .then(({ count }: { count: number | null }) => setN(count ?? 0));
  }, []);
  return n;
}

export function Leads() {
  const sb = browserClient();
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState<string>("abiertos");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await sb.from("web_leads").select("*").eq("site", SITE_KEY).order("created_at", { ascending: false }).limit(500);
    if (error) return setErr(`No se pudieron cargar los leads: ${error.message}`);
    setLeads(data as Lead[]);
  }, [sb]);
  useEffect(() => { load(); }, [load]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { abiertos: 0, todos: leads?.length ?? 0 };
    for (const l of leads ?? []) { c[l.status] = (c[l.status] ?? 0) + 1; if (OPEN.has(l.status)) c.abiertos++; }
    return c;
  }, [leads]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (leads ?? []).filter((l) =>
      (filter === "todos" || (filter === "abiertos" ? OPEN.has(l.status) : l.status === filter)) &&
      (!t || [l.name, l.email, l.company, l.phone, l.message].some((x) => x.toLowerCase().includes(t))));
  }, [leads, filter, q]);

  async function save(l: Lead, patch: Partial<Lead>) {
    const now = new Date().toISOString();
    const upd: Record<string, string> = { updated_at: now };
    if (patch.status !== undefined && patch.status !== l.status) { upd.status = patch.status; upd.status_changed_at = now; }
    if (patch.notes !== undefined) upd.notes = patch.notes;
    const { error } = await sb.from("web_leads").update(upd).eq("id", l.id);
    if (error) return toast(`No se pudo guardar: ${error.message}`, false);
    toast(upd.status ? `${l.name}: estado cambiado a «${STATUS_LABEL[upd.status]}»` : `Notas de ${l.name} guardadas`);
    setLeads((ls) => (ls ?? []).map((x) => (x.id === l.id ? { ...x, ...upd } as Lead : x)));
  }

  function exportCsv() {
    const cols: (keyof Lead)[] = ["created_at", "status", "interest", "name", "email", "company", "phone", "message", "notes", "referrer"];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [cols.join(","), ...shown.map((l) => cols.map((c) => esc(l[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `leads-prep4sales-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  const chips: [string, string][] = [["abiertos", "Abiertos"], ...STATUSES.map(([k, v]) => [k, v.split(" (")[0]] as [string, string]), ["todos", "Todos"]];

  return (
    <div className="adm-sec">
      <div className="adm-row" style={{ alignItems: "center", flexWrap: "wrap" }}>
        <h2>Leads de prep4sales.com</h2>
        <span style={{ flex: 1 }} />
        <button className="adm-mini" onClick={async () => { await load(); toast("Leads actualizados"); }}>Actualizar</button>
        <button className="adm-mini" onClick={exportCsv} disabled={!shown.length}>Descargar CSV</button>
      </div>
      <p className="adm-help">Cada persona que escribe en el formulario de contacto aparece aquí. Muévela de estado a medida que avanzas y deja notas de lo conversado.</p>
      <div className="chips">
        {chips.map(([k, l]) => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>{l} ({counts[k] ?? 0})</button>
        ))}
      </div>
      <input type="search" placeholder="Buscar por nombre, correo, empresa o mensaje" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar leads" />
      {err ? <p className="adm-msg err" role="alert">{err}</p> : null}
      {leads === null && !err ? <p className="muted">Cargando…</p> : null}
      {leads && shown.length === 0 ? <p className="muted">No hay leads en esta vista.</p> : null}
      <ul className="adm-leads">
        {shown.map((l) => (
          <li key={l.id} className={`st-${l.status}`}>
            <button className="adm-lead-head" aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? null : l.id)}>
              <span className={`adm-badge st-${l.status}`}>{STATUS_LABEL[l.status] ?? l.status}</span>
              <b>{l.name}</b>
              <span className="muted">{l.company}</span>
              <span className="adm-tag">{INTEREST[l.interest] ?? l.interest}</span>
              <span style={{ flex: 1 }} />
              <span className="muted" title={fmt(l.created_at)}>{ago(l.created_at)}</span>
            </button>
            {open === l.id ? <LeadDetail l={l} onSave={(p) => save(l, p)} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function LeadDetail({ l, onSave }: { l: Lead; onSave: (p: Partial<Lead>) => void }) {
  const [notes, setNotes] = useState(l.notes);
  const wa = l.phone.replace(/[^\d]/g, "");
  const utm = Object.entries(l.utm ?? {}).map(([k, v]) => `${k}=${v}`).join(" · ");
  return (
    <div className="adm-lead-body">
      <div className="adm-lead-grid">
        <div><span className="lbl">Correo</span><a href={`mailto:${l.email}`}>{l.email}</a></div>
        <div><span className="lbl">Teléfono</span>{l.phone ? <>{l.phone}{wa.length >= 8 ? <> · <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">WhatsApp</a></> : null}</> : <span className="muted">—</span>}</div>
        <div><span className="lbl">Llegó</span>{fmt(l.created_at)}</div>
        <div><span className="lbl">Último cambio de estado</span>{fmt(l.status_changed_at)}</div>
      </div>
      {l.message ? <div><span className="lbl">Mensaje</span><p style={{ whiteSpace: "pre-wrap" }}>{l.message}</p></div> : null}
      {l.referrer || utm ? <p className="adm-help">Origen: {[l.referrer, utm].filter(Boolean).join(" · ")}</p> : null}
      <div className="adm-f">
        <label htmlFor={`st-${l.id}`}>Estado</label>
        <select id={`st-${l.id}`} value={l.status} onChange={(e) => onSave({ status: e.target.value })}>
          {STATUSES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="adm-f">
        <label htmlFor={`nt-${l.id}`}>Notas</label>
        <textarea id={`nt-${l.id}`} value={notes} rows={3} onChange={(e) => setNotes(e.target.value)} placeholder="Qué conversaron, próximo paso, fecha de la demo…" />
        <button className="adm-mini" style={{ justifySelf: "start" }} disabled={notes === l.notes} onClick={() => onSave({ notes })}>Guardar notas</button>
      </div>
    </div>
  );
}
