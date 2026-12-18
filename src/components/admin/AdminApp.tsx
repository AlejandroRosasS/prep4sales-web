"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { defaults, mergeContent, SITE_KEY, type Content } from "@/content/defaults";
import { browserClient } from "@/lib/supabase-browser";
import { refreshSite } from "@/app/admin/actions";
import { HomeView } from "@/components/HomeView";
import { LaunchPicker } from "@/components/admin/LaunchPicker";
import type { ShopinService } from "@/lib/shopin-services";
import { FieldEditor } from "@/components/admin/FieldEditor";
import { Leads, useNewLeadsCount } from "@/components/admin/Leads";
import { LivePreview } from "@/components/admin/LivePreview";
import { QotiAgenda, QotiCitas, QotiLeads } from "@/components/admin/Qoti";
import { Toaster, toast } from "@/components/admin/Toast";
import { ImagesPanel } from "@/components/admin/Images";
import { PiecesPanel } from "@/components/admin/Pieces";
import { GooglePanel } from "@/components/admin/GooglePanel";
import { BingPanel } from "@/components/admin/BingPanel";
import { SeoProduct } from "@/components/admin/SeoProduct";
import { NavIcon, type IconName } from "@/components/admin/NavIcon";

type Phase = "loading" | "login" | "mfa" | "denied" | "ready";
type Tab = "leads" | "qcitas" | "qagenda" | "textos" | "lqoti" | "lshopin" | "empresa" | "productos" | "seo" | "imagenes" | "ilustraciones" | "previa" | "historial" | "gqoti" | "gshopin";
type Version = { id: string; published_at: string; body: unknown };

/** Menú lateral por grupos, como el panel de Shopin. */
const NAV: { title: string; items: [Tab, string, IconName][] }[] = [
  { title: "", items: [["leads", "Leads", "inbox"], ["qcitas", "Citas Qoti", "calendar"], ["qagenda", "Agenda Qoti", "clock"]] },
  { title: "Contenido", items: [["textos", "Textos", "type"], ["lqoti", "Landing Qoti", "page"], ["lshopin", "Landing Shopin", "bag"], ["imagenes", "Imágenes", "image"], ["ilustraciones", "Ilustraciones", "shapes"], ["empresa", "Empresa y legales", "scale"]] },
  { title: "Google por producto", items: [["gqoti", "Qoti en Google", "chart"], ["gshopin", "Shopin en Google", "chart"]] },
  { title: "Sitio", items: [["productos", "Productos y menú", "menu"], ["seo", "SEO y Google", "globe"], ["previa", "Vista previa", "eye"], ["historial", "Historial", "history"]] },
];
const TEXT_GROUPS: (keyof Content)[] = ["hero", "qotiBlock", "shopinBlock", "selector", "why", "finalCta", "contact", "footer", "site"];

export function AdminApp() {
  const sb = browserClient();
  const [phase, setPhase] = useState<Phase>("loading");
  const [err, setErr] = useState("");

  const check = useCallback(async () => {
    const { data: s } = await sb.auth.getSession();
    if (!s.session) return setPhase("login");
    const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.currentLevel !== "aal2") return setPhase(aal?.nextLevel === "aal2" ? "mfa" : "denied");
    const { data: ok } = await sb.rpc("is_web_editor");
    setPhase(ok === true ? "ready" : "denied");
  }, [sb]);

  useEffect(() => {
    check();
  }, [check]);

  if (phase === "loading") return <div className="adm-auth"><p className="muted">Cargando…</p></div>;
  if (phase === "login") return <Login onDone={check} err={err} setErr={setErr} />;
  if (phase === "mfa") return <Mfa onDone={check} />;
  if (phase === "denied")
    return (
      <div className="adm-auth">
        <div className="adm-card">
          <h1 style={{ fontSize: 22 }}>Sin acceso</h1>
          <p className="muted">Esta cuenta no es administradora de Prep4Sales o no tiene la verificación en dos pasos activa.</p>
          <button className="btn btn-navy" onClick={async () => { await sb.auth.signOut(); setPhase("login"); }}>Salir</button>
        </div>
      </div>
    );
  return <Editor onSignOut={async () => { await sb.auth.signOut(); setPhase("login"); }} />;
}

function Login({ onDone, err, setErr }: { onDone: () => void; err: string; setErr: (s: string) => void }) {
  const sb = browserClient();
  const [busy, setBusy] = useState(false);
  return (
    <div className="adm-auth">
      <form
        className="adm-card"
        onSubmit={async (e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          setBusy(true);
          setErr("");
          const { error } = await sb.auth.signInWithPassword({ email: String(fd.get("email")), password: String(fd.get("password")) });
          setBusy(false);
          if (error) return setErr("Correo o contraseña incorrectos.");
          onDone();
        }}
      >
        <img src="/brand/prep4sales-on-light.png" alt="Prep4Sales" />
        <h1 style={{ fontSize: 22 }}>Panel de contenido</h1>
        <p className="adm-help">Entra con tu cuenta de administrador de Prep4Sales (la misma del panel de Shopin).</p>
        <div className="adm-f"><label htmlFor="a-mail">Correo</label><input id="a-mail" name="email" type="email" autoComplete="username" required /></div>
        <div className="adm-f"><label htmlFor="a-pass">Contraseña</label><input id="a-pass" name="password" type="password" autoComplete="current-password" required /></div>
        {err ? <p className="adm-msg err" role="alert">{err}</p> : null}
        <button className="btn btn-cta" type="submit" disabled={busy}>{busy ? "Entrando…" : "Entrar"}</button>
      </form>
    </div>
  );
}

function Mfa({ onDone }: { onDone: () => void }) {
  const sb = browserClient();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="adm-auth">
      <form
        className="adm-card"
        onSubmit={async (e) => {
          e.preventDefault();
          const code = String(new FormData(e.currentTarget).get("code")).replace(/\D/g, "");
          setBusy(true);
          setErr("");
          const { data: f } = await sb.auth.mfa.listFactors();
          const factor = f?.totp?.find((x: { status: string }) => x.status === "verified");
          if (!factor) {
            setBusy(false);
            return setErr("Tu cuenta no tiene la verificación en dos pasos configurada.");
          }
          const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
          setBusy(false);
          if (error) return setErr("Código incorrecto o vencido. Prueba con el siguiente.");
          onDone();
        }}
      >
        <img src="/brand/prep4sales-on-light.png" alt="Prep4Sales" />
        <h1 style={{ fontSize: 22 }}>Verificación en dos pasos</h1>
        <p className="adm-help">Escribe el código de 6 dígitos de tu app autenticadora.</p>
        <div className="adm-f"><label htmlFor="a-code">Código</label><input id="a-code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required autoFocus /></div>
        {err ? <p className="adm-msg err" role="alert">{err}</p> : null}
        <button className="btn btn-cta" type="submit" disabled={busy}>{busy ? "Verificando…" : "Verificar"}</button>
      </form>
    </div>
  );
}

function Editor({ onSignOut }: { onSignOut: () => void }) {
  const sb = browserClient();
  const [tab, setTab] = useState<Tab>("leads");
  const newLeads = useNewLeadsCount();
  const [collapsed, setCollapsed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  useEffect(() => { setCollapsed(localStorage.getItem("adm-nav-collapsed") === "1"); }, []);
  const toggleCollapsed = () => setCollapsed((c) => { localStorage.setItem("adm-nav-collapsed", c ? "0" : "1"); return !c; });
  const go = (k: Tab) => { setTab(k); setNavOpen(false); window.scrollTo(0, 0); };
  const [focusPath, setFocusPath] = useState<string | null>(null);
  const [doc, setDoc] = useState<Content>(defaults);
  const [published, setPublished] = useState<Content>(defaults);
  const [hasDraft, setHasDraft] = useState(false);
  const [dirty, setDirty] = useState(false);
  const setMsg = (m: { ok: boolean; text: string } | null) => { if (m) toast(m.text, m.ok); };
  const [busy, setBusy] = useState(false);
  const [versions, setVersions] = useState<Version[]>([]);
  // Servicios activos del panel de Shopin (la misma fuente que la web pública).
  const [services, setServices] = useState<ShopinService[]>([]);

  const load = useCallback(async () => {
    const { data } = await sb.from("web_docs").select("stage, body").eq("site", SITE_KEY);
    const rows = (data ?? []) as { stage: string; body: unknown }[];
    const pub = mergeContent(defaults, rows.find((r) => r.stage === "published")?.body);
    const draft = rows.find((r) => r.stage === "draft");
    setPublished(pub);
    setDoc(draft ? mergeContent(defaults, draft.body) : pub);
    setHasDraft(!!draft);
    setDirty(false);
    const { data: v } = await sb.from("web_doc_versions").select("id, published_at, body").eq("site", SITE_KEY).order("published_at", { ascending: false }).limit(20);
    setVersions((v ?? []) as Version[]);
    const { data: sv } = await sb.rpc("web_shopin_services");
    setServices((sv ?? []) as ShopinService[]);
  }, [sb]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (next: Content) => { setDoc(next); setDirty(true); };
  const differs = useMemo(() => JSON.stringify(doc) !== JSON.stringify(published), [doc, published]);

  async function uid() {
    const { data } = await sb.auth.getUser();
    return data.user?.id ?? null;
  }

  async function saveDraft() {
    setBusy(true);
    const { error } = await sb.from("web_docs").upsert({ site: SITE_KEY, stage: "draft", body: doc, updated_at: new Date().toISOString(), updated_by: await uid() });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: `No se pudo guardar: ${error.message}` });
    setHasDraft(true);
    setDirty(false);
    setMsg({ ok: true, text: "Borrador guardado. Aún no se ve en la web." });
  }

  async function publish() {
    setBusy(true);
    const by = await uid();
    const now = new Date().toISOString();
    const { error } = await sb.from("web_docs").upsert({ site: SITE_KEY, stage: "published", body: doc, updated_at: now, updated_by: by });
    if (error) {
      setBusy(false);
      return setMsg({ ok: false, text: `No se pudo publicar: ${error.message}` });
    }
    await sb.from("web_doc_versions").insert({ site: SITE_KEY, body: doc, published_by: by });
    await sb.from("web_docs").delete().eq("site", SITE_KEY).eq("stage", "draft");
    const r = await refreshSite();
    setBusy(false);
    await load();
    setMsg(r.ok
      ? { ok: true, text: "Publicado. Ya se ve en www.prep4sales.com." }
      : { ok: false, text: "Se guardó, pero no se pudo refrescar la web; puede tardar hasta una hora en verse." });
  }

  async function discard() {
    if (!confirm("¿Descartar los cambios no publicados?")) return;
    setBusy(true);
    await sb.from("web_docs").delete().eq("site", SITE_KEY).eq("stage", "draft");
    setBusy(false);
    await load();
    setMsg({ ok: true, text: "Cambios descartados. Volviste a lo publicado." });
  }

  async function upload(file: File): Promise<string | null> {
    const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${SITE_KEY}/${crypto.randomUUID()}.${ext}`;
    const { error } = await sb.storage.from("web-media").upload(path, file, { cacheControl: "31536000", contentType: file.type, upsert: false });
    if (error) { setMsg({ ok: false, text: `No se pudo subir la imagen: ${error.message}` }); return null; }
    return sb.storage.from("web-media").getPublicUrl(path).data.publicUrl;
  }

  const status = dirty ? "Cambios sin guardar" : hasDraft ? "Borrador guardado sin publicar" : differs ? "" : "Todo publicado";

  return (
    <>
      <div className="adm-head">
      <div className="adm-top">
        <button className="adm-burger" aria-label={navOpen ? "Cerrar menú" : "Abrir menú"} aria-expanded={navOpen} onClick={() => setNavOpen((o) => !o)}><NavIcon name="menu" /></button>
        <img src={doc.images.logoOnDark} alt="Prep4Sales" />
        <span className="st">Contenido de www.prep4sales.com · {status}</span>
        <span className="adm-spacer" />
        <a className="btn btn-ghost" href="/" target="_blank" rel="noreferrer">Ver la web</a>
        {hasDraft || dirty ? <button className="btn btn-ghost" onClick={discard} disabled={busy}>Descartar</button> : null}
        <button className="btn btn-ghost" onClick={saveDraft} disabled={busy || !dirty}>Guardar borrador</button>
        <button className="btn btn-cta" onClick={publish} disabled={busy || (!differs && !hasDraft)}>Publicar</button>
        <button className="btn btn-ghost" onClick={onSignOut}>Salir</button>
      </div>
      <Toaster />
      </div>
      <div className={`adm-shell${collapsed ? " collapsed" : ""}${navOpen ? " open" : ""}`}>
      <aside className="adm-side" aria-label="Secciones del panel">
        <nav>
          {NAV.map((g, gi) => (
            <div className="adm-side-g" key={gi}>
              {g.title ? <span className="adm-side-t">{g.title}</span> : null}
              {g.items.map(([k, l, ic]) => (
                <button key={k} aria-current={tab === k ? "page" : undefined} title={collapsed ? l : undefined} onClick={() => go(k)}>
                  <NavIcon name={ic} />
                  <span className="lb">{l}</span>
                  {k === "leads" && newLeads ? <span className="ct" aria-label={`${newLeads} nuevos`}>{newLeads}</span> : null}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <button className="adm-side-col" onClick={toggleCollapsed} aria-label={collapsed ? "Expandir menú" : "Contraer menú"} title={collapsed ? "Expandir menú" : "Contraer menú"}>
          <NavIcon name={collapsed ? "expand" : "collapse"} /><span className="lb">Contraer menú</span>
        </button>
      </aside>
      {navOpen ? <div className="adm-side-scrim" onClick={() => setNavOpen(false)} aria-hidden="true" /> : null}
      <div className="adm-main">
      <div className={tab === "previa" ? "" : tab === "textos" || tab === "lqoti" || tab === "lshopin" ? "adm-body wide" : "adm-body"}>

        {tab === "leads" ? <><Leads /><QotiLeads /></> : null}
        {tab === "qcitas" ? <QotiCitas /> : null}
        {tab === "qagenda" ? <QotiAgenda /> : null}

        {tab === "textos" ? (
          <div className="adm-split">
            <div className="adm-split-ed">
              {TEXT_GROUPS.map((g) => (
                <div key={g} onFocusCapture={(e) => { const p = (e.target as HTMLElement).closest<HTMLElement>("[data-path]")?.dataset.path; if (p) setFocusPath(p); }}>
                  <FieldEditor path={g} value={doc[g]} onChange={(v) => update({ ...doc, [g]: v })} upload={upload} />
                </div>
              ))}
            </div>
            <LivePreview c={doc} page="home" focus={focusPath ? { path: focusPath, value: getPath(doc, focusPath) } : null} />
          </div>
        ) : null}

        {tab === "lqoti" || tab === "lshopin" ? (() => {
          const g = tab === "lqoti" ? "qotiPage" : "shopinPage";
          return (
            <div className="adm-split">
              <div className="adm-split-ed" onFocusCapture={(e) => { const p = (e.target as HTMLElement).closest<HTMLElement>("[data-path]")?.dataset.path; if (p) setFocusPath(p); }}>
                <div className="adm-sec">
                  <p className="adm-help">{g === "qotiPage"
                    ? "Textos de www.prep4sales.com/qoti. «Destino de los botones de demo» decide a dónde llevan los botones: hoy al formulario de contacto; cuando la agenda de Qoti esté publicada, pon https://qoti.prep4sales.com/demo?utm_source=prep4sales."
                    : "Textos de www.prep4sales.com/shopin y de su formulario «Quiero mi tienda» (/shopin/solicitar). Las solicitudes llegan a Leads con interés Shopin."}</p>
                </div>
                {g === "shopinPage" ? <LaunchPicker services={services} picks={doc.shopinLaunch.picks} onChange={(picks) => update({ ...doc, shopinLaunch: { ...doc.shopinLaunch, picks } })} /> : null}
                <FieldEditor path={g} value={doc[g]} onChange={(v) => update({ ...doc, [g]: v })} upload={upload} />
              </div>
              <LivePreview c={doc} page={g === "qotiPage" ? "qoti" : "shopin"} services={services} focus={focusPath?.startsWith(g) ? { path: focusPath, value: getPath(doc, focusPath) } : null} />
            </div>
          );
        })() : null}

        {tab === "empresa" ? (
          <>
            <div className="adm-sec">
              <p className="adm-help">Datos de la empresa: salen en el pie, en Contacto, en las páginas legales y en el Libro de reclamaciones. Si dejas vacío el teléfono, la dirección o el horario, esa línea no se muestra. El correo de contacto está en Textos › Datos generales. Culqi e INDECOPI piden que la razón social, el RUC y la dirección estén visibles.</p>
            </div>
            <FieldEditor path="company" value={doc.company} onChange={(v) => update({ ...doc, company: v })} upload={upload} />
            <div className="adm-sec">
              <p className="adm-help">Páginas legales (Términos, Cancelación y reembolsos, Privacidad). En los textos puedes usar {"{legalName}"}, {"{ruc}"}, {"{address}"}, {"{email}"}, {"{phone}"}, {"{hours}"} y {"{shopinPlans}"}, que se completan solos; **negrita**, [texto](/ruta) para enlaces y una línea en blanco para empezar otro párrafo.</p>
            </div>
            <FieldEditor path="legal" value={doc.legal} onChange={(v) => update({ ...doc, legal: v })} upload={upload} />
          </>
        ) : null}

        {tab === "productos" ? (
          <>
            <div className="adm-sec">
              <p className="adm-help">El menú lleva a la landing de cada producto (www.prep4sales.com/qoti y /shopin). Aquí defines los botones de los bloques Qoti y Shopin de la portada y la presencia comercial de cada producto (lo que Google entiende de cómo vende); los textos de cada landing están en sus pestañas.</p>
            </div>
            <FieldEditor path="products" value={doc.products} onChange={(v) => update({ ...doc, products: v })} upload={upload} />
          </>
        ) : null}

        {tab === "seo" ? (
          <>
            <div className="adm-sec">
              <p className="adm-help">El título ideal tiene hasta 60 caracteres y la descripción hasta 160. El sitemap (www.prep4sales.com/sitemap.xml) y robots.txt se generan solos. Si apagas la indexación, Google deja de mostrar el sitio.</p>
            </div>
            <FieldEditor path="seo" value={doc.seo} onChange={(v) => update({ ...doc, seo: v })} upload={upload} />
            <GooglePanel tagId={published.seo.gtmId} dirty={JSON.stringify(doc.seo) !== JSON.stringify(published.seo)} />
            <BingPanel onCode={(code) => {
              // El servidor ya lo guardó en lo publicado y en el borrador: se refleja aquí sin marcar cambios.
              setPublished((p) => ({ ...p, seo: { ...p.seo, bingVerification: code } }));
              setDoc((d) => ({ ...d, seo: { ...d.seo, bingVerification: code } }));
            }} />
          </>
        ) : null}

        {tab === "gqoti" || tab === "gshopin" ? <SeoProduct key={tab} sb={sb} product={tab === "gqoti" ? "qoti" : "shopin"} presence={published.products[tab === "gqoti" ? "qoti" : "shopin"].presence} onEdit={go} /> : null}

        {tab === "imagenes" ? (
          <ImagesPanel images={doc.images} onChange={(v) => update({ ...doc, images: v })} upload={upload} />
        ) : null}

        {tab === "ilustraciones" ? (
          <PiecesPanel sb={sb} pieces={doc.pieces} published={published.pieces} onChange={(v) => update({ ...doc, pieces: v })} />
        ) : null}

        {tab === "previa" ? (
          <div className="adm-prev">
            <div className="adm-prev-bar">Vista previa de la portada con tus cambios (aún no publicados). Los botones no navegan aquí.</div>
            <div onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a")) e.preventDefault(); }}>
              <HomeView c={doc} />
            </div>
          </div>
        ) : null}

        {tab === "historial" ? (
          <div className="adm-sec adm-hist">
            <h2>Publicaciones anteriores</h2>
            <p className="adm-help">Carga una versión anterior en el editor; luego revísala y publícala.</p>
            {versions.length === 0 ? <p className="muted">Todavía no hay publicaciones.</p> : null}
            <ul>
              {versions.map((v) => (
                <li key={v.id}>
                  <span>{new Date(v.published_at).toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" })}</span>
                  <button className="adm-mini" onClick={() => { update(mergeContent(defaults, v.body)); go("textos"); }}>Cargar en el editor</button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      </div>
      </div>
    </>
  );
}


function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);
}
