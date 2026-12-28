// Recorre todos los enlaces internos de la app desde la portada, en varios anchos, y revisa cada pantalla:
// título, errores de consola, texto roto, desbordes, botones pequeños y enlaces que no llevan a ningún sitio.
// Uso: node tests/rastreo.mjs 1280 320   (anchos)   RUTAS=lista.json guarda las rutas encontradas.
import fs from "node:fs"; import { launch, open, goTo } from "./lib.mjs";
const widths = process.argv.slice(2).map(Number); if (!widths.length) widths.push(1280, 320);
const data = { settings: { level: "B1", goal: 20, rate: 0.9, onboarded: true } };
const b = await launch(); let bad = 0;
await Promise.all(widths.map(async (width) => {
  const { page, errors } = await open(b, { width, data }), seen = new Set(["hoy"]), queue = ["hoy"], from = {};
  const fail = (r, m) => { bad++; console.log(`FALLO ${width} #/${r}  ${m}  (desde ${from[r] || "inicio"})`); };
  await goTo(page, "hoy");
  while (queue.length) {
    const r = queue.shift(); errors.length = 0;
    await page.evaluate((x) => { location.hash = "#/" + x; }, r); await page.waitForTimeout(35);
    const s = await page.evaluate(() => {
      const t = document.querySelector("#root")?.innerText || "", w = innerWidth, wide = [];
      if (document.documentElement.scrollWidth > w + 1) for (const e of document.querySelectorAll("main *")) { const q = e.getBoundingClientRect(); if (q.right > w + 1 && q.width && !e.closest(".ex-scroll,[class*=overflow]")) { wide.push(e.tagName + "." + String(e.className.baseVal ?? e.className).slice(0, 40) + " «" + e.textContent.slice(0, 30) + "»"); break; } }
      return { h1: document.querySelector("h1")?.textContent, len: document.querySelector("main")?.innerText.length || 0, broken: (t.match(/undefined|\bNaN\b|\[object|\*\*|\{\d\}|\bnull\b/g) || []).join(), over: document.documentElement.scrollWidth > w + 1, wide,
        lost: /no existe|No encontr/i.test(document.querySelector("h1")?.textContent || ""), noName: [...document.querySelectorAll("button,a[href],input,select,textarea")].filter((e) => e.offsetParent && !(e.textContent?.trim() || e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || e.labels?.length || e.title)).length,
        dup: (() => { const ids = [...document.querySelectorAll("[id]")].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 2).join(); })(),
        links: [...document.querySelectorAll("a[href^='#/']")].map((a) => a.getAttribute("href").slice(2)) };
    });
    if (!s.h1) fail(r, "sin título"); if (s.lost) fail(r, "página perdida"); if (s.len < 40) fail(r, "casi vacía"); if (s.broken) fail(r, "texto roto: " + s.broken.slice(0, 80));
    if (s.over) fail(r, "desborde " + s.wide); if (s.noName) fail(r, s.noName + " controles sin nombre"); if (s.dup) fail(r, "id repetido " + s.dup); if (errors.length) fail(r, errors[0].slice(0, 200));
    for (const l of s.links) if (!seen.has(l)) { seen.add(l); from[l] = r; queue.push(l); }
  }
  if (seen.size < 300) fail("hoy", `solo ${seen.size} pantallas: el rastreo no ha avanzado`);
  console.log(`${width}: ${seen.size} pantallas recorridas`);
  if (process.env.RUTAS) fs.writeFileSync(process.env.RUTAS, JSON.stringify([...seen]));
}));
await b.close(); console.log(bad ? bad + " fallos" : "todo bien"); process.exit(bad ? 1 : 0);
