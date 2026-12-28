// Busca cosas que se tapan, se tocan o se cortan. Las rutas salen de tests/rastreo.mjs (RUTAS=work/rutas.json).
// Uso: node tests/solapamiento.mjs <ancho> [parte/total]
import fs from "node:fs"; import { launch, open, goTo } from "./lib.mjs";
/** Mide la tinta de cada texto y la caja de cada control; devuelve los pares que se tapan. */
function medir() {
  const out = [], cv = document.createElement("canvas").getContext("2d"), dlg = document.querySelector("dialog[open]");
  const root = dlg || document.querySelector("#root"), fixed = (e) => { for (; e && e !== root; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === "fixed" || (p === "sticky" && !e.matches("nav.nav"))) return true; } return false; };
  const items = [], name = (e) => (e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""));
  const skip = (e) => e.closest(".vh,.mark,[hidden],.skip,option,script,style,noscript") || getComputedStyle(e).visibility === "hidden" || (e.closest("details:not([open])") && !e.closest("summary"));
  const clip = (e, r) => { let { left: l, right: rt, top: t, bottom: b } = r; for (let p = e.parentElement; p && p !== root; p = p.parentElement) { const c = getComputedStyle(p); if (c.overflowX !== "visible") { const q = p.getBoundingClientRect(); l = Math.max(l, q.left); rt = Math.min(rt, q.right); t = Math.max(t, q.top); b = Math.min(b, q.bottom); } } return { l, r: rt, t, b }; };
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const e = n.parentElement; if (!n.data.trim() || skip(e) || e.closest("svg")) continue;
    const c = getComputedStyle(e); cv.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const m = cv.measureText(n.data.trim());
    const g = document.createRange(); g.selectNodeContents(n);
    for (const r of g.getClientRects()) { if (r.width < 2) continue; const h = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent, base = r.top + (r.height - h) / 2 + m.fontBoundingBoxAscent; items.push({ e, k: "texto", s: n.data.trim().slice(0, 28), ...clip(e, { left: r.left, right: r.right, top: base - m.actualBoundingBoxAscent, bottom: base + m.actualBoundingBoxDescent }) }); }
  }
  for (const e of root.querySelectorAll("button,input,select,textarea,a.btn,a.row,.panel,.note,.opt,.tag,.meter,.dot,svg:not(button svg, .field + svg, :has(+ .field)),table,.bubble,summary")) { if (skip(e)) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; items.push({ e, k: "caja", s: name(e) + " " + (e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 22), ...clip(e, r) }); }
  const vis = items.filter((x) => x.r - x.l > 1 && x.b - x.t > 1 && !fixed(x.e)).sort((a, b) => a.t - b.t);
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
    const a = vis[i], b = vis[j]; if (b.t > a.b + 6) { if (b.t > a.b + 400) break; continue; } if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const x = Math.min(a.r, b.r) - Math.max(a.l, b.l), y = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    if (x > 1.5 && y > 1.5) out.push(`TAPA ${Math.round(x)}x${Math.round(y)} [${a.s}] / [${b.s}]`);
    else if (x > 1.5 && y > -4 && (a.k === "caja" || b.k === "caja") && !a.e.closest(".rows,.keys,table,.ex-table,.conj,ul.week") && !(a.e.matches(".tag,.meter") || b.e.matches(".tag,.meter"))) { const bg = (z) => z.k === "texto" || z.e.matches(".panel,.note,.opt,.btn,.listen-big,.field,input:not([type=radio]):not([type=checkbox]),select,textarea,.bubble"); if (bg(a) && bg(b)) out.push(`TOCA ${Math.round(-y)}px [${a.s}] / [${b.s}]`); }
  }
  // Texto que se sale de su caja.
  for (const a of items) if (a.k === "texto") { const p = a.e.closest("button:not(.link),.btn,.opt,.panel,.note,.tag,.bubble,.dot"); if (p) { const r = p.getBoundingClientRect(); if (a.r > r.right + 1.5 || a.l < r.left - 1.5 || a.b > r.bottom + 1.5 || a.t < r.top - 1.5) out.push(`SALE [${a.s}] de ${name(p)}`); } }
  // Texto cortado.
  for (const e of root.querySelectorAll("*")) { if (skip(e) || e.closest("svg")) continue; const c = getComputedStyle(e); if (c.overflowX === "hidden" && e.scrollWidth > e.clientWidth + 2 && e.innerText?.trim() && !e.querySelector(".mark")) out.push(`CORTA ${name(e)}`); }
  return [...new Set(out)];
}
/** Lo que queda fijo (menú, veredicto, barra) no puede tapar el final de la página. */
async function fim(page) {
  return page.evaluate(async () => { scrollTo(0, 1e6); await new Promise((r) => setTimeout(r, 30)); const bars = [...document.querySelectorAll(".nav,.verdict,.gloss")].filter((e) => !e.hidden && e.getBoundingClientRect().height && getComputedStyle(e).position !== "static" && e.getBoundingClientRect().width > innerWidth * .6); const o = [];
    for (const e of document.querySelectorAll("#root button,#root a,#root input,#root p")) { if (bars.some((b) => b.contains(e)) || e.closest("[hidden],.vh,.skip") || (e.closest("details:not([open])") && !e.closest("summary"))) continue; const r = e.getBoundingClientRect(); if (!r.height || r.bottom < 0) continue; for (const b of bars) { const q = b.getBoundingClientRect(); if (r.bottom > q.top + 2 && r.top < q.bottom) o.push(`FINAL tapado por ${b.className}: ${(e.textContent || "").slice(0, 30)}`); } } scrollTo(0, 0); return [...new Set(o)].slice(0, 3); });
}
const w = Number(process.argv[2]) || 375, [k, de] = (process.argv[3] || "1/1").split("/").map(Number), all = JSON.parse(fs.readFileSync(process.env.RUTAS || "work/rutas.json", "utf8"));
// De las fichas que comparten plantilla (palabras, verbos) basta una de cada ocho; el resto se mira entero.
const routes = all.filter((r, i) => !/^biblioteca\/verbos\/|^practicar\/sesion/.test(r) || i % 8 === 0).filter((_, i) => i % de === k - 1);
const b = await launch(), found = new Map(); let n = 0;
const add = (r, l) => l.forEach((x) => { const key = x.replace(/\d+x\d+/, "").replace(/\d+px/, ""); if (!found.has(key)) found.set(key, { x, at: [] }); found.get(key).at.push(r); });
const { page } = await open(b, { width: w, height: w < 700 ? 740 : 860, data: { settings: { level: "B1", goal: 20, rate: 0.9, onboarded: true } } }); await goTo(page, "hoy"); await page.addStyleTag({ content: ".long{content-visibility:visible!important}" }); await page.evaluate(() => document.fonts.ready);
for (const r of routes) { await page.evaluate((x) => { location.hash = "#/" + x; }, r); await page.waitForTimeout(40); n++; add(r, await page.evaluate(medir)); add(r, await fim(page)); }
await b.close(); console.log(`${w} ${k}/${de}: ${n} pantallas, ${found.size} hallazgos`); for (const { x, at } of [...found.values()].slice(0, 60)) console.log(`${x}  <- ${at[0]}${at.length > 1 ? ` +${at.length - 1}` : ""}`); process.exit(found.size ? 1 : 0);
