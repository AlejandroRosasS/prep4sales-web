"use client";

import { useState } from "react";
import type { QotiPage } from "@/content/defaults";
import { LandingIcon } from "./LandingIcon";

/** 👥 Beneficios por perfil: una pestaña por persona del proceso. */
export function PersonaTabs({ p }: { p: QotiPage["personas"] }) {
  const t = p;
  const [current, setCurrent] = useState(0);
  const persona = t.items[current] ?? t.items[0];
  if (!persona) return null;
  return (
    <>
      <div className="tabs" role="tablist" aria-label={t.tabsLabel}>
        {t.items.map((item, i) => (
          <button
            key={i}
            type="button"
            className="tab"
            role="tab"
            id={`ql-persona-${i}`}
            aria-selected={i === current}
            aria-controls="ql-persona"
            onClick={() => setCurrent(i)}
          >
            {item.tab}
          </button>
        ))}
      </div>
      <div className="persona" id="ql-persona" role="tabpanel" aria-labelledby={`ql-persona-${current}`}>
        <h3>{t.forPrefix} {persona.who}</h3>
        <ul>
          {persona.points.map((point) => (
            <li key={point + persona.who}>
              <LandingIcon name="check" className="ico-check" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
