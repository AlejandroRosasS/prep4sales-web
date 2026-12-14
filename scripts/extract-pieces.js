const { chromium } = require('playwright');
const fs = require('fs');
const PIECES = [
  ['home-qoti', '/', '#qoti .pb-pic', 0, 'Portada · ventana de Qoti'],
  ['home-shopin', '/', '#shopin .pb-pic', 0, 'Portada · ventana de Shopin'],
  ['qoti-hero', '/qoti', '.ql .hero .stage', 0, 'Landing Qoti · forecast y aprobación en el celular'],
  ['qoti-forecast', '/qoti', '.ql #gestion .mock', 0, 'Landing Qoti · pronóstico de la cotización'],
  ['qoti-goals', '/qoti', '.ql #gestion .mock', 1, 'Landing Qoti · objetivos del mes'],
  ['qoti-approvals', '/qoti', '.ql #gestion .mock', 2, 'Landing Qoti · solicitud de aprobación'],
  ['shopin-hero', '/shopin', '.sl .hero .stage', 0, 'Landing Shopin · tienda y celular'],
];
const ORIGIN = 'https://www.prep4sales.com';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  for (const [key, path, sel, idx, title] of PIECES) {
    await p.goto((process.env.BASE || 'http://localhost:3000') + '' + path, { waitUntil: 'load' });
    const out = await p.evaluate(({ sel, idx, ORIGIN }) => {
      const el = document.querySelectorAll(sel)[idx];
      const chain = [];
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) chain.unshift(a);
      const scope = [...chain, el, ...el.querySelectorAll('*')];
      const rules = [];
      const keyframes = new Map();
      const matchesAny = (selText) => {
        return selText.split(',').some((s) => {
          const t = s.trim().replace(/::?(before|after|placeholder|-webkit-details-marker)\b.*$/, '').replace(/:(hover|focus|focus-visible|active)\b/g, '');
          if (!t) return false;
          try { return scope.some((n) => n.matches(t)); } catch { return false; }
        });
      };
      const walk = (list, wrap) => {
        for (const r of list) {
          if (r instanceof CSSStyleRule) {
            if (r.selectorText.includes(':root') || matchesAny(r.selectorText)) rules.push(wrap ? wrap(r.cssText) : r.cssText);
          } else if (r instanceof CSSMediaRule) {
            const inner = [];
            walk(r.cssRules, null === wrap ? null : undefined);
            for (const rr of r.cssRules) if (rr instanceof CSSStyleRule && matchesAny(rr.selectorText)) inner.push(rr.cssText);
            if (inner.length) rules.push(`@media ${r.conditionText}{\n${inner.join('\n')}\n}`);
            rules.splice(rules.length - (inner.length ? 1 : 0), 0); // no-op
          } else if (r instanceof CSSKeyframesRule) {
            keyframes.set(r.name, r.cssText);
          } else if (r instanceof CSSFontFaceRule) {
            rules.push(r.cssText);
          }
        }
      };
      // walk sin duplicar reglas de @media (el bucle interno de walk agrega las de nivel superior solamente)
      const top = [];
      for (const sh of document.styleSheets) {
        let list; try { list = sh.cssRules; } catch { continue; }
        for (const r of list) {
          if (r instanceof CSSStyleRule) { if (r.selectorText.includes(':root') || matchesAny(r.selectorText)) top.push(r.cssText); }
          else if (r instanceof CSSMediaRule) {
            const inner = [...r.cssRules].filter((rr) => rr instanceof CSSStyleRule && matchesAny(rr.selectorText)).map((rr) => rr.cssText);
            if (inner.length) top.push(`@media ${r.conditionText}{\n${inner.join('\n')}\n}`);
          } else if (r instanceof CSSKeyframesRule) keyframes.set(r.name, r.cssText);

        }
      }
      const used = [...keyframes.entries()].filter(([n]) => top.some((t) => t.includes(n))).map(([, t]) => t);
      // Ancestros: solo sus clases e id, neutralizados para que no impongan su layout.
      const open = chain.map((a) => `<${a.tagName.toLowerCase()}${a.id ? ` id="${a.id}"` : ''}${a.className ? ` class="${a.className}"` : ''} data-wrap>`).join('');
      const close = chain.slice().reverse().map((a) => `</${a.tagName.toLowerCase()}>`).join('');
      const fix = (s) => s.replace(/(src|href)="\//g, `$1="${ORIGIN}/`).replace(/url\(\s*(["']?)\//g, `url($1${ORIGIN}/`);
      const htmlClasses = document.documentElement.className;
      return { body: fix(open + el.outerHTML + close), css: fix([...top, ...used].join('\n')), htmlClasses, w: el.getBoundingClientRect().width };
    }, { sel, idx, ORIGIN });
    const doc = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<!-- Ilustración de www.prep4sales.com: «${title}» (pieza "${key}").
     Edita libremente este HTML y su CSS y súbelo en /admin › Ilustraciones.
     Se muestra aislado (sin JavaScript): usa solo HTML y CSS. Ancho de referencia: ${Math.round(out.w)} px. -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet">
<style>
:root{--font-manrope:"Manrope";--font-nunito:"Nunito"}
html,body{margin:0;padding:0;background:transparent}
body{font-family:Manrope,system-ui,sans-serif;color:#002A5C;-webkit-font-smoothing:antialiased}
[data-wrap]{display:block!important;padding:0!important;margin:0!important;min-height:0!important;max-width:none!important;width:auto!important;background:none!important;border:0!important;box-shadow:none!important;grid-template-columns:none!important;overflow:visible!important}
.pieza{padding:12px 16px 40px;box-sizing:border-box}
</style>
<style>
${out.css}
</style>
</head>
<body>
<div class="pieza">
${out.body}
</div>
</body>
</html>
`;
    fs.writeFileSync(`public/pieces/${key}.html`, doc);
    console.log(key, Math.round(doc.length / 1024) + 'KB', Math.round(out.w));
  }
  await b.close();
})();
