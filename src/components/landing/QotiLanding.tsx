import type { Content, QotiPage } from "@/content/defaults";
import { Piece } from "@/components/Piece";
import { FlowSteps } from "./FlowSteps";
import { LandingIcon, type LandingIconName } from "./LandingIcon";
import { PersonaTabs } from "./PersonaTabs";

type P = { t: QotiPage; demo: string; mark?: string; pieces?: Partial<Content["pieces"]> };


function Check({ className = "ico-check" }: { className?: string }) {
  return <LandingIcon name="check" className={className} />;
}

function DemoCta({ t, demo, origin }: P & { origin: string }) {
  return (
    <a className="btn btn-cta" href={`${demo}${demo.includes("?") ? "&" : "?"}cta=${encodeURIComponent(origin)}`} data-cta={`qoti-${origin}`}>
      {t.cta.demo}
      <LandingIcon name="arrow" />
    </a>
  );
}

function Points({ points }: { points: ReadonlyArray<{ strong: string; text: string }> }) {
  return (
    <ul>
      {points.map((p, i) => (
        <li key={i}>
          <Check />
          <span>
            <b>{p.strong}</b>
            {p.text}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Blocks({ t, values }: { t: QotiPage; values: number[] }) {
  const keys = ["won", "committed", "bet", "pipeline", "cold"] as const;
  return (
    <div className="blocks">
      {keys.map((key, i) => (
        <div key={key} className={key === "won" || key === "committed" ? "blk sum" : "blk"}>
          <small>{t.blocks[key]}</small>
          <b>{values[i]}</b>
        </div>
      ))}
    </div>
  );
}

function Hero({ t, demo, mark, pieces = {} }: P) {
  const h = t.hero;
  return (
    <section className="hero" id="producto">
      <div className="wrap hero-grid">
        <div>
          <h1>
            {h.title} <span className="sub">{h.titleSub}</span>
          </h1>
          <p className="lead">{h.lead}</p>
          <div className="ctas">
            <DemoCta t={t} demo={demo} origin="hero" />
            <a className="btn btn-ghost" href="#como-funciona">
              {t.cta.howItWorks}
            </a>
          </div>
          <div className="reassure">
            <span>
              <LandingIcon name="clock" />
              {h.reassureLength}
            </span>
            <span>
              <LandingIcon name="check" />
              {h.reassureNoCommitment}
            </span>
          </div>
        </div>

        <Piece html={pieces["qoti-hero"]} title="Ilustración: forecast del supervisor y aprobación">
        <div className="stage" role="img" aria-label={h.stageLabel}>
          <div className="app" aria-hidden="true">
            <div className="app-side">
              <img src={mark || "/brand/qoti-mark-on-dark.png"} alt="" width={26} height={24} />
              <i />
              <i className="on" />
              <i />
              <i />
            </div>
            <div className="app-main">
              <div className="fc-head">
                <div className="fc-num">
                  <small>{h.forecastCaption}</small>
                  <strong>{h.forecastAmount}</strong>
                  <em>{h.forecastGoal}</em>
                </div>
                <span className="pill">{h.team}</span>
              </div>
              <div className="goal">
                <span style={{ width: "80%" }} />
              </div>
              <Blocks t={t} values={[14, 9, 17, 32, 6]} />
              <div className="rows">
                {h.rows.map((row) => (
                  <div className="row" key={row.name + row.amount}>
                    <span>
                      {row.name}
                      {row.flag ? <span className="flag">{row.flag}</span> : null}
                    </span>
                    <span className="amt">{row.amount}</span>
                    <span className={`pr ${row.kind}`}>{row.tag}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="phone" aria-hidden="true">
            <div className="phone-in">
              <div className="ttl">
                <img src={mark || "/brand/qoti-mark-on-dark.png"} alt="" width={16} height={15} />
                {h.phoneTitle}
              </div>
              <div className="notif">
                <p>{h.phoneAsk}</p>
                <p className="amt">{h.phoneAmount}</p>
                <div className="yn">
                  <span className="y">{h.approve}</span>
                  <span className="n">{h.reject}</span>
                </div>
              </div>
            </div>
          </div>
          <span className="tag-illus illus-note">{t.illustrativeData}</span>
        </div>
        </Piece>
      </div>
    </section>
  );
}

function Pains({ t, demo }: P) {
  return (
    <section className="band" id="problemas">
      <div className="wrap">
        <div className="sec-head">
          <span className="kicker">{t.pains.kicker}</span>
          <h2>{t.pains.title}</h2>
          <p className="lead">{t.pains.lead}</p>
        </div>
        <div className="grid g3 pain">
          {t.pains.items.map((item, i) => (
            <div className="card" key={i}>
              <h3>
                <span className="x">
                  <LandingIcon name="cross" strokeWidth={2.5} />
                </span>
                {item.title}
              </h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Management({ t, pieces = {} }: P) {
  const pillars = t.management.pillars;
  const f = pillars.forecast;
  const g = pillars.goals;
  const a = pillars.approvals;
  return (
    <section className="band" id="gestion" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head">
          <span className="kicker">{t.management.kicker}</span>
          <h2>{t.management.title}</h2>
          <p className="lead">{t.management.lead}</p>
        </div>

        <div className="pillar">
          <div>
            <span className="pnum">
              <b>{f.number}</b>
              {f.label}
            </span>
            <h3>{f.title}</h3>
            <p className="muted">{f.text}</p>
            <Points points={f.points} />
          </div>
          <Piece html={pieces["qoti-forecast"]} title="Ilustración: pronóstico de la cotización">
          <div className="mock">
            <div className="mt">
              <b>{f.mockTitle}</b>
              <span className="tag-illus">{t.illustrative}</span>
            </div>
            <div className="ask">
              <span className="q">{f.question}</span>
              <div className="opts">
                {f.options.map((option, i) => (
                  <span key={i} className={i === 0 ? "on" : undefined}>
                    {option}
                  </span>
                ))}
              </div>
              <div className="fld">
                <small>{f.noteLabel}</small>
                <b>{f.note}</b>
              </div>
            </div>
            <Blocks t={t} values={[4, 3, 2, 8, 1]} />
            <div className="fld">
              <small>{f.monthLabel}</small>
              <b>{f.month}</b>
            </div>
          </div>
          </Piece>
        </div>

        <div className="pillar rev">
          <div>
            <span className="pnum">
              <b>{g.number}</b>
              {g.label}
            </span>
            <h3>{g.title}</h3>
            <p className="muted">{g.text}</p>
            <Points points={g.points} />
          </div>
          <Piece html={pieces["qoti-goals"]} title="Ilustración: objetivos del mes">
          <div className="mock">
            <div className="mt">
              <b>{g.mockTitle}</b>
              <span className="tag-illus">{t.illustrative}</span>
            </div>
            {g.sellers.map((s) => (
              <div className="seller" key={s.name + s.detail}>
                <b>{s.name}</b>
                <small>{s.detail}</small>
                <div className="goal">
                  {Number(s.pct) > 100 ? (
                    <>
                      <span style={{ width: "100%" }} />
                      <i style={{ left: `${Math.round(10000 / Number(s.pct))}%`, width: `${100 - Math.round(10000 / Number(s.pct))}%` }} />
                    </>
                  ) : (
                    <span style={{ width: `${Math.max(0, Math.min(100, Number(s.pct) || 0))}%` }} />
                  )}
                </div>
              </div>
            ))}
            <div className="fld">
              <small>{g.teamLabel}</small>
              <b>{g.team}</b>
            </div>
            <p className="muted note-sm">{g.legend}</p>
          </div>
          </Piece>
        </div>

        <div className="pillar">
          <div>
            <span className="pnum">
              <b>{a.number}</b>
              {a.label}
            </span>
            <h3>{a.title}</h3>
            <p className="muted">{a.text}</p>
            <Points points={a.points} />
          </div>
          <Piece html={pieces["qoti-approvals"]} title="Ilustración: solicitud de aprobación">
          <div className="mock">
            <div className="mt">
              <b>{a.mockTitle}</b>
              <span className="tag-illus">{t.illustrative}</span>
            </div>
            <div className="fld">
              <small>{a.askedLabel}</small>
              <b>{a.asked}</b>
            </div>
            <div className="ladder">
              {a.rungs.map((r) => (
                <div className={`rung ${r.kind}`} key={r.level + r.text}>
                  <span className="lv">{r.level}</span>
                  <span>{r.text}</span>
                  <span className={`chip ${r.kind}`}>{r.chip}</span>
                </div>
              ))}
            </div>
            <div className="trail">
              {a.trail.map((line, i) => (
                <span key={i}>{line}</span>
              ))}
            </div>
            <p className="muted note-sm">{a.footnote}</p>
          </div>
          </Piece>
        </div>
      </div>
    </section>
  );
}

function VsCrm({ t, demo }: P) {
  const v = t.vsCrm;
  return (
    <section className="band dark" id="vs-crm">
      <div className="wrap">
        <div className="sec-head">
          <span className="kicker">{v.kicker}</span>
          <h2>{v.title}</h2>
          <p className="lead">{v.lead}</p>
        </div>
        <div className="crm">
          <div className="col them">
            <h3>{v.themTitle}</h3>
            <ul>
              {v.them.map((line, i) => (
                <li key={i}>
                  <LandingIcon name="cross" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="col us">
            <h3>{v.usTitle}</h3>
            <ul>
              {v.us.map((line, i) => (
                <li key={i}>
                  <LandingIcon name="check" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="punch">
          {v.punch} <span>{v.punchSub}</span>
        </p>
        <div className="ctas">
          <DemoCta t={t} demo={demo} origin="vs-crm" />
        </div>
      </div>
    </section>
  );
}

function Value({ t, demo }: P) {
  const v = t.value;
  return (
    <section className="band soft" id="valor">
      <div className="wrap">
        <div className="sec-head">
          <span className="kicker">{v.kicker}</span>
          <h2>{v.title}</h2>
          <p className="lead">{v.lead}</p>
        </div>
        <div className="vs">
          <div className="col before">
            <h3>{v.beforeTitle}</h3>
            <ul>
              {v.before.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="arrow">
            <LandingIcon name="arrow" />
          </div>
          <div className="col after">
            <h3>{v.afterTitle}</h3>
            <ul>
              {v.after.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Cards({
  items,
  columns,
}: {
  items: ReadonlyArray<{ icon: string; title: string; text: string }>;
  columns: "g3" | "g4";
}) {
  return (
    <div className={`grid ${columns}`}>
      {items.map((item, i) => (
        <div className="card" key={i}>
          <span className="ico">
            <LandingIcon name={item.icon as LandingIconName} strokeWidth={1.8} />
          </span>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </div>
      ))}
    </div>
  );
}

/** Landing de Qoti en www.prep4sales.com/qoti. Cada sección empuja a un solo lugar: agendar la demostración. */
export function QotiLanding({ t, demo, signIn, mark, pieces }: P & { signIn: string }) {
  return (
    <div className="ql ql-page">
      <Hero t={t} demo={demo} mark={mark} pieces={pieces} />
      <Pains t={t} demo={demo} />
      <Management t={t} demo={demo} pieces={pieces} />
      <VsCrm t={t} demo={demo} />
      <Value t={t} demo={demo} />
      <section className="band dark" id="como-funciona">
        <div className="wrap">
          <div className="sec-head">
            <span className="kicker">{t.flow.kicker}</span>
            <h2>{t.flow.title}</h2>
            <p className="lead">{t.flow.lead}</p>
          </div>
          <FlowSteps t={t} />
        </div>
      </section>
      <section className="band" id="funcionalidades">
        <div className="wrap">
          <div className="sec-head">
            <span className="kicker">{t.features.kicker}</span>
            <h2>{t.features.title}</h2>
          </div>
          <Cards items={t.features.items} columns="g3" />
        </div>
      </section>
      <section className="band soft" id="casos">
        <div className="wrap">
          <div className="sec-head">
            <span className="kicker">{t.cases.kicker}</span>
            <h2>{t.cases.title}</h2>
          </div>
          <Cards items={t.cases.items} columns="g4" />
        </div>
      </section>
      <section className="band" id="beneficios">
        <div className="wrap">
          <div className="sec-head">
            <span className="kicker">{t.personas.kicker}</span>
            <h2>{t.personas.title}</h2>
          </div>
          <PersonaTabs p={t.personas} />
        </div>
      </section>
      <section className="band soft" style={{ paddingBlock: "clamp(40px,6vw,72px)" }}>
        <div className="wrap cta-band">
          <div>
            <h2>{t.midCta.title}</h2>
            <p>{t.midCta.text}</p>
          </div>
          <div className="ctas">
            <DemoCta t={t} demo={demo} origin="mid" />
          </div>
        </div>
      </section>
      <section className="band" id="faq">
        <div className="wrap">
          <div className="sec-head center">
            <span className="kicker">{t.faq.kicker}</span>
            <h2>{t.faq.title}</h2>
          </div>
          <div className="faq">
            {t.faq.items.map((item, i) => (
              <details key={i}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="band dark" style={{ textAlign: "center" }}>
        <div className="wrap" style={{ display: "grid", gap: 18, justifyItems: "center", maxWidth: 820 }}>
          <h2>{t.finalCta.title}</h2>
          <p className="lead" style={{ margin: "0 auto" }}>
            {t.finalCta.text}
          </p>
          <div className="ctas" style={{ justifyContent: "center" }}>
            <DemoCta t={t} demo={demo} origin="final" />
          </div>
          <a className="ql-signin" href={signIn}>{t.cta.signIn}</a>
        </div>
      </section>
    </div>
  );
}
