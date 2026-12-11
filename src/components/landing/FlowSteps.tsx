"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { QotiPage } from "@/content/defaults";

type Step = QotiPage["flow"]["steps"][number];

/** La pantalla ilustrativa de un paso: solo lo que el paso trae. */
function Screen({ t, step }: { t: QotiPage; step: Step }) {
  return (
    <>
      <div className="bar-top">
        <div className="dots">
          <i />
          <i />
          <i />
        </div>
        <span className="tag-illus">{t.illustrative}</span>
      </div>
      <div className="scr-title">
        {step.screenTitle}
        {"soonTitle" in step && step.soonTitle ? <span className="tag-soon">{t.flow.soon}</span> : null}
      </div>
      {"pipe" in step && step.pipe?.length ? (
        <div className="pipe">
          {step.pipe.map(({ label, value }) => (
            <div key={label}>
              <small>{label}</small>
              <b>{value}</b>
            </div>
          ))}
        </div>
      ) : null}
      {"timeline" in step && step.timeline?.length ? (
        <div className="tl">
          {step.timeline.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      ) : null}
      {"fields" in step && step.fields
        ? step.fields.map(({ label, value }) => (
            <div className="fld" key={label}>
              <small>{label}</small>
              <b>{value}</b>
            </div>
          ))
        : null}
      {"bar" in step && step.bar ? (
        <div className="bar">
          <span style={{ width: `${step.bar}%` }} />
        </div>
      ) : null}
      {"soonField" in step && step.soonField ? (
        <div className="fld">
          <small>{step.soonField}</small>
          <span className="tag-soon">{t.flow.soon}</span>
        </div>
      ) : null}
      {"chip" in step && step.chip ? (
        <div>
          <span className={`chip ${step.chipKind}`}>
            {step.chip}
          </span>
        </div>
      ) : null}
    </>
  );
}

/**
 * 🧭 **EL FLUJO EN SEIS PASOS** — pestañas accesibles: clic o flechas.
 * La pantalla de la derecha es ilustrativa y lo dice.
 */
export function FlowSteps({ t }: { t: QotiPage }) {
  const steps = t.flow.steps;
  const [current, setCurrent] = useState(0);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const delta =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : 0;
    if (delta === 0) return;
    event.preventDefault();
    const next = (current + delta + steps.length) % steps.length;
    setCurrent(next);
    refs.current[next]?.focus();
  }

  return (
    <div className="flow">
      <div className="steps" role="tablist" aria-label={t.flow.stepsLabel} onKeyDown={onKey}>
        {steps.map((step, i) => (
          <button
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            className="step"
            role="tab"
            id={`ql-step-${i}`}
            aria-selected={i === current}
            aria-controls="ql-step-screen"
            tabIndex={i === current ? 0 : -1}
            onClick={() => setCurrent(i)}
          >
            <span className="n">{i + 1}</span>
            <span>
              <b>{step.title}</b>
              <span className="d">{step.text}</span>
            </span>
          </button>
        ))}
      </div>
      <div
        className="screen"
        id="ql-step-screen"
        role="tabpanel"
        aria-labelledby={`ql-step-${current}`}
        aria-live="polite"
      >
        {steps[current] ? <Screen t={t} step={steps[current]} /> : null}
      </div>
    </div>
  );
}
