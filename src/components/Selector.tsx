"use client";
import { useState } from "react";
import Link from "next/link";
import { products, selector } from "@/content/site";
import { track } from "@/lib/track";

type Answers = Record<string, string>;

/** Embudo complejo → Qoti. Venta directa de productos físicos → Shopin. Resto → contacto. */
function pick(a: Answers): "qoti" | "shopin" | "contact" {
  if (a.how === "cpx") return "qoti";
  if (a.what === "fis") return "shopin";
  return "contact";
}

export function Selector() {
  const [ans, setAns] = useState<Answers>({ what: "fis", who: "b2b", how: "cpx" });
  const res = pick(ans);
  const r = selector.results[res];
  const choose = (k: string, v: string) => {
    const next = { ...ans, [k]: v };
    setAns(next);
    track("p4s_selector", { ...next, result: pick(next) });
  };
  return (
    <section className="band soft" id="para-ti">
      <div className="wrap">
        <div className="sec-head">
          <span className="kicker">{selector.kicker}</span>
          <h2>{selector.title}</h2>
        </div>
        <div className="pick">
          <div className="qz">
            {selector.questions.map((q) => (
              <div className="qg" key={q.key}>
                <span className="lbl" id={`q-${q.key}`}>{q.label}</span>
                <div className="qo" role="radiogroup" aria-labelledby={`q-${q.key}`}>
                  {q.options.map((o) => (
                    <button key={o.value} type="button" role="radio" aria-checked={ans[q.key] === o.value} onClick={() => choose(q.key, o.value)}>
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="result" aria-live="polite">
            <div className="logos-r">
              {res !== "shopin" ? <img className="lg-q" src="/brand/qoti-wordmark-on-dark.png" alt="Qoti" /> : null}
              {res !== "qoti" ? <img className="lg-s" src="/brand/shopin-logo-on-light.png" alt="Shopin" /> : null}
            </div>
            <h3>{r.title}</h3>
            <p className="muted">{r.text}</p>
            <div className="ctas" style={{ marginTop: 4 }}>
              {res === "qoti" ? <Link className="btn btn-cta" href={products.qoti.cta.href} data-cta="selector-qoti">{products.qoti.cta.label}</Link> : null}
              {res === "shopin" ? <Link className="btn btn-black" href={products.shopin.cta.href} data-cta="selector-shopin">{products.shopin.cta.label}</Link> : null}
              {res === "contact" ? <Link className="btn btn-cta" href="/contacto?interes=otro" data-cta="selector-contacto">Conversemos</Link> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
