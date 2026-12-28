// Recorre la ruta como estudiante: cada módulo, sus ejercicios, su evaluación, el progreso guardado, el bloqueo y los enlaces.
// Uso: node scripts/correr.mjs tests/ruta.mjs A1 A2 … | general.   Escribe docs/recorrido/<nivel>.json con los módulos que han pasado.
import fs from "node:fs"; import { launch, open, goTo, KEY } from "./lib.mjs";
import { MODULES as ALL, wordsOf } from "../src/ruta/recorrido.js"; import { LECTURA } from "../src/examenes/data/lectura.js"; import { ESCUCHA } from "../src/examenes/data/escucha.js";
const LV = ["A1", "A2", "B1", "B2", "C1", "C2"], args = process.argv.slice(2), b = await launch(); let bad = 0;
const ok = (c, m) => { if (!c || !m.startsWith("·")) console.log((c ? "ok    " : "FALLO ") + m); if (!c) bad++; return c; };
const fresh = { exercises: { correct: 0, total: 0 }, settings: { level: "A1", goal: 20, rate: 0.9, onboarded: true } };
const read = async (page) => { await page.waitForTimeout(420); return page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY); };
/** Responde a los bloques en pantalla. right: cuántos acertar; el resto falla. */
async function answer(page, blocks, right = blocks.length) {
  const root = page.locator(".ex-block");
  if (await root.count() !== blocks.length) throw new Error(`${await root.count()} bloques en pantalla, ${blocks.length} esperados`);
  for (let i = 0; i < blocks.length; i++) {
    const q = blocks[i], good = i < right, el = root.nth(i);
    if (q.t === "mc") await el.locator("label.opt").evaluateAll((l, w) => l.find((x) => x.querySelector("span").textContent === w).querySelector("input").click(), good ? q.o[0] : q.o[1]);
    else await el.locator("input").fill(good ? q.a[q.a.length - 1] : "zzz");
  }
  await page.getByRole("button", { name: "Corregir" }).click();
  return page.locator(".ex-end p").first().innerText();
}
const passed = {};
async function level(l) {
  const mods = ALL.filter((m) => m.level === l), { page, errors, ctx } = await open(b, { data: fresh, width: LV.indexOf(l) % 2 ? 375 : 1280 }), links = new Set();
  for (const [i, m] of mods.entries()) {
    const was = bad, R = "aprender/ruta/modulo/" + m.id; errors.length = 0;
    await goTo(page, R);
    const s = await page.evaluate(() => { const by = (t) => [...document.querySelectorAll("main h2")].find((h) => h.textContent === t)?.closest("section"), e = document.querySelector("#explicacion"), n = (t, q) => by(t)?.querySelectorAll(q).length || 0;
      return { title: document.querySelector("h1").textContent, theory: e.innerText.length, fr: e.querySelectorAll("[lang=fr]").length, play: e.querySelectorAll("button.say").length, words: n("Vocabulario", "li"), verbs: n("Verbos", "a"), err: n("Errores frecuentes", "tbody tr"), use: n("Usa lo aprendido", "a"), links: [...document.querySelectorAll("main a[href^='#']")].map((a) => a.getAttribute("href")), over: document.documentElement.scrollWidth > document.documentElement.clientWidth, txt: /undefined|NaN|\[object|\*\*/.test(document.querySelector("main").innerText), next: [...document.querySelectorAll("main a")].some((a) => /^Siguiente módulo|último módulo/.test(a.textContent)) }; });
    const ex = m.parts.flatMap((p) => p.ex || []);
    ok(s.title === m.title && s.theory > 250 && s.fr >= 4 && s.play === ex.length && s.words === wordsOf(m).length && s.words >= 6 && s.verbs === m.verbs.length && s.err === m.mistakes.length && s.err >= 3 && s.use === 4 && s.next && !s.over && !s.txt, `· ${m.id} partes ${JSON.stringify({ ...s, links: undefined, ex: ex.length })}`);
    // El audio de un ejemplo suena y dice lo que se ve.
    await page.evaluate(() => { window.__said = []; }); await page.locator("#explicacion button.say").first().click(); await page.waitForTimeout(120);
    ok(await page.evaluate(() => window.__said.length > 0), `· ${m.id} el ejemplo se oye`);
    s.links.forEach((x) => links.add(x));
    let d = (await read(page))?.done || {}; ok(!Object.keys(d).some((k) => k.endsWith(":" + m.id)), `· ${m.id} abrir no marca nada`);
    await page.getByRole("button", { name: "Ya he estudiado la explicación" }).click();
    let t = await answer(page, m.practica); ok(t === `Has acertado ${m.practica.length} de ${m.practica.length}`, `· ${m.id} soluciones de los ejercicios: ${t}`);
    ok(await page.locator(".ex-why").count() === m.practica.length, `· ${m.id} explicación en cada ejercicio`);
    if (i % 4 === 0) { // primero suspende
      await goTo(page, R + "/evaluacion"); await answer(page, m.prueba, 2); d = (await read(page)).done;
      ok(d["me:" + m.id] < 0.7 && !d["mf:" + m.id], `· ${m.id} suspender no completa`);
      await goTo(page, "aprender/ruta/" + l); ok((await page.locator(`a[href="#/${R}"]`).innerText()).includes("Para repasar"), `· ${m.id} sale como Para repasar`);
    }
    await goTo(page, "hoy"); await goTo(page, R + "/evaluacion"); t = await answer(page, m.prueba); ok(t === `Has acertado ${m.prueba.length} de ${m.prueba.length}`, `· ${m.id} soluciones de la evaluación: ${t}`);
    ok(await page.getByText("Módulo completado").count() === 1, `· ${m.id} avisa de que está completo`);
    d = (await read(page)).done; ok(d["mt:" + m.id] && d["m:" + m.id] === 1 && d["me:" + m.id] === 1 && d["mf:" + m.id] > 1e12, `· ${m.id} progreso guardado`);
    ok(!errors.length, `· ${m.id} consola ${errors[0] || ""}`);
    if (bad === was) passed[m.id] = new Date().toISOString().slice(0, 10);
    const need = Math.ceil(mods.length * 0.8);
    if (i === need - 2) { await goTo(page, "aprender/ruta/evaluacion/" + l); ok(await page.getByText("Bloqueado").count() === 1 && (await page.locator("main").innerText()).includes("Faltan 1."), `${l}: evaluación final bloqueada con ${need - 1} de ${need}`); }
  }
  await page.reload(); await goTo(page, "aprender/ruta/" + l); ok((await page.locator("main").innerText()).includes(`${mods.length} de ${mods.length} módulos`), `${l}: ${mods.length} módulos completados después de recargar`);
  // Evaluación del nivel: en blanco suspende.
  await goTo(page, "aprender/ruta/evaluacion/" + l); const n = await page.locator(".ex-block").count();
  await page.getByRole("button", { name: "Entregar y corregir" }).click(); ok((await page.locator(".ex-end").innerText()).includes("Has acertado 0 de") && await page.getByText("Conviene repasar").count() === 1, `${l}: evaluación final en blanco suspende y recomienda módulos (${n} bloques)`);
  // Otra versión, respondida bien a partir de los datos.
  await page.getByRole("button", { name: "Hacer otra versión" }).click();
  const bank = new Map(mods.flatMap((m) => m.prueba).map((q) => [q.q + (q.o ? [...q.o].sort() : ""), q])), other = [...LECTURA, ...ESCUCHA].filter((a) => a.level === l).flatMap((a) => a.blocks);
  const all = page.locator(".ex-block"), k = await all.count();
  for (let i = 0; i < k; i++) {
    const el = all.nth(i), head = (await el.locator("legend,.ex-q").first().innerText()).replace(/^\d+\. /, ""), opts = await el.locator("label.opt span").allInnerTexts();
    const fields = el.locator("select, .ex-text input"), nf = await fields.count();
    if (nf) { const q = other.find((x) => x.ins === head && (x.pairs || x.gaps)?.length === nf); if (q) for (let j = 0; j < nf; j++) { const v = q.pairs ? q.pairs[j][1] : q.gaps[j].o ? q.gaps[j].o[0] : q.gaps[j].a[0]; q.t === "fill" ? await fields.nth(j).fill(v) : await fields.nth(j).selectOption({ value: v }); } continue; }
    const q = bank.get(head + (opts.length ? [...opts].sort() : "")) || other.find((x) => x.q === head && (x.t !== "mc" || x.o.every((o) => opts.includes(o))));
    if (!q) continue; if (q.t === "short") await el.locator("input").fill(q.a[0]); else { const w = q.t === "tf" ? (q.a ? "Vrai" : "Faux") : q.o[0]; await el.locator("label.opt").nth(opts.indexOf(w)).click(); }
  }
  await page.getByRole("button", { name: "Entregar y corregir" }).click(); const res = await page.locator(".ex-end").innerText(), d = (await read(page)).done["nv:" + l];
  ok(d >= 0.7 && res.includes("Has aprobado"), `${l}: evaluación final aprobada (${Math.round(d * 100)} %)`);
  await goTo(page, "aprender/ruta"); if (l === "A1") ok((await page.locator("main").innerText()).includes("Nivel actual: A2"), "aprobar el A1 lleva la ruta al A2");
  await goTo(page, "aprender/ruta/" + l); (await page.locator("main a[href^='#']").evaluateAll((a) => a.map((x) => x.getAttribute("href")))).forEach((x) => links.add(x));
  const dead = []; errors.length = 0;
  for (const h of links) { if (/ruta\/modulo/.test(h)) { if (!ALL.some((m) => h.includes("/modulo/" + m.id))) dead.push(h); continue; } await page.evaluate((x) => { location.hash = x; }, h); await page.waitForTimeout(25); const x = await page.evaluate(() => document.querySelector("h1")?.textContent || ""); if (!x || /no encontrada|ha fallado/i.test(x)) dead.push(h); }
  ok(!dead.length && !errors.length, `${l}: ${links.size} enlaces abren ${dead.slice(0, 4)} ${errors[0] || ""}`);
  await ctx.close();
}
async function general() {
  const m = ALL[0], past = Date.now() - 40 * 864e5, { page, errors } = await open(b, { width: 375, data: { ...fresh, done: { ["mt:" + m.id]: 1, ["m:" + m.id]: 1, ["me:" + m.id]: 1, ["mf:" + m.id]: past } } });
  await goTo(page, "hoy"); ok(await page.getByRole("heading", { name: "Mi ruta para aprender francés" }).count() === 1, "Hoy muestra Mi ruta para aprender francés");
  await page.getByRole("link", { name: /^Estudiar: / }).first().click(); await page.waitForURL(new RegExp("modulo/" + ALL[1].id)); ok(true, "el botón abre el siguiente módulo");
  await page.getByRole("button", { name: "Ejercicios" }).click(); await page.waitForTimeout(80); const y = await page.locator("#ejercicios").evaluate((e) => e.getBoundingClientRect().top); ok(y > -5 && y < 500, `el atajo lleva a los ejercicios (${Math.round(y)})`);
  await goTo(page, "aprender/ruta"); const txt = await page.locator("main").innerText(); ok(txt.includes("Hace más de un mes") && txt.includes("1 de 21 módulos"), "un módulo de hace un mes vuelve a repaso y sigue contando");
  for (const r of ["aprender/ruta/X9", "aprender/ruta/modulo/nada", "aprender/ruta/modulo/a1-articulos/nada", "aprender/ruta/evaluacion/Z", "aprender/ruta/A1/x"]) { await goTo(page, r); ok(!errors.length && /no encontrada/.test(await page.locator("h1").innerText()), "dirección equivocada: " + r); }
  await goTo(page, "aprender/ruta/modulo/" + ALL[1].id + "/evaluacion"); await page.getByRole("button", { name: "Corregir" }).click(); const d = (await read(page)).done; ok(d["me:" + ALL[1].id] < 0.02, "una evaluación en blanco vale cero");
  await page.getByRole("button", { name: /otra vez/ }).click(); ok(await page.getByRole("button", { name: "Corregir" }).count() === 1, "se puede probar otra vez"); ok(!errors.length, "consola limpia " + (errors[0] || ""));
}
for (const a of args.length ? args : ["general", ...LV]) try { a === "general" ? await general() : await level(a); } catch (e) { ok(false, a + ": " + e.message.slice(0, 500)); }
if (Object.keys(passed).length && !process.env.APP_URL) { fs.mkdirSync("docs/recorrido", { recursive: true }); for (const l of LV) { const m = Object.fromEntries(Object.entries(passed).filter(([k]) => k.startsWith(l.toLowerCase() + "-"))); if (Object.keys(m).length) fs.writeFileSync(`docs/recorrido/${l}.json`, JSON.stringify(m, null, 1)); } }
console.log(`${Object.keys(passed).length} módulos recorridos sin fallos`);
await b.close(); process.exit(bad ? 1 : 0);
