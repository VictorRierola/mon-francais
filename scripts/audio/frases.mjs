// Reúne todo lo que la app puede decir en voz alta y mira qué grabaciones ya existen.
// Uso: node scripts/correr.mjs scripts/audio/frases.mjs   →  audio/frases.json  [{k, t, g}]  (g: de dónde sale)
import fs from "node:fs";
import { cleanForSpeech, sentences, speechKey } from "../../src/logic/speech-key.js";
import { MODULES } from "../../src/ruta/modulos.js";
import { VOCAB } from "../../src/data/vocab.js";
import { VERBS } from "../../src/data/verbs.js";
import { READINGS } from "../../src/data/readings.js";
import { LISTENING_BANK } from "../../src/data/listening.js";
import { SOUNDS } from "../../src/data/sonidos.js";
import { SCENARIOS } from "../../src/data/scenarios.js";
import { WRITING_BANK } from "../../src/data/writing.js";
import { SPEAKING_BANK } from "../../src/data/speaking.js";
import { NIVEL } from "../../src/data/nivel.js";
import { ESCUCHA } from "../../src/examenes/data/escucha.js";
import { HABLA } from "../../src/examenes/data/habla.js";
import { DRILLS, drillItem } from "../../src/logic/engine.js";
import { TENSES, examplesFor, imperatif, imperatifNegatif, plain, withSubject } from "../../src/logic/tenses.js";
import { timePhrase } from "../../src/logic/clock.js";
import CLOZE from "../../src/data/gen/cloze.json";

const out = new Map();
const add = (g, ...texts) => { for (const text of texts) for (const turn of String(text || "").replace(/^—\s*/, "").split(/\s—\s?/)) for (const piece of turn.split(" / ")) for (const s of sentences(piece)) { const k = speechKey(s); if (!out.has(k) && /[a-zà-ÿœ]/i.test(s)) out.set(k, { k, t: s, g }); } };
for (const m of MODULES) { add("modulos", ...m.parts.flatMap((p) => (p.ex || []).map((x) => x[0])), ...(m.phrases || []).map((x) => x[0])); }
for (const v of VOCAB) { add("palabras", v.fr); add("ejemplos", ...v.examples.map((e) => e.fr)); }
for (const s of SOUNDS) { add("sonidos", ...s.words.map((x) => x[0]), ...s.say.map((x) => x[0]), ...(s.pairs || []).flatMap((x) => [x[0], x[2]])); }
for (const s of SCENARIOS) add("conversaciones", ...s.turns.flatMap((t) => [t.fr, t.r[0].fr]));
for (const l of LISTENING_BANK) add("escuchas", ...l.lines.map((x) => x[1]));
for (const a of ESCUCHA) add("examenes", a.audio);
for (const a of HABLA) add("examenes", a.model, ...a.follow, ...(a.dialog || []));
for (const r of READINGS) add("lecturas", ...r.paragraphs.map((p) => p.fr));
for (const x of [...WRITING_BANK, ...SPEAKING_BANK]) add("modelos", x.modelAnswer);
for (const l of Object.values(NIVEL)) add("nivel", ...l.filter((x) => x.kind === "oir").map((x) => x.text));
for (const d of DRILLS) { const i = drillItem(d); add("ejercicios", i.say, i.full?.fr || (i.qLang === "fr" || d.type === "order" ? i.answer : /^[\p{L} '’,-]+$/u.test(i.answer) ? i.answer : "")); }
for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m += 5) add("reloj", timePhrase(h, m).fr);
for (const v of VERBS) { add("verbos", v.inf); for (const t of TENSES) add("frases de verbos", ...examplesFor(v, t.id).filter(Boolean).map((e) => e.fr)); if (v.frase) add("frases de verbos", v.frase[0]); }
const SUBJ = ["subjonctif", "subjpasse", "subjimparfait"];
for (const v of VERBS) for (const t of TENSES) {
  if (t.id === "imperatif") { for (const f of [...(imperatif(v) || []), ...(imperatifNegatif(v) || [])]) if (f) { add("formas:imperatif", f, `${f[0].toUpperCase()}${f.slice(1)} !`); } continue; }
  t.forms(v).forEach((f, i) => f && add("formas:" + t.id, plain(withSubject(i, f, SUBJ.includes(t.id)))));
}
const src = fs.readFileSync("C:/dev/mi-frances-app/src/french/audio/manifest.js", "utf8"), old = new Map([...src.matchAll(/'([0-9a-f]{16})': \[(\d+), (\d+), (\d+)\]/g)].map((m) => [m[1], m.slice(2).map(Number)]));
const by = {}, short = new Map(); let clash = 0;
for (const x of out.values()) { const s = x.k.slice(0, 8); if (short.has(s)) { clash++; console.log("choque", x.t, "|", short.get(s)); } short.set(s, x.t); const g = (by[x.g] ??= { total: 0, faltan: 0, letras: 0 }); g.total++; if (!old.has(x.k)) { g.faltan++; g.letras += x.t.length; } }
console.table(by); console.log("frases", out.size, "grabadas", [...out.keys()].filter((k) => old.has(k)).length, "choques", clash);
fs.mkdirSync("audio", { recursive: true }); fs.writeFileSync("audio/frases.json", JSON.stringify([...out.values()].map((x) => ({ ...x, old: old.get(x.k) }))));
