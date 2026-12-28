// Resuelve cada ejercicio de examen en el navegador: en blanco (0 %) y con las soluciones (100 %). Uso: node scripts/correr.mjs tests/examenes.mjs [soluciones | sim A1 B2 … | reloj escritura habla navegar sinvoz]
import { launch, open, goTo, KEY } from "./lib.mjs";
import { LECTURA } from "../src/examenes/data/lectura.js"; import { ESCUCHA } from "../src/examenes/data/escucha.js"; import { ESCRITURA } from "../src/examenes/data/escritura.js"; import { HABLA } from "../src/examenes/data/habla.js";
const out = [], ok = (c, m) => { if (!c) out.push(m); return c; }, b = await launch(), args = process.argv.slice(2), has = (x) => !args.length || args.includes(x), sims = ["A1", "A2", "B1", "B2", "C1", "C2"].filter((l) => !args.length || args.includes(l));
const D0 = { exercises: { correct: 5, total: 9 }, learnedVocab: ["le chat"], done: { "t:presentarse": 0.8 }, settings: { level: "A1", goal: 20, rate: 0.9, onboarded: true } };
const btn = (page, t) => page.locator("button", { hasText: new RegExp(`^${t}$`) }).first();
async function solve(page, blocks, pre = "", box = page) {
  for (let i = 0; i < blocks.length; i++) {
    const q = blocks[i], id = `${pre}${i}`, nth = (l) => blocks.slice(0, i).filter((x) => l.includes(x.t)).length;
    if (q.t === "mc" || q.t === "tf") await page.evaluate(([id, w]) => [...document.querySelectorAll(`input[name="${id}"]`)].find((e) => e.nextSibling.textContent === w).click(), [id, q.t === "mc" ? q.o[0] : q.a ? "Vrai" : "Faux"]);
    else if (q.t === "short") await page.fill(`[id="f${id}"]`, q.a[0]);
    else if (q.t === "match") for (let k = 0; k < q.pairs.length; k++) await page.selectOption(`[id="f${id}-${k}"]`, q.pairs[k][1]);
    else if (q.t === "order") { const o = box.locator(".ex-order").nth(nth(["order"])); for (let k = 0; k < q.items.length; k++) for (let g = 0; g < 9; g++) { const at = (await o.locator("li p").allTextContents()).indexOf(q.items[k]); if (at === k) break; await o.locator("li").nth(at).locator("button").first().click(); } }
    else { const f = box.locator(".ex-text").nth(nth(["cloze", "fill"])).locator(".ex-in"); for (let k = 0; k < q.gaps.length; k++) q.t === "cloze" ? await f.nth(k).selectOption(q.gaps[k].o[0]) : await f.nth(k).fill(q.gaps[k].a[0]); }
  }
}
const score = async (page) => (await page.locator(".ex-end p").first().textContent()).match(/(\d+) de (\d+)/).slice(1).map(Number);
const saved = async (page) => { page.setDefaultTimeout(8000); await page.waitForTimeout(600); return page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY); };
if (has("soluciones")) {
  const jobs = [...LECTURA.map((a) => [`lectura/${a.id}`, a]), ...ESCUCHA.map((a) => [`escucha/${a.id}`, a])], { page, errors } = await open(b, { data: D0 }); let units = 0;
  for (const [r, a] of jobs) try {
    await goTo(page, "examenes/" + r);
    await btn(page, "Corregir").click(); let [g, t] = await score(page); ok(g === 0, `${r}: en blanco da ${g}`);
    await page.getByRole("button", { name: /otra vez/ }).last().click(); await solve(page, a.blocks);
    await btn(page, "Corregir").click(); [g, t] = await score(page); units += t; ok(g === t && t >= 5, `${r}: las soluciones dan ${g} de ${t}`);
    ok((await saved(page)).done["ex:" + a.id] === 1, `${r}: nota no guardada`); ok(!errors.length, `${r}: ${errors[0]}`); errors.length = 0;
  } catch (e) { out.push(`${r}: ${e.message.slice(0, 200)}`); }
  for (const a of ESCRITURA) { await goTo(page, "examenes/escritura/" + a.id); await page.fill("textarea", a.model.join(" ")); const c = await page.textContent("#cuenta"); ok(!/faltan/.test(c), `${a.id}: el modelo se queda corto: ${c}`); ok(!errors.length, `${a.id}: ${errors[0]}`); errors.length = 0; }
  for (const a of HABLA) { await goTo(page, "examenes/habla/" + a.id); ok(await page.locator("button", { hasText: "Empezar" }).count() === 2 && await page.locator("button", { hasText: "Grabar" }).count() === 1, `${a.id}: cronómetros o grabadora`); if (a.scene) ok(await page.locator("svg.ex-scene").count() === 1, `${a.id}: sin escena`); ok(!errors.length, `${a.id}: ${errors[0]}`); errors.length = 0; }
  console.log(`${jobs.length} ejercicios, ${units} respuestas comprobadas en el navegador; ${ESCRITURA.length} tareas de escritura y ${HABLA.length} de habla abiertas`);
}
{
  for (const l of sims) try { // cada simulacro completo, con todo bien
    const { page, ctx, errors } = await open(b, { data: D0, width: l === "B1" ? 375 : 1280 }); await goTo(page, "examenes/simulacro/" + l); await btn(page, "Empezar").click();
    const parts = [...LECTURA.filter((x) => x.level === l), ...ESCUCHA.filter((x) => x.level === l)];
    const big = page.locator(".listen-big").first(); await big.click(); await page.waitForTimeout(100); await big.click(); await page.waitForTimeout(100); ok(await big.isDisabled(), l + ": deja escuchar tres veces"); ok(await page.evaluate(() => window.__said.length) > 1, l + ": sin voz");
    for (const [i, a] of parts.entries()) await solve(page, a.blocks, a.id + "-", page.locator("main section").filter({ has: page.locator(`h2 :text-is("${a.title.replace(/"/g, '\\"')}")`) }).first());
    await btn(page, "Entregar").click(); const t = (await page.locator("main").innerText()).match(/Has acertado (\d+) de (\d+)/); ok(t && t[1] === t[2], `simulacro ${l}: ${t?.[0]}`);
    const d = await saved(page); ok(d.done["ex:sim-" + l] === 1 && d.done["t:presentarse"] === 0.8, `simulacro ${l}: no guardado`); ok(!errors.length, l + " " + errors[0]); await ctx.close();
  } catch (e) { out.push(`simulacro ${l}: ${e.message.slice(0, 250)}`); }
  const F = {
    async reloj() { const { page } = await open(b, { data: D0 }); await page.clock.install(); await goTo(page, "examenes/simulacro/A1").catch(() => {}); await btn(page, "Empezar").click(); await page.clock.runFor(3000); const c = await page.locator(".ex-clock").innerText(); ok(/:5\d$/.test(c), "el reloj no corre " + c); await page.clock.fastForward(3600000); await page.clock.runFor(1500); ok(await page.getByText("Se acabó el tiempo").count() === 1, "no avisa del final"); },
    async escritura() { const { page } = await open(b, { data: D0 }); await goTo(page, "examenes/escritura/" + ESCRITURA[4].id); await page.fill("textarea", "Bonjour, je m'appelle Ana et j'ai trente ans."); const c = await page.textContent("#cuenta"); ok(c.startsWith("8 palabras"), "cuenta: " + c); await page.reload(); await page.waitForSelector("textarea"); ok((await page.inputValue("textarea")).startsWith("Bonjour"), "borrador perdido");
      ok(await btn(page, "Guardar evaluación").isDisabled(), "acepta una evaluación vacía"); for (const f of await page.locator(".ex-rate").all()) await f.locator("label").last().click(); await btn(page, "Guardar evaluación").click(); await page.getByText("Evaluación guardada: 100%").waitFor(); ok((await saved(page)).done["ex:" + ESCRITURA[4].id] === 1, "autoevaluación no guardada"); },
    async habla() { const { page } = await open(b, { data: D0 }); await goTo(page, "examenes/habla/" + HABLA[0].id); await btn(page, "Empezar la preparación").click(); await page.waitForTimeout(1700); const c = await page.locator(".ex-clock").first().textContent(); ok(/^0:5[789]$/.test(c), "cronómetro " + c); await btn(page, "Pausar").click(); const c2 = await page.locator(".ex-clock").first().textContent(); await page.waitForTimeout(1200); ok(c2 === await page.locator(".ex-clock").first().textContent(), "la pausa no para"); },
    async navegar() { const { page, errors } = await open(b, { data: D0 }); await goTo(page, "hoy"); await page.locator(".nav a", { hasText: "Exámenes" }).click(); await page.waitForSelector("h1"); for (const r of ["delf", "dalf", "tcf", "tef", "comparar", "fuentes"]) { await goTo(page, "examenes/" + r); ok(!/no encontrada/.test(await page.locator("h1").innerText()), "falta examenes/" + r); } ok(!errors.length, "navegar " + errors[0]); },
    async sinvoz() { const { page } = await open(b, { voice: false, data: D0 }); await page.addInitScript(() => { speechSynthesis.getVoices = () => []; }); await goTo(page, "examenes/escucha/" + ESCUCHA[0].id); await page.getByText("la actividad se convierte en lectura").waitFor({ timeout: 6000 }); },
  };
  for (const k in F) if (has(k)) await F[k]().catch((e) => out.push(`${k}: ${e.message.slice(0, 250)}`));
  console.log("simulacros:", sims.join(" ") || "-", "| flujos:", Object.keys(F).filter(has).join(" ") || "-");
}
await b.close(); console.log(out.join("\n") || "sin problemas"); process.exit(out.length ? 1 : 0);
