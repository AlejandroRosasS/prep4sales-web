"use client";
import { useState } from "react";
import Link from "next/link";
import type { Content } from "@/content/defaults";
import { track } from "@/lib/track";

type Answers = { what: string; who: string; how: string };

/** Embudo complejo → Qoti. Venta directa de productos físicos → Shopin. Resto → contacto. */
function pick(a: Answers): "qoti" | "shopin" | "contact" {
  if (a.how === "cpx") return "qoti";
  if (a.what === "fis") return "shopin";
  return "contact";
}

export function Selector({ c }: { c: Content }) {
  const s = c.selector;
  const questions: { key: keyof Answers; label: string; options: [string, string][] }[] = [
    { key: "what", label: s.qWhat, options: [["fis", s.qWhatPhysical], ["sub", s.qWhatSubscription], ["pro", s.qWhatProject]] },
    { key: "who", label: s.qWho, options: [["b2b", s.qWhoB2b], ["b2c", s.qWhoB2c], ["amb", s.qWhoBoth]] },
    { key: "how", label: s.qHow, options: [["cpx", s.qHowComplex], ["sim", s.qHowDirect]] },
  ];
  const [ans, setAns] = useState<Answers>({ what: "fis", who: "b2b", how: "cpx" });
  const res = pick(ans);
  const r = {
    qoti: { title: s.resultQotiTitle, text: s.resultQotiText },
    shopin: { title: s.resultShopinTitle, text: s.resultShopinText },
    contact: { title: s.resultContactTitle, text: s.resultContactText },
  }[res];
  const choose = (k: keyof Answers, v: string) => {
    const next = { ...ans, [k]: v };
    setAns(next);
    track("p4s_selector", { ...next, result: pick(next) });
  };
  const { products, images } = c;
  return (
    <section className="band soft" id="para-ti">
      <div className="wrap">
        <div className="sec-head">
          <span className="kicker">{s.kicker}</span>
          <h2>{s.title}</h2>
        </div>
        <div className="pick">
          <div className="qz">
            {questions.map((q) => (
              <div className="qg" key={q.key}>
                <span className="lbl" id={`q-${q.key}`}>{q.label}</span>
                <div className="qo" role="radiogroup" aria-labelledby={`q-${q.key}`}>
                  {q.options.map(([v, label]) => (
                    <button key={v} type="button" role="radio" aria-checked={ans[q.key] === v} onClick={() => choose(q.key, v)}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="result" aria-live="polite">
            <div className="logos-r">
              {res !== "shopin" ? <img className="lg-q" src={images.qotiOnDark} alt="Qoti" /> : null}
              {res !== "qoti" ? <img className="lg-s" src={images.shopinOnLight} alt="Shopin" /> : null}
            </div>
            <h3>{r.title}</h3>
            <p className="muted">{r.text}</p>
            <div className="ctas" style={{ marginTop: 4 }}>
              {res === "qoti" ? <Link className="btn btn-cta" href={products.qoti.ctaHref} data-cta="selector-qoti">{products.qoti.ctaLabel}</Link> : null}
              {res === "shopin" ? <Link className="btn btn-black" href={products.shopin.ctaHref} data-cta="selector-shopin">{products.shopin.ctaLabel}</Link> : null}
              {res === "contact" ? <Link className="btn btn-cta" href="/contacto?interes=otro" data-cta="selector-contacto">{c.finalCta.cta}</Link> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
