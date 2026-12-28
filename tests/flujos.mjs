// Uso real de la app, de principio a fin. Uso: node scripts/correr.mjs tests/flujos.mjs [grupo …]
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { launch, open, goTo, KEY, day, URL0 } from "./lib.mjs";
import { NIVEL } from "../src/data/nivel.js"; import { DRILLS } from "../src/logic/engine.js"; import { VOCAB } from "../src/data/vocab.js"; import { READINGS } from "../src/data/readings.js"; import { SCENARIOS } from "../src/data/scenarios.js"; import { CLOZE_TEXTS } from "../src/data/cloze.js"; import { LISTENING_BANK } from "../src/data/listening.js"; import { SOUNDS } from "../src/data/sonidos.js";
const b = await launch(); let bad = 0;
const ok = (c, m) => { console.log((c ? "ok    " : "FALLO ") + m); if (!c) bad++; return c; };
const saved = async (page) => { await page.waitForTimeout(600); return page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY); };
const now = Date.now(), DATA = { exercises: { correct: 70, total: 92 }, xp: 300, activity: { [day(0)]: 6, [day(1)]: 20 }, learnedVocab: ["le chat", "la maison"], learnedVerbs: ["être"], done: { "t:presentarse": 0.8 }, srs: Object.fromEntries(VOCAB.slice(0, 14).map((v) => ["v:" + v.fr, { ease: 2.5, interval: 3, reps: 2, due: now - 1000 }])), skillMastery: { articulos: { correct: 2, total: 9 }, negacion: { correct: 9, total: 10 } }, settings: { level: "B1", goal: 20, rate: 0.9, onboarded: true } };
const bareWord = (x) => x.toLowerCase().replace(/[?!.,;:«»]/g, "").trim();
async function tiles(page, a) { for (const w of a.split(/\s+/).map(bareWord).filter(Boolean)) { const t = page.locator(".tiles:not(.slot) .tile:not([disabled])"), all = await t.allTextContents(), i = all.findIndex((x) => bareWord(x) === w); if (i < 0) throw new Error(`sin ficha ${w} en ${all}`); await t.nth(i).click(); } await page.getByRole("button", { name: "Comprobar" }).click(); }
/** Responde una sesión entera como una persona: falla lo que no sabe, aprende la respuesta y acierta a la vuelta. */
async function play(page) {
  const learned = new Map(), kinds = {}; let n = 0;
  for (; n < 90; n++) {
    if (!(await page.locator(".stage-top").count())) break;
    const k = await page.evaluate(() => document.querySelector("#resp") ? (document.querySelector(".listen-big") ? "dictation" : "type") : document.querySelector(".tiles") ? "order" : document.querySelector(".opts") ? (document.querySelector(".listen-big") ? "listen" : "choice") : "intro");
    kinds[k] = (kinds[k] || 0) + 1;
    if (k === "intro") { await page.getByRole("button", { name: "Continuar" }).click(); continue; }
    const id = await page.evaluate(() => (document.querySelector(".listen-big") ? "A" + window.__said.at(-1) : document.querySelector(".ask").textContent) + "|" + (document.querySelector(".stage-body p.mt-2")?.textContent || "") + [...document.querySelectorAll(".opt span")].map((x) => x.textContent).sort());
    const known = learned.get(id);
    if (k === "choice" || k === "listen") { if (known) await page.locator(".opt").filter({ has: page.getByText(known, { exact: true }) }).first().click(); else await page.keyboard.press("1"); }
    else if (k === "order") { if (known) await tiles(page, known); else await page.getByRole("button", { name: "No lo sé" }).click(); }
    else if (known) { await page.locator("#resp").fill(known); await page.keyboard.press("Enter"); } else await page.getByRole("button", { name: "No lo sé" }).click();
    const v = page.locator(".verdict"), right = await v.evaluate((e) => e.classList.contains("right"));
    if (known && !right) throw new Error(`rechaza la respuesta correcta: ${id} => ${known} :: ${await v.innerText()}`);
    if (!known) learned.set(id, k === "choice" || k === "listen" ? await page.locator(".opt.right span").innerText() : await v.locator("b").first().innerText());
    await page.getByRole("button", { name: "Continuar" }).click(); await page.waitForTimeout(15);
  }
  return { n, kinds };
}
const G = {
  async inicio() {
    const { page, errors } = await open(b, { width: 375, height: 780 });
    await page.goto(URL0); await page.getByRole("button", { name: /Empiezo de cero/ }).click(); await page.getByRole("button", { name: /20 respuestas/ }).click(); await page.waitForURL(/modulo\/a1-/);
    ok(true, "el primer uso lleva al primer módulo del A1"); await page.getByRole("button", { name: "Ya he estudiado la explicación" }).click(); await page.getByRole("link", { name: /Sesión rápida/ }).click(); await page.waitForSelector(".stage");
    const r = await play(page); ok(await page.getByText("al primer intento").count() === 1, `la sesión del módulo termina (${r.n} pasos ${JSON.stringify(r.kinds)})`);
    const s = await saved(page); ok(s.exercises.total > 6 && s.settings.onboarded && Object.keys(s.srs).length > 2, `progreso guardado: ${s.exercises.correct}/${s.exercises.total}, ${Object.keys(s.srs).length} en repaso`);
    await page.reload(); await goTo(page, "hoy"); ok((await page.locator("body").innerText()).includes(`${s.activity[day(0)]} de 20`), "tras recargar, la meta marca lo mismo"); ok(!errors.length, "sin errores " + errors[0]);
  },
  async nivel() {
    const right = new Map(); const { page } = await open(b); await page.goto(URL0); await page.getByRole("button", { name: /No sabría decirlo/ }).click();
    for (let i = 0; i < 9 && !(await page.getByText(/^Tu nivel/).count()); i++) { await page.getByRole("button", { name: "No lo sé" }).click(); await page.waitForTimeout(30); }
    ok(await page.getByText(/^Tu nivel: A1/).count() === 1, "sin aciertos da A1"); await page.getByRole("button", { name: "Volver" }).click(); ok(await page.getByRole("heading", { name: /Cuánto francés/ }).count() === 1, "volver funciona");
    // Quien lo sabe todo llega al C2. Las respuestas salen de los datos.
    for (const d of DRILLS) if (d.o) right.set(d.q + "|" + [...d.o].sort(), d.o[0]); for (const l of Object.values(NIVEL)) for (const x of l) right.set(x.q + "|" + [...x.o].sort(), x.o[0]);
    const es = new Map(VOCAB.map((v) => [v.es, v.fr])); await page.getByRole("button", { name: /No sabría decirlo/ }).click(); let n = 0, unknown = 0;
    for (; n < 60 && !(await page.getByText(/^Tu nivel/).count()); n++) { const q = await page.evaluate(() => ({ q: document.querySelector(".ask").innerText, raw: document.querySelector(".ask").textContent, o: [...document.querySelectorAll(".opt span")].map((x) => x.textContent) }));
      const key = [...right.keys()].find((k) => k.endsWith("|" + [...q.o].sort())), a = (key && right.get(key)) || q.o.find((o) => VOCAB.some((v) => v.fr === o && q.raw.includes(v.es))); if (!a) unknown++; await page.locator(".opt").filter({ has: page.getByText(a || q.o[0], { exact: true }) }).first().click(); await page.waitForTimeout(15); }
    ok(await page.getByText(/^Tu nivel: C2/).count() === 1, `con todo bien da C2 (${n} preguntas, ${unknown} a ciegas)`);
  },
  async sesiones() {
    const list = ["daily", "review", "weak", "dictation", "order", "skill/articulos", "skill/subjuntivo", "tense/imperatif", "tense/compose/être", "tense/subjimparfait", "cat/Familia", "module/b2-pasiva", "module/c1-registro"].filter((x) => !process.env.SOLO || process.env.SOLO.split(",").includes(x));
    await Promise.all([0, 1].map(async (w) => { for (const s of list.filter((_, i) => i % 2 === w)) { const { page, ctx, errors } = await open(b, { data: DATA }); try { await goTo(page, "practicar/sesion/" + s); const r = await play(page); ok(await page.getByText("al primer intento").count() === 1 && !errors.length, `${s} ${r.n} ${JSON.stringify(r.kinds)} ${errors[0] || ""}`); } catch (e) { ok(false, s + " " + e.message.slice(0, 300)); } await ctx.close(); } }));
  },
  async ordenar() { // la frase buena se acepta con fichas
    const { page } = await open(b, { data: DATA }); await goTo(page, "practicar/sesion/order"); const es = await page.locator(".ask").innerText(), d = DRILLS.find((x) => x.type === "order" && x.es === es);
    for (const w of d.a.replace(/[?!.,;:]/g, "").split(/\s+/)) { const t = page.locator(".tiles:not(.slot) .tile:not([disabled])"), all = await t.allTextContents(), i = all.findIndex((x) => x.toLowerCase().replace(/[?!.,;:]/g, "").trim() === w.toLowerCase()); if (i < 0) throw new Error(`sin ficha ${w} en ${all}`); await t.nth(i).click(); }
    await page.getByRole("button", { name: "Comprobar" }).click(); ok(await page.locator(".verdict.right").count() === 1, "ordenar: " + d.a);
  },
  async datos() {
    const { page, errors } = await open(b, { data: DATA }); await goTo(page, "ajustes"); const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Guardar una copia" }).click()]);
    const f = path.join(os.tmpdir(), "mf-prueba.json"); await d.saveAs(f); ok(JSON.parse(fs.readFileSync(f, "utf8")).exercises.total === 92, "la copia guardada es válida");
    await page.evaluate(() => { localStorage.setItem("mon-francais-examenes-borradores", '{"w":"x"}'); localStorage.setItem("mon-francais-borrador-wr-1", "x"); });
    const reset = page.getByRole("button", { name: "Reiniciar todo" }); await reset.click(); await page.keyboard.press("Escape"); ok((await saved(page)).exercises.total === 92, "Esc en el aviso no borra");
    await reset.click(); await page.locator("dialog[open]").getByRole("button", { name: "Reiniciar todo" }).click(); await page.waitForTimeout(300); ok(await page.getByRole("heading", { name: /Cuánto francés/ }).count() === 1, "reiniciar vuelve a la primera pantalla");
    await page.reload(); await page.waitForSelector("h1"); const s = await page.evaluate((k) => ({ p: JSON.parse(localStorage.getItem(k)), keys: Object.keys(localStorage) }), KEY); ok(s.p.exercises.total === 0 && !Object.keys(s.p.srs).length && !Object.keys(s.p.done).length && s.keys.length === 1, "todo a cero, sin borradores: " + s.keys);
    await page.getByRole("button", { name: /Empiezo de cero/ }).click(); await page.getByRole("button", { name: /10 respuestas/ }).click(); await goTo(page, "ajustes");
    fs.writeFileSync(f + ".mal", "hola"); await page.locator("input[type=file]").setInputFiles(f + ".mal"); await page.getByText("no es una copia").waitFor({ timeout: 3000 }); ok(true, "rechaza un archivo que no es una copia");
    await page.locator("input[type=file]").setInputFiles(f); await page.getByRole("button", { name: "Sustituir" }).click(); ok((await saved(page)).exercises.total === 92, "copia restaurada"); fs.rmSync(f); fs.rmSync(f + ".mal"); ok(!errors.length, "sin errores " + errors[0]);
    const c = await open(b); await c.ctx.addInitScript((k) => localStorage.setItem(k, "{roto"), KEY); await c.page.goto(URL0); ok(await c.page.waitForSelector("h1").then(() => true), "un progreso dañado no impide abrir");
  },
  async examen() {
    const { page, errors } = await open(b, { data: DATA }); await page.clock.install(); await goTo(page, "practicar/examen").catch(() => {}); await page.getByRole("button", { name: "Empezar la prueba" }).click(); const n = +(await page.getByText(/Pregunta 1 de/).innerText()).match(/de (\d+)/)[1];
    for (let i = 0; i < 4; i++) { await page.locator(".opt").first().click(); await page.getByRole("button", { name: "Siguiente" }).click(); }
    ok(!(await page.locator(".opt.right,.opt.wrong").count()), "la prueba no corrige a mitad"); await page.getByRole("button", { name: "Entregar" }).first().click(); ok((await page.locator("dialog[open]").innerText()).includes(`Faltan ${n - 4}`), "avisa de lo que falta"); await page.getByRole("button", { name: /Volver a la prueba/ }).click();
    await page.clock.fastForward("16:00"); await page.clock.runFor(2000); const p = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY); ok(p.examHistory?.length === 1 && p.examHistory[0].total === n, "al acabarse el tiempo entrega y guarda"); ok(!errors.length, "sin errores " + errors[0]);
  },
  async paginas() {
    const { page, errors } = await open(b, { width: 375, height: 780, data: DATA });
    const S = SCENARIOS[3]; await goTo(page, "practicar/conversaciones/" + S.id); for (const t of S.turns) await page.locator(".opt:not([disabled])").filter({ hasText: t.r[0].fr }).first().click(); ok(await page.getByText("Conversación completada").count() === 1 && (await saved(page)).done["t:" + S.id] === 1, "conversación completa y guardada");
    const C = CLOZE_TEXTS[0]; await goTo(page, "practicar/huecos/" + C.id); const sel = page.locator("main select"); for (let i = 0; i < C.gaps.length; i++) await sel.nth(i).selectOption(C.gaps[i].options[0]); await page.getByRole("button", { name: "Comprobar" }).click(); ok(await page.getByText(`${C.gaps.length} de ${C.gaps.length} bien`).count() === 1, "texto con huecos: las soluciones aciertan");
    const R = READINGS[0]; await goTo(page, "biblioteca/lecturas/" + R.id); await page.locator(".w", { hasText: /^travail$/ }).first().click(); ok((await page.locator(".gloss").innerText()).includes("trabaj"), "tocar una palabra enseña su traducción");
    const quiz = async (qs) => { for (const q of qs) { const o = q.o || q.opts; await page.locator("main .opt:not([disabled])").filter({ has: page.getByText(o[0], { exact: true }) }).first().click(); const c = page.getByRole("button", { name: /^(Continuar|Siguiente|Terminar)/ }); if (await c.count()) await c.first().click(); } };
    await quiz(R.questions); ok((await saved(page)).done["rd:" + R.id] === 1, "lectura respondida y guardada"); const L = LISTENING_BANK[5]; await goTo(page, "practicar/escucha/" + L.id); await page.evaluate(() => { window.__said = []; }); await page.getByRole("button", { name: "Escuchar", exact: true }).click(); ok(await page.waitForFunction((n) => window.__said.length >= n, L.lines.length, { timeout: 75000 }).then(() => true, () => false), "la escucha suena entera"); await quiz(L.questions); ok((await saved(page)).done["li:" + L.id] === 1, "escucha respondida y guardada");
    for (const [w, r] of [["dog", "le chien"], ["perro", "le chien"], ["chien", "le chien"]]) { await goTo(page, "biblioteca/vocabulario"); await page.getByRole("searchbox").fill(w); ok(await page.getByText(r, { exact: true }).count() > 0, `buscar «${w}» encuentra ${r}`); } await page.getByRole("searchbox").fill("zzzz"); ok(/No hay resultados/.test(await page.locator("main").innerText()), "una búsqueda vacía se explica");
    await goTo(page, "biblioteca/vocabulario/Comida"); await page.getByRole("button", { name: /^Ya la sé: / }).first().click(); ok((await saved(page)).learnedVocab.length === 3, "«Ya la sé» queda guardado");
    for (const [w, r] of [["fussions", "être"], ["eusse", "avoir"], ["hablar", "parler"], ["irai", "aller"]]) { await goTo(page, "biblioteca/verbos"); await page.getByRole("searchbox").fill(w); await page.waitForTimeout(150); ok(await page.locator("main .row", { hasText: r }).count() > 0, `verbo: «${w}» lleva a ${r}`); }
    await goTo(page, "practicar/escritura/wr-a1-1").catch(() => {}); await goTo(page, "practicar/escritura"); await page.locator(".rows a").first().click(); await page.waitForSelector("textarea"); await page.locator("textarea").fill("bonjour ".repeat(120)); await page.getByRole("button", { name: /Comparar/ }).click(); await page.locator("input[type=checkbox]").first().check(); await page.getByRole("button", { name: /Registrar/ }).click(); const sv = await saved(page); ok(Object.keys(sv.done).some((k) => k.startsWith("wr:")), "escritura registrada"); await page.reload(); await page.waitForSelector("textarea"); ok((await page.locator("textarea").inputValue()).startsWith("bonjour"), "el borrador sigue tras recargar");
    const so = SOUNDS.find((s) => s.pairs?.length); await goTo(page, "aprender/sonidos/" + so.id); await page.evaluate(() => { window.__said = []; }); await page.locator("main button.say").first().click(); await page.waitForTimeout(100); ok(await page.evaluate(() => window.__said.length) > 0, "los sonidos suenan");
    await goTo(page, "practicar/reloj"); const before = await page.locator("main").innerText(); await page.getByRole("button", { name: /hora más|1 h más/ }).first().click(); ok(before !== await page.locator("main").innerText(), "el reloj responde a los botones"); ok(!errors.length, "sin errores " + errors[0]);
  },
};
for (const g of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(G)) try { await G[g](); } catch (e) { ok(false, g + ": " + e.message.slice(0, 400)); }
await b.close(); process.exit(bad ? 1 : 0);
