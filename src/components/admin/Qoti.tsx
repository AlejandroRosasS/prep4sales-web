"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { qotiAdmin, type QotiOp } from "@/app/admin/qoti-actions";
import { toast } from "@/components/admin/Toast";

/**
 * 🌉 Leads de demo, citas y agenda de Qoti. Los datos están en la base de
 * Qoti y se gestionan aquí o en qoti.prep4sales.com/plataforma: es lo mismo.
 * Todo pasa por `qotiAdmin` (acción de servidor que verifica al editor).
 */

// ─────────── textos ───────────

const ERRORS: Record<string, string> = {
  not_configured: "Falta conectar este panel con Qoti: pon la misma WEB_ADMIN_API_KEY en Vercel, en este proyecto y en el de Qoti.",
  unreachable: "No pudimos comunicarnos con Qoti. Vuelve a intentarlo en un momento.",
  denied: "Tu sesión no tiene permiso de editor. Sal y vuelve a entrar.",
  missing: "No encontramos ese registro: puede que lo hayan cambiado en Qoti. Actualiza la lista.",
  status: "Ese estado no se puede elegir aquí. «Convertido» se marca en Qoti, vinculando el lead con su cuenta.",
  move: "Ese paso ya no corresponde al estado de la cita. Actualiza la lista.",
  hours: "Revisa el horario: cada tramo necesita su hora de inicio y una de fin posterior.",
  types: "Revisa los tipos de reunión: cada uno necesita nombre y una duración entre 5 y 480 minutos.",
  closures: "Revisa los días cerrados: cada línea empieza con una fecha AAAA-MM-DD.",
  timezone: "Esa zona horaria no existe. Usa el formato Continente/Ciudad, como America/Lima.",
  videoLink: "El enlace de videollamada tiene que empezar con https://.",
  slotStep: "El turno va de 5 a 240 minutos.",
  bufferMin: "El colchón va de 0 a 120 minutos.",
  noticeHours: "El aviso mínimo va de 0 a 336 horas.",
  daysAhead: "Los días hacia adelante van de 1 a 365.",
  name: "Escribe el nombre de la agenda.",
  incomplete: "Para activarla, la agenda necesita nombre, al menos un tipo de reunión y algún día con horario.",
};
const errorText = (e: string) => ERRORS[e] ?? `Algo falló (${e}). Vuelve a intentarlo.`;

const LEAD_STATUS: Record<string, string> = {
  new: "Nuevo",
  contacted: "Contactado",
  qualified: "Calificado",
  discarded: "Descartado",
  converted: "Convertido",
};
const MANUAL_STATUSES = ["new", "contacted", "qualified", "discarded"];
const ROLE: Record<string, string> = {
  general_manager: "Gerencia general",
  sales_manager: "Gerencia comercial",
  sales_lead: "Jefatura o supervisión de ventas",
  seller: "Vendedor o ejecutivo comercial",
  other: "Otro",
};
const TEAM: Record<string, string> = { "1_5": "1 a 5", "6_20": "6 a 20", "21_50": "21 a 50", "50_plus": "Más de 50" };
const TOOL: Record<string, string> = {
  spreadsheets: "Excel o Word",
  crm_erp: "Un CRM o ERP",
  quoting_tool: "Una herramienta de cotización",
  other: "Otro",
};
const APPT_STATUS: Record<string, string> = {
  pending: "Por confirmar",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  done: "Hecha",
  no_show: "No asistió",
};
const MOVES: Record<string, string> = { confirm: "Confirmar", cancel: "Cancelar", done: "Hecha", no_show: "No asistió" };
/** Los mismos pasos que deja la consola de Qoti, según el estado. */
const MOVES_FROM: Record<string, string[]> = {
  pending: ["confirm", "cancel", "done", "no_show"],
  confirmed: ["cancel", "done", "no_show"],
};
const MOVE_OK: Record<string, string> = {
  confirm: "Cita confirmada. Le enviamos el enlace de la videollamada.",
  cancel: "Cita cancelada. Le avisamos a quien reservó.",
  done: "Cita marcada como hecha.",
  no_show: "Cita marcada como no asistió.",
};
const DAYS: [string, string][] = [
  ["mon", "Lunes"], ["tue", "Martes"], ["wed", "Miércoles"], ["thu", "Jueves"], ["fri", "Viernes"], ["sat", "Sábado"], ["sun", "Domingo"],
];

// ─────────── tipos (lo que responde Qoti) ───────────

type QotiLead = {
  id: string; fullName: string; email: string; companyName: string; roleKey: string; teamSizeKey: string; currentToolKey: string;
  phone: string | null; status: string; notes: string; source: Record<string, string>; consent: { at?: string; textVersion?: string };
  convertedTenantName: string | null; createdAt: string;
};
type QotiAppointment = {
  id: string; status: string; startsAt: string; endsAt: string; typeName: string; timezone: string; cancelledBy: string | null;
  leadId: string; fullName: string; companyName: string; email: string;
};
type TimeRange = { from: string; to: string };
type QotiAgendaRow = {
  id: string; name: string; description: string; modality: string; videoLink: string; timezone: string;
  hours: Record<string, TimeRange[]>; closures: { date: string; note: string }[]; types: { id: string; name: string; minutes: number }[];
  slotStep: number; bufferMin: number; noticeHours: number; daysAhead: number; autoConfirm: boolean; active: boolean;
};

const when = (iso: string, timeZone: string) =>
  new Date(iso).toLocaleString("es-PE", { timeZone, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const fmt = (iso: string) => new Date(iso).toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" });

/** Carga una operación de lectura; `reload` vuelve a pedirla. */
function useQoti<T>(op: QotiOp, input: Record<string, unknown>) {
  const [data, setData] = useState<T | null>(null);
  const [err, setErr] = useState("");
  const key = JSON.stringify(input);
  const reload = useCallback(async () => {
    const r = await qotiAdmin<T>(op, JSON.parse(key) as Record<string, unknown>);
    if (r.ok) { setData(r.data); setErr(""); } else setErr(errorText(r.error));
  }, [op, key]);
  useEffect(() => { reload(); }, [reload]);
  return { data, err, reload };
}

// ─────────── leads de demo ───────────

export function QotiLeads() {
  const { data: leads, err, reload } = useQoti<QotiLead[]>("leads.list", {});
  const [filter, setFilter] = useState("abiertos");
  const [open, setOpen] = useState<string | null>(null);
  const counts = useMemo(() => {
    const c: Record<string, number> = { abiertos: 0, todos: leads?.length ?? 0 };
    for (const l of leads ?? []) { c[l.status] = (c[l.status] ?? 0) + 1; if (l.status === "new" || l.status === "contacted" || l.status === "qualified") c.abiertos++; }
    return c;
  }, [leads]);
  const shown = (leads ?? []).filter((l) =>
    filter === "todos" || (filter === "abiertos" ? ["new", "contacted", "qualified"].includes(l.status) : l.status === filter));
  const chips: [string, string][] = [["abiertos", "Abiertos"], ...Object.entries(LEAD_STATUS), ["todos", "Todos"]];

  return (
    <div className="adm-sec">
      <div className="adm-row" style={{ alignItems: "center", flexWrap: "wrap" }}>
        <h2>Leads de demo de Qoti</h2>
        <span style={{ flex: 1 }} />
        <button className="adm-mini" onClick={async () => { await reload(); toast("Leads de Qoti actualizados"); }}>Actualizar</button>
      </div>
      <p className="adm-help">Quien agendó una demostración en qoti.prep4sales.com/demo. Son los mismos que ves en Qoti › Plataforma › Leads.</p>
      <div className="chips">
        {chips.map(([k, l]) => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>{l} ({counts[k] ?? 0})</button>
        ))}
      </div>
      {err ? <p className="adm-msg err" role="alert">{err}</p> : null}
      {leads === null && !err ? <p className="muted">Cargando…</p> : null}
      {leads && shown.length === 0 ? <p className="muted">No hay leads de demo en esta vista.</p> : null}
      <ul className="adm-leads">
        {shown.map((l) => (
          <li key={l.id}>
            <button className="adm-lead-head" aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? null : l.id)}>
              <span className={`adm-badge q-${l.status}`}>{LEAD_STATUS[l.status] ?? l.status}</span>
              <b>{l.fullName}</b>
              <span className="muted">{l.companyName}</span>
              <span className="adm-tag">Demo Qoti</span>
              <span style={{ flex: 1 }} />
              <span className="muted">{fmt(l.createdAt)}</span>
            </button>
            {open === l.id ? <QotiLeadDetail l={l} onSaved={reload} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function QotiLeadDetail({ l, onSaved }: { l: QotiLead; onSaved: () => Promise<void> }) {
  const [notes, setNotes] = useState(l.notes);
  const [busy, setBusy] = useState(false);
  const detail = useQoti<{ appointments: QotiAppointment[] }>("leads.get", { id: l.id });
  const source = Object.entries(l.source ?? {}).map(([k, v]) => `${k}=${v}`).join(" · ");

  async function save(status: string, nextNotes: string) {
    setBusy(true);
    const r = await qotiAdmin("leads.update", { id: l.id, status, notes: nextNotes });
    setBusy(false);
    if (!r.ok) return toast(errorText(r.error), false);
    toast(status !== l.status ? `${l.fullName}: estado cambiado a «${LEAD_STATUS[status]}»` : `Notas de ${l.fullName} guardadas`);
    await onSaved();
  }

  return (
    <div className="adm-lead-body">
      <div className="adm-lead-grid">
        <div><span className="lbl">Correo</span><a href={`mailto:${l.email}`}>{l.email}</a></div>
        <div><span className="lbl">Teléfono</span>{l.phone || <span className="muted">—</span>}</div>
        <div><span className="lbl">Cargo</span>{ROLE[l.roleKey] ?? l.roleKey}</div>
        <div><span className="lbl">Equipo comercial</span>{TEAM[l.teamSizeKey] ?? l.teamSizeKey}</div>
        <div><span className="lbl">Hoy cotiza con</span>{TOOL[l.currentToolKey] ?? l.currentToolKey}</div>
        <div><span className="lbl">Llegó</span>{fmt(l.createdAt)}</div>
      </div>
      {source ? <p className="adm-help">Origen: {source}</p> : null}
      {l.consent?.at ? <p className="adm-help">Autorizó el uso de sus datos el {fmt(l.consent.at)} (texto {l.consent.textVersion}).</p> : null}
      <div>
        <span className="lbl">Citas</span>
        {detail.err ? <p className="adm-msg err">{detail.err}</p> : null}
        {detail.data?.appointments.length === 0 ? <p className="muted">Sin citas.</p> : null}
        <ul className="adm-qlist">
          {detail.data?.appointments.map((a) => (
            <li key={a.id}>{when(a.startsAt, a.timezone)} · {a.typeName} · <span className={`adm-badge a-${a.status}`}>{APPT_STATUS[a.status] ?? a.status}</span></li>
          ))}
        </ul>
      </div>
      <div className="adm-f">
        <label htmlFor={`qst-${l.id}`}>Estado</label>
        {l.status === "converted" ? (
          <p>Convertido{l.convertedTenantName ? ` en la cuenta «${l.convertedTenantName}»` : ""}. Se cambia en Qoti › Plataforma.</p>
        ) : (
          <select id={`qst-${l.id}`} value={l.status} disabled={busy} onChange={(e) => save(e.target.value, l.notes)}>
            {MANUAL_STATUSES.map((k) => <option key={k} value={k}>{LEAD_STATUS[k]}</option>)}
          </select>
        )}
      </div>
      <div className="adm-f">
        <label htmlFor={`qnt-${l.id}`}>Notas</label>
        <textarea id={`qnt-${l.id}`} value={notes} rows={3} onChange={(e) => setNotes(e.target.value)} placeholder="Qué conversaron, próximo paso…" />
        <button className="adm-mini" style={{ justifySelf: "start" }} disabled={busy || notes === l.notes} onClick={() => save(l.status, notes)}>Guardar notas</button>
      </div>
    </div>
  );
}

// ─────────── citas ───────────

export function QotiCitas() {
  const [view, setView] = useState<"upcoming" | "past">("upcoming");
  const { data, err, reload } = useQoti<QotiAppointment[]>("appointments.list", { when: view });
  const [busy, setBusy] = useState<string | null>(null);

  async function move(a: QotiAppointment, m: string) {
    if (m === "cancel" && !confirm(`¿Cancelar la cita de ${a.fullName}? Le avisaremos por correo.`)) return;
    setBusy(a.id);
    const r = await qotiAdmin("appointments.move", { id: a.id, move: m });
    setBusy(null);
    if (!r.ok) return toast(errorText(r.error), false);
    toast(MOVE_OK[m]);
    await reload();
  }

  return (
    <div className="adm-sec">
      <div className="adm-row" style={{ alignItems: "center", flexWrap: "wrap" }}>
        <h2>Citas de demostración de Qoti</h2>
        <span style={{ flex: 1 }} />
        <button className="adm-mini" onClick={async () => { await reload(); toast("Citas actualizadas"); }}>Actualizar</button>
      </div>
      <p className="adm-help">Confirmar envía el enlace de la videollamada a quien reservó; cancelar le avisa. Si Google Calendar está conectado en Qoti, el evento se crea o se borra solo.</p>
      <div className="chips">
        <button type="button" aria-pressed={view === "upcoming"} onClick={() => setView("upcoming")}>Próximas</button>
        <button type="button" aria-pressed={view === "past"} onClick={() => setView("past")}>Pasadas</button>
      </div>
      {err ? <p className="adm-msg err" role="alert">{err}</p> : null}
      {data === null && !err ? <p className="muted">Cargando…</p> : null}
      {data && data.length === 0 ? <p className="muted">No hay citas aquí.</p> : null}
      <ul className="adm-leads">
        {(data ?? []).map((a) => (
          <li key={a.id}>
            <div className="adm-lead-head adm-appt">
              <span className={`adm-badge a-${a.status}`}>{APPT_STATUS[a.status] ?? a.status}</span>
              <b>{when(a.startsAt, a.timezone)}</b>
              <span>{a.fullName}</span>
              <span className="muted">{a.companyName} · {a.typeName}</span>
              {a.cancelledBy ? <span className="muted">({a.cancelledBy === "lead" ? "la canceló quien reservó" : "la canceló el equipo"})</span> : null}
              <span style={{ flex: 1 }} />
              {(MOVES_FROM[a.status] ?? []).map((m) => (
                <button key={m} className={m === "cancel" ? "adm-mini danger" : "adm-mini"} disabled={busy === a.id} onClick={() => move(a, m)}>{MOVES[m]}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─────────── agenda ───────────

export function QotiAgenda() {
  const { data, err, reload } = useQoti<QotiAgendaRow[]>("agendas.list", {});
  const [busy, setBusy] = useState(false);

  async function create() {
    setBusy(true);
    const r = await qotiAdmin("agendas.create");
    setBusy(false);
    if (!r.ok) return toast(errorText(r.error), false);
    toast("Agenda creada. Nace inactiva: completa el enlace de videollamada y actívala.");
    await reload();
  }

  return (
    <>
      <div className="adm-sec">
        <h2>Agenda de demostraciones de Qoti</h2>
        <p className="adm-help">El horario en que qoti.prep4sales.com/demo ofrece demostraciones. La página pública usa la primera agenda activa y nunca muestra el enlace de videollamada. Si Google Calendar está conectado en Qoti, además se ocultan las horas en que ya tienes algo.</p>
        {err ? <p className="adm-msg err" role="alert">{err}</p> : null}
        {data === null && !err ? <p className="muted">Cargando…</p> : null}
        {data && data.length === 0 ? (
          <div><p className="muted">Todavía no hay una agenda.</p><button className="btn btn-navy" onClick={create} disabled={busy}>Crear la agenda</button></div>
        ) : null}
      </div>
      {(data ?? []).map((a) => <AgendaForm key={a.id} a={a} onSaved={reload} />)}
    </>
  );
}

function AgendaForm({ a, onSaved }: { a: QotiAgendaRow; onSaved: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const hour = (day: string, slot: number, side: "from" | "to") => a.hours?.[day]?.[slot]?.[side] ?? "";
  const types = [0, 1, 2].map((i) => a.types[i] ?? { id: "", name: "", minutes: 0 });

  return (
    <form
      className="adm-sec"
      onSubmit={async (e) => {
        e.preventDefault();
        const fields: Record<string, string> = {};
        new FormData(e.currentTarget).forEach((v, k) => { if (typeof v === "string") fields[k] = v; });
        setBusy(true);
        const r = await qotiAdmin("agendas.save", { id: a.id, fields });
        setBusy(false);
        if (!r.ok) return toast(errorText(r.error), false);
        toast("Agenda guardada.");
        await onSaved();
      }}
    >
      <h3>{a.name} {a.active ? "· activa" : "· inactiva"}</h3>
      <label className="adm-chk"><input type="checkbox" name="active" defaultChecked={a.active} /> Activa: qoti.prep4sales.com/demo ofrece sus horas</label>
      <div className="adm-f"><label htmlFor={`ag-n-${a.id}`}>Nombre</label><input id={`ag-n-${a.id}`} name="name" defaultValue={a.name} required /></div>
      <div className="adm-f"><label htmlFor={`ag-d-${a.id}`}>Descripción</label><textarea id={`ag-d-${a.id}`} name="description" defaultValue={a.description} rows={2} /></div>
      <div className="adm-agrid">
        <div className="adm-f"><label htmlFor={`ag-m-${a.id}`}>Modalidad</label>
          <select id={`ag-m-${a.id}`} name="modality" defaultValue={a.modality}><option value="video">Videollamada</option><option value="llamada">Llamada</option></select>
        </div>
        <div className="adm-f"><label htmlFor={`ag-tz-${a.id}`}>Zona horaria</label><input id={`ag-tz-${a.id}`} name="timezone" defaultValue={a.timezone} /></div>
      </div>
      <div className="adm-f">
        <label htmlFor={`ag-v-${a.id}`}>Enlace de videollamada</label>
        <input id={`ag-v-${a.id}`} name="videoLink" type="url" defaultValue={a.videoLink} placeholder="https://meet.google.com/…" />
        <span className="adm-help">Privado: solo lo recibe quien tiene la cita confirmada. Si Google Calendar está conectado, cada cita lleva su propio Meet y este enlace queda de respaldo.</span>
      </div>
      <fieldset className="adm-f">
        <legend>Horario por día</legend>
        <span className="adm-help">Hasta dos tramos por día. Deja el día vacío si no atiendes.</span>
        {DAYS.map(([day, label]) => (
          <div key={day} className="adm-day">
            <b>{label}</b>
            {[0, 1].map((slot) => (
              <span key={slot}>
                <input type="time" name={`hours.${day}.${slot}.from`} defaultValue={hour(day, slot, "from")} aria-label={`${label}, tramo ${slot + 1}, desde`} />
                {" a "}
                <input type="time" name={`hours.${day}.${slot}.to`} defaultValue={hour(day, slot, "to")} aria-label={`${label}, tramo ${slot + 1}, hasta`} />
              </span>
            ))}
          </div>
        ))}
      </fieldset>
      <fieldset className="adm-f">
        <legend>Tipos de reunión</legend>
        <span className="adm-help">Nombre y duración en minutos. Deja la fila vacía para no usarla.</span>
        {types.map((t, i) => (
          <div key={i} className="adm-day">
            <input type="hidden" name={`type.${i}.id`} defaultValue={t.id} />
            <input name={`type.${i}.name`} defaultValue={t.name} placeholder="Nombre" aria-label={`Tipo ${i + 1}, nombre`} />
            <input name={`type.${i}.minutes`} type="number" min={5} max={480} defaultValue={t.minutes || ""} placeholder="Minutos" aria-label={`Tipo ${i + 1}, minutos`} />
          </div>
        ))}
      </fieldset>
      <div className="adm-f">
        <label htmlFor={`ag-c-${a.id}`}>Días cerrados</label>
        <textarea id={`ag-c-${a.id}`} name="closures" rows={3} defaultValue={a.closures.map((c) => `${c.date} ${c.note}`.trim()).join("\n")} placeholder="2026-12-25 Navidad" />
        <span className="adm-help">Una fecha por línea (AAAA-MM-DD), con una nota si quieres.</span>
      </div>
      <div className="adm-agrid">
        <div className="adm-f"><label htmlFor={`ag-s-${a.id}`}>Cada cuántos minutos empieza un turno</label><input id={`ag-s-${a.id}`} name="slotStep" type="number" defaultValue={a.slotStep} /></div>
        <div className="adm-f"><label htmlFor={`ag-b-${a.id}`}>Minutos libres entre citas</label><input id={`ag-b-${a.id}`} name="bufferMin" type="number" defaultValue={a.bufferMin} /></div>
        <div className="adm-f"><label htmlFor={`ag-h-${a.id}`}>Horas de aviso mínimo</label><input id={`ag-h-${a.id}`} name="noticeHours" type="number" defaultValue={a.noticeHours} /></div>
        <div className="adm-f"><label htmlFor={`ag-a-${a.id}`}>Días hacia adelante que se pueden reservar</label><input id={`ag-a-${a.id}`} name="daysAhead" type="number" defaultValue={a.daysAhead} /></div>
      </div>
      <label className="adm-chk"><input type="checkbox" name="autoConfirm" defaultChecked={a.autoConfirm} /> Confirmar las citas al reservar</label>
      <span className="adm-help">Si lo apagas, cada cita queda por confirmar (pestaña Citas Qoti) y quien reservó recibe el enlace cuando la confirmas.</span>
      <button className="btn btn-cta" type="submit" disabled={busy} style={{ justifySelf: "start" }}>{busy ? "Guardando…" : "Guardar la agenda"}</button>
    </form>
  );
}
