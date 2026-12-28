// Revisa todo el contenido y escribe la matriz de cobertura. Uso: node scripts/correr.mjs scripts/validar.mjs [--matriz]
import fs from "node:fs";
import { LEVELS, rank } from "../src/data/levels.js"; import { SKILL_BY_ID } from "../src/data/skills.js"; import { VOCAB } from "../src/data/vocab.js"; import { VERBS, VERB } from "../src/data/verbs.js";
import { READINGS } from "../src/data/readings.js"; import { LISTENING_BANK } from "../src/data/listening.js"; import { CLOZE_TEXTS } from "../src/data/cloze.js"; import { SCENARIOS } from "../src/data/scenarios.js"; import { SOUNDS } from "../src/data/sonidos.js";
import { WRITING_BANK } from "../src/data/writing.js"; import { SPEAKING_BANK } from "../src/data/speaking.js"; import { NIVEL } from "../src/data/nivel.js";
import { LECTURA } from "../src/examenes/data/lectura.js"; import { ESCUCHA } from "../src/examenes/data/escucha.js"; import { ESCRITURA } from "../src/examenes/data/escritura.js"; import { HABLA } from "../src/examenes/data/habla.js";
import { MODULES, applyOf, levelExam, modulesOf, wordsOf } from "../src/ruta/recorrido.js"; import { inSpanish } from "../src/ruta/lector.js";
import * as M from "../src/logic/engine.js"; import { TENSES } from "../src/logic/tenses.js"; import { emptyProgress } from "../src/logic/progress.js"; import { checkTyped, variants } from "../src/logic/text.js"; import { speechKey, sentences } from "../src/logic/speech-key.js";
const bad = [], err = (id, m) => bad.push(`${id}: ${m}`); let items = 0;
const flat = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\d ]/gu, "").replace(/\s+/g, " ").trim(), words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const uniq = (id, l) => { if (new Set(l).size !== l.length) err(id, "opciones repetidas " + l.join(" / ")); };
const ids = new Set(), id1 = (x) => { if (ids.has(x)) err(x, "id repetido"); ids.add(x); };

/* ---------- ruta ---------- */
const seenQ = new Map(), rows = [], CATS = new Set(VOCAB.map((v) => v.cat));
for (const m of MODULES) {
  const before = bad.length, id = m.id; id1("m:" + id);
  if (!m.title || !m.goal) err(id, "sin título u objetivo"); if (!SKILL_BY_ID[m.skill]) err(id, "habilidad " + m.skill);
  m.cats.forEach((c) => CATS.has(c) || err(id, "categoría " + c)); m.verbs.forEach((v) => VERB[v] || err(id, "verbo " + v));
  const own = m.parts.reduce((n, x) => n + (x.ex?.length || 0), 0);
  if (m.parts.length < 2 || own < 4) err(id, `explicación corta: ${m.parts.length} partes, ${own} ejemplos`);
  for (const x of m.parts) { if (!x.p && !x.table && !x.ex) err(id, "parte vacía " + x.h); if (x.table?.some((l) => l.length !== x.table[0].length) || (x.head && x.head.length !== x.table[0].length)) err(id, "tabla torcida " + x.h); if (x.ex?.some((e) => /\*/.test(e.join()))) err(id, "negrita en ejemplo"); }
  if (m.mistakes.length < 3) err(id, `${m.mistakes.length} errores frecuentes`); if (m.mistakes.some(([a, b]) => a === b)) err(id, "error igual a la forma buena");
  if (m.practica.length < 7 || m.prueba.length < 6) err(id, `${m.practica.length} ejercicios y ${m.prueba.length} de evaluación`);
  for (const b of [...m.practica, ...m.prueba]) { items++;
    const at = `${id} "${b.q.slice(0, 45)}"`, key = flat(b.q + (b.o ? [...b.o].sort().join() : ""));
    if (seenQ.has(key)) err(at, "pregunta repetida en " + seenQ.get(key)); seenQ.set(key, id); if (!b.x) err(at, "sin explicación");
    if (b.t === "mc") { if (b.o.length < 3) err(at, "pocas opciones"); uniq(at, b.o); if (b.o.some((o) => !o)) err(at, "opción vacía"); } else for (const a of b.a) if (checkTyped(a, b.a) !== "ok") err(at, "no acepta su propia respuesta: " + a);
    if (/\*|`|\bundefined\b/.test(b.q + b.x + (b.o || b.a).join())) err(at, "marca suelta"); }
  const w = wordsOf(m); if (w.length < 6 || w.some((x) => !x.fr || !x.es)) err(id, `${w.length} palabras`);
  const apply = applyOf(m); if (apply.length !== 4 || apply.some((a) => !a.id || !a.title)) err(id, "falta una actividad de uso");
  rows.push({ m, words: w.length, own, apply, ok: bad.length === before });
}
for (const l of LEVELS) { const x = levelExam(l, (a) => a, (a) => a[0]); if (x.items.length < 20 || !x.read || !x.listen) err("evaluación " + l, `${x.items.length} preguntas`); }
for (const c of CATS) if (!MODULES.some((m) => m.cats.includes(c))) err("categoría " + c, "no aparece en ningún módulo");
for (const s of Object.keys(SKILL_BY_ID)) if (M.DRILLS.filter((d) => d.skill === s).length < 6 && s !== "informacion") err("habilidad " + s, `solo ${M.DRILLS.filter((d) => d.skill === s).length} ejercicios`);

/* ---------- motor: cada palabra, verbo, tiempo y tipo de sesión ---------- */
const chk = (it, at) => { if (!it) return err(at, "ejercicio nulo"); if (it.kind === "intro") return;
  if (it.options) { if (it.options.length < 3) err(at, `pocas opciones: ${it.q} ${it.options}`); if (new Set(it.options.map((o) => o.toLowerCase())).size !== it.options.length && it.optLang !== "fr") err(at, `repetidas: ${it.q} ${it.options}`); uniq(at + " " + it.q, it.options); if (!it.options.includes(it.answer)) err(at, "falta la respuesta: " + it.q); }
  else if (checkTyped(variants(it.answer)[0], it.accept) !== "ok") err(at, `no acepta: ${it.answer} | ${it.accept}`);
  if ((it.kind === "listen" || it.kind === "dictation") && !it.say) err(at, "sin audio"); if (/undefined|___/.test((it.full?.fr || "") + (it.full?.es || ""))) err(at, "frase rota: " + it.full.fr); };
for (const v of VOCAB) for (const k of ["fr2es", "es2fr", "type", "dictation"]) chk(M.wordItem[k](v), "palabra " + v.fr);
if (VOCAB.some((v) => !v.en)) err("vocabulario", "palabras sin inglés: " + VOCAB.filter((v) => !v.en).length);
if (new Set(M.DRILLS.map((d) => d.id)).size !== M.DRILLS.length) err("ejercicios", "id repetido");
M.DRILLS.forEach((d) => chk(M.drillItem(d), "ejercicio " + d.id));
for (const t of TENSES) for (const v of VERBS) for (const typed of [true, false]) { const it = M.verbItem(v, t.id, { typed }); if (it) chk(it, `${v.inf} ${t.id}`); else if (t.id !== "imperatif" && t.forms(v).some(Boolean)) err(`${v.inf} ${t.id}`, "sin ejercicio"); }
const P = emptyProgress();
for (const l of LEVELS) { P.settings.level = l; for (const f of ["daily", "dictation", "order"].map((type) => ({ type })).concat([{ type: "cat", cat: "Comida" }, { type: "tense", tense: "present" }, { type: "skill", skill: "articulos" }])) { const s = M.buildSession(P, f); if (s.length < 5) err(`sesión ${l} ${f.type}`, s.length + " ejercicios"); s.forEach((x) => chk(x, `sesión ${l} ${f.type}`)); } const e = M.buildExam(l); if (e.length < 12) err("prueba rápida " + l, e.length); e.forEach((x) => chk(x, "prueba " + l)); }
for (const m of MODULES) { P.settings.level = m.level; const s = M.buildSession(P, { type: "module", module: m.id }); if (s.length < 6) err("sesión " + m.id, s.length); s.forEach((x) => chk(x, "sesión " + m.id)); }
for (const x of M.buildPlacement(true)) if (x.items.length < 7) err("prueba de nivel " + x.level, x.items.length);
for (const l of LEVELS) for (const x of NIVEL[l]) uniq("nivel " + l, x.o);

/* ---------- lecturas, escuchas, huecos, conversaciones, sonidos ---------- */
for (const r of READINGS) { id1("rd:" + r.id); if (r.questions.length < 3) err(r.id, r.questions.length + " preguntas"); if (r.paragraphs.some((p) => !p.fr || !p.es)) err(r.id, "párrafo sin traducción"); r.questions.forEach((q) => { items++; const o = q.o || q.opts; if (o) uniq(r.id, o); if (q.proof && !r.paragraphs.some((p) => p.fr.includes(q.proof))) err(r.id, "prueba fuera del texto: " + q.proof); }); }
for (const l of LISTENING_BANK) { id1("li:" + l.id); if (l.lines.some((x) => !x[1] || !x[2])) err(l.id, "línea sin traducción"); if (l.questions.length < 3) err(l.id, l.questions.length + " preguntas"); l.questions.forEach((q) => { items++; const o = q.o || q.opts; if (o) uniq(l.id, o); }); }
for (const s of SCENARIOS) { id1("t:" + s.id); s.turns.forEach((t) => { items++; if (t.r.length !== 3 || t.r.some((r) => !r.fr)) err(s.id, "turno"); uniq(s.id, t.r.map((r) => r.fr)); }); }
for (const s of SOUNDS) { id1("s:" + s.id); if (s.words.length < 4 || s.say.length < 1) err(s.id, "pocos ejemplos"); }
for (const c of CLOZE_TEXTS) id1("cl:" + c.id);
for (const w of WRITING_BANK) { id1("wr:" + w.id); if (!w.modelAnswer) err(w.id, "sin modelo"); } for (const w of SPEAKING_BANK) { id1("sp:" + w.id); if (!w.modelAnswer) err(w.id, "sin modelo"); }
for (const [name, l, min] of [["lecturas", READINGS, 3], ["escuchas", LISTENING_BANK, 3], ["conversaciones", SCENARIOS, 2], ["escritura", WRITING_BANK, 2], ["habla", SPEAKING_BANK, 2], ["exámenes: lectura", LECTURA, 2], ["exámenes: escucha", ESCUCHA, 2], ["exámenes: escritura", ESCRITURA, 2], ["exámenes: habla", HABLA, 2]]) for (const v of LEVELS) { const n = l.filter((x) => x.level === v).length; if (n < min) err(name, `${v}: solo ${n}`); }

/* ---------- exámenes ---------- */
function block(id, b) {
  if (b.t === "mc") { items++; if (b.o.length < 3) err(id, "pocas opciones"); uniq(id, b.o); if (!b.q || !b.x) err(id, "falta pregunta o explicación"); }
  else if (b.t === "tf") { items++; if (typeof b.a !== "boolean" || !b.x) err(id, "tf"); }
  else if (b.t === "match") { items += b.pairs.length; if (b.x.filter(Boolean).length !== b.pairs.length) err(id, "match sin explicación"); if (!b.ins) err(id, "sin instrucción"); }
  else if (b.t === "cloze" || b.t === "fill") { const n = [...b.text.matchAll(/\{(\d+)\}/g)].map((m) => +m[1]); items += n.length; if (n.join() !== b.gaps.map((_, i) => i + 1).join()) err(id, `huecos ${n} y ${b.gaps.length} respuestas`); b.gaps.forEach((g) => { if (!g.x) err(id, "hueco sin explicación"); if (b.t === "cloze") { uniq(id, g.o); if (g.o.length < 3) err(id, "hueco corto"); } else if (!g.a.length) err(id, "sin respuesta"); }); }
  else if (b.t === "order") { items++; uniq(id, b.items); if (b.items.length < 3 || !b.x) err(id, "order"); }
  else if (b.t === "short") { items++; if (!b.a?.length || !b.x) err(id, "short"); } else err(id, "tipo " + b.t);
}
for (const a of [...LECTURA, ...ESCUCHA]) { id1("ex:" + a.id); if (!a.title || !a.kind || !a.exams.length || a.vocab.length < 3) err(a.id, "campos"); if (a.blocks.reduce((n, b) => n + (b.gaps || b.pairs || [1]).length, 0) < 5) err(a.id, "pocas preguntas"); a.blocks.forEach((b) => block(a.id, b)); }
for (const w of ESCRITURA) { id1("ex:" + w.id); const n = words(w.model.join(" ")); if (n < w.words[0] * 0.95 || n > w.words[1] * 1.12) err(w.id, `modelo de ${n} palabras; se piden ${w.words}`); if (!w.points.length || !w.useful.length) err(w.id, "campos"); }
for (const s of HABLA) { id1("ex:" + s.id); if (!s.model || !s.points.length || !s.follow.length) err(s.id, "campos"); }

const c = (l) => LEVELS.map((x) => l.filter((a) => a.level === x).length).join("/");
console.log(`${MODULES.length} módulos (${LEVELS.map((l) => l + " " + modulesOf(l).length).join(", ")}); ${VOCAB.length} palabras; ${VERBS.length} verbos; ${M.DRILLS.length} ejercicios de práctica; ${items} preguntas corregibles`);
console.log(`Por nivel A1/A2/B1/B2/C1/C2: lecturas ${c(READINGS)}, escuchas ${c(LISTENING_BANK)}, conversaciones ${c(SCENARIOS)}, escritura ${c(WRITING_BANK)}, habla ${c(SPEAKING_BANK)}; exámenes: lectura ${c(LECTURA)}, escucha ${c(ESCUCHA)}, escritura ${c(ESCRITURA)}, habla ${c(HABLA)}`);
console.log(bad.length ? `${bad.length} problemas\n${[...new Set(bad)].slice(0, 60).join("\n")}` : "OK"); if (bad.length) process.exitCode = 1;

if (process.argv.includes("--matriz")) {
  const dir = "docs/recorrido", seen = Object.assign({}, ...(fs.existsSync(dir) ? fs.readdirSync(dir) : []).map((f) => JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"))));
  const cell = (s) => String(s).replace(/\|/g, "/"), yes = (x) => (x ? "sí" : "no");
  const lines = rows.map(({ m, words: w, own, apply, ok }) => { const t = seen[m.id];
    return `| ${m.level} | ${cell(m.title)} | ${cell(m.goal)} | ${m.parts.length} partes, ${own} ejemplos | ${w} | ${m.verbs.length} | ${m.practica.length} | ${m.prueba.length} | ${apply.map((a) => a.id).join(", ")} | \`#/aprender/ruta/modulo/${m.id}\` | ${yes(t)} | ${yes(t)} | ${yes(t)} | ${yes(t)} | ${yes(t)} | ${!ok ? "Necesita corrección" : t ? "Creado y probado" : "Incompleto: falta recorrerlo"} |`; });
  const done = rows.filter((r) => seen[r.m.id] && r.ok).length;
  fs.mkdirSync("docs", { recursive: true });
  fs.writeFileSync("docs/COBERTURA.md", `# Matriz de cobertura\n\nLa genera \`npm run cobertura\`; no se edita a mano.\n\n**${done} de ${rows.length} módulos creados y probados.** Las columnas «probado» solo dicen sí cuando \`tests/ruta.mjs\` ha abierto el módulo en un navegador, ha comprobado la explicación, ha respondido a todos los ejercicios y a la evaluación, y ha visto el progreso guardado.\n\nLo que se reutiliza de la app de origen son las palabras, los verbos y parte de las lecturas y escuchas (columna «Leer, escuchar, escribir, hablar»); la explicación, los ejercicios y la evaluación de los módulos son nuevos.\n\nLa comprobación es automática: ningún docente nativo ha revisado los textos.\n\n| Nivel | Módulo | Objetivo | Teoría | Palabras | Verbos | Ejercicios | Evaluación | Leer, escuchar, escribir, hablar | Ruta | Teoría probada | Ejercicios probados | Respuestas probadas | Evaluación probada | Integración probada | Estado |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n${lines.join("\n")}\n`);
  console.log(`docs/COBERTURA.md: ${done} de ${rows.length} módulos probados`);
}
