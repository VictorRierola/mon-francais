import ORDEN from "../data/gen/orden.json";
import TRANSFORMAR from "../data/gen/transformar.json";
import { ORDEN_ES, ORDEN_EXTRA, ORDEN_X } from "../data/orden-extra.js";
import { NIVEL } from "../data/nivel.js";
import { SKILL_BY_ID } from "../data/skills.js";
import { LEVELS, rank } from "../data/levels.js";
import { VERBS } from "../data/verbs.js";
import { VOCAB } from "../data/vocab.js";
import { inSpanish } from "../ruta/lector.js";
import { MODULES, MODULE_BY_ID } from "../ruta/modulos.js";
import { currentModule } from "../ruta/recorrido.js";
import { dueKeys, knownWords, weakSkills } from "./progress.js";
import { PERSONS, TENSES, TENSE_BY_ID, examplesFor, imperatif, imperatifNegatif, isPron, plain, spellings, withSubject } from "./tenses.js";
import { blank, clean, pick, sample, shuffle, stripAccents, vocabAnswers } from "./text.js";

/* Un ejercicio listo para el Player:
 * { uid, kind: intro|choice|type|order|dictation|listen, key, skills, topic, prompt, q, qLang, hint,
 *   options, answer, accept, strict, say, full:{fr,es}, x } */
/** La práctica de los módulos, más frases para ordenar y transformar. La evaluación (prueba) nunca entra aquí. */
export const DRILLS = [
  ...MODULES.flatMap((m) => m.practica.map((b, i) => ({ id: `${m.id}.${i}`, level: m.level, skill: m.skill, topic: m.id, type: b.t === "mc" ? "choice" : "type", q: b.q, o: b.o, a: b.a, strict: b.strict, x: b.x }))),
  ...[...ORDEN, ...ORDEN_EXTRA].map((d) => ({ ...d, es: d.es || ORDEN_ES[d.id], x: d.x || ORDEN_X[d.id], type: "order", skill: d.skill || "sintaxis" })),
  ...TRANSFORMAR.map((d) => ({ id: d.id, level: d.level, skill: d.type.includes("pc") ? "passe-compose" : "negacion", type: "type", i: d.ins, q: d.base, a: d.a, x: `En español: ${d.es}` })),
];
const DRILL_BY_ID = Object.fromEntries(DRILLS.map((d) => [d.id, d]));
const WORD = Object.fromEntries(VOCAB.map((v) => [v.fr, v]));
const VERB = Object.fromEntries(VERBS.map((v) => [v.inf, v]));
const BY_CAT = {};
VOCAB.forEach((v) => (BY_CAT[v.cat] ??= []).push(v));
export const upTo = (list, level) => list.filter((x) => rank(x.level) <= rank(level));
let n = 0;
const uid = () => `i${++n}`;

/* ---------- palabras ---------- */
/** Tres distractores de la misma categoría, sin traducción ni forma repetida. */
function rivals(v, field) {
  const seen = new Set([v.fr.toLowerCase(), v.es.toLowerCase()]);
  const out = [];
  const near = BY_CAT[v.cat].filter((w) => Math.abs(rank(w.level) - rank(v.level)) <= 1);
  for (const w of [...shuffle(near), ...shuffle(BY_CAT[v.cat]), ...sample(VOCAB, 30)]) {
    const key = w[field].toLowerCase();
    if (seen.has(key) || seen.has(w.es.toLowerCase()) || seen.has(w.fr.toLowerCase())) continue;
    seen.add(key); seen.add(w.es.toLowerCase()); seen.add(w.fr.toLowerCase());
    out.push(w[field]);
    if (out.length === 3) break;
  }
  return out;
}
const wordBase = (v) => ({ uid: uid(), key: "v:" + v.fr, skills: ["lexico-tematico"], say: v.fr, full: { fr: v.fr, es: v.es }, example: v.ex ? { fr: v.ex, es: v.exEs } : null });
const typeable = (v) => { if (v.fr.includes(" / ")) return false; const a = vocabAnswers(v.fr); return a[0].split(" ").length <= 3 && a[0].length <= 24 && !/\d/.test(a[0]); };
const wordGap = (v) => { for (const a of [v.fr, ...vocabAnswers(v.fr).filter((x) => x.length > 2)]) { const b = v.ex && blank(v.ex, a); if (b && b.text.replace(/[_\s.!?]/g, "").length > 4) return b; } return null; };

export const wordItem = {
  intro: (v) => ({ ...wordBase(v), kind: "intro", prompt: "Palabra nueva" }),
  fr2es: (v) => ({ ...wordBase(v), kind: "choice", prompt: "¿Qué quiere decir?", q: v.fr, qLang: "fr", options: shuffle([v.es, ...rivals(v, "es")]), answer: v.es, optLang: "es" }),
  es2fr: (v) => ({ ...wordBase(v), kind: "choice", prompt: "¿Cómo se dice en francés?", q: v.es, qLang: "es", options: shuffle([v.fr, ...rivals(v, "fr")]), answer: v.fr, optLang: "fr" }),
  listen: (v) => ({ ...wordBase(v), kind: "listen", skills: ["lexico-tematico"], prompt: "Escucha y elige el significado", options: shuffle([v.es, ...rivals(v, "es")]), answer: v.es, optLang: "es" }),
  type: (v) => ({ ...wordBase(v), kind: "type", prompt: "Escribe en francés", q: v.es, qLang: "es", answer: v.fr, accept: vocabAnswers(v.fr) }),
  dictation: (v) => ({ ...wordBase(v), kind: "dictation", skills: ["ortografia"], prompt: "Escribe lo que oyes", answer: v.fr, accept: vocabAnswers(v.fr) }),
  gap: (v) => {
    const b = wordGap(v);
    return { ...wordBase(v), kind: "type", prompt: "Completa con la palabra que falta", q: b.text, qLang: "fr", hint: v.exEs, answer: b.found, accept: [b.found], say: v.ex, full: { fr: v.ex, es: v.exEs }, example: null };
  },
};
/** "animal" = "animal": reconocerla no demuestra nada; oírla o completar una frase, sí. */
const twin = (v) => { const bare = (s) => clean(stripAccents(s.toLowerCase())).replace(/^(el |la |los |las |le |les |l'|un |une )/, ""); return bare(v.fr) === bare(v.es); };
/** Cuanto más firme está la palabra, más se produce en lugar de reconocer. */
function wordFor(v, reps, audio = true) {
  const kinds = reps <= 0 ? ["fr2es", "fr2es", audio ? "listen" : "es2fr"] : reps === 1 ? ["es2fr", audio ? "listen" : "es2fr", "gap"] : ["type", "gap", audio ? "dictation" : "type", "es2fr"];
  let k = pick(kinds);
  if (twin(v) && (k === "fr2es" || k === "es2fr")) k = wordGap(v) ? "gap" : audio ? "listen" : k;
  if (k === "gap" && !wordGap(v)) k = reps > 1 ? "type" : "es2fr";
  if ((k === "type" || k === "dictation") && !typeable(v)) k = "es2fr";
  if (k === "dictation" && v.fr.includes("/")) k = "type"; // dos formas: se oye una lista, no una palabra
  return wordItem[k](v);
}
export function newWords(progress, level, count, cats) {
  const known = knownWords(progress);
  const fresh = VOCAB.filter((v) => !known.has(v.fr) && !progress.srs["v:" + v.fr] && rank(v.level) <= rank(level) && (!cats || cats.includes(v.cat)));
  const byLevel = shuffle(fresh).sort((a, b) => rank(b.level) - rank(a.level));
  return byLevel.slice(0, count);
}

/* ---------- verbos ---------- */
const SUBJ = new Set(["subjonctif", "subjpasse", "subjimparfait"]);
/** Una frase real con la forma en hueco; si el verbo no tiene frase en ese tiempo, el pronombre y el hueco. */
export function verbItem(v, tenseId, { typed = Math.random() < 0.6 } = {}) {
  const t = TENSE_BY_ID[tenseId], base = { uid: uid(), key: "b:" + v.inf, skills: [t.skill], strict: true, topic: t.topic };
  if (tenseId === "imperatif") {
    const aff = imperatif(v), neg = imperatifNegatif(v);
    if (!aff) return null;
    const i = pick([0, 1, 2]), no = Math.random() < 0.35, form = (no ? neg : aff)[i], who = ["tu", "nous", "vous"][i];
    return finish(base, v, t, who, { text: "___ !", found: form }, { fr: `${form[0].toUpperCase()}${form.slice(1)} !`, es: "" }, [...aff, ...neg].filter((f) => f !== form), typed,
      no ? `Orden negativa: el verbo va entre ne y pas${isPron(v) ? ", con el pronombre delante" : ""}.` : isPron(v) ? "Orden afirmativa: el pronombre va detrás, con guion." : "Orden: el presente sin pronombre. Los verbos en -er pierden la s de tu.", no ? "en negativo" : "");
  }
  const forms = t.forms(v), ex = examplesFor(v, tenseId);
  for (const i of shuffle([0, 1, 2, 3, 4, 5])) {
    if (!forms[i]) continue;
    let b = null, pair = ex[i];
    if (pair) for (const f of spellings(forms[i])) if ((b = blank(pair.fr, f))) break;
    if (ex.length && !b) continue;
    if (!b) { // sin frase: "que nous ___"
      const full = plain(withSubject(i, forms[i], SUBJ.has(tenseId))), f = plain(forms[i]);
      if (!full.endsWith(f)) continue;
      b = { text: `${full.slice(0, -f.length)}___`, found: f }; pair = { fr: full, es: "" };
      base.accept = spellings(forms[i]);
    }
    const alt = TENSES.filter((x) => x.forms && x.id !== tenseId && rank(x.level) <= rank("B1")).map((x) => plain(x.forms(v)[i]));
    const wrong = [...shuffle(forms.filter((f, j) => f && j !== i).map(plain)).slice(0, 2), ...shuffle(alt)];
    return finish(base, v, t, PERSONS[i], b, pair, wrong, typed, `${t.label} de ${v.inf}, ${PERSONS[i]}: ${forms[i]}.`);
  }
  return null;
}
function finish(base, v, t, person, b, pair, wrong, typed, x, extra = "") {
  const common = { ...base, q: b.text, qLang: "fr", answer: b.found, say: pair.fr, full: { fr: pair.fr, es: pair.es }, note: pair.es, x };
  const hint = [v.inf, t.label.toLowerCase(), extra].filter(Boolean).join(", ");
  if (typed) return { ...common, kind: "type", prompt: "Conjuga el verbo", hint: `${hint}, ${person}`, accept: base.accept || [b.found] };
  const opts = [...new Set(wrong.filter((w) => w && w.toLowerCase() !== b.found.toLowerCase()))].slice(0, 3);
  const cap = /^\p{Lu}/u.test(b.found), fix = (s) => (cap ? s[0].toUpperCase() + s.slice(1) : s);
  return { ...common, kind: "choice", prompt: "Elige la forma correcta", hint: b.text === "___ !" ? `${hint}, ${person}` : hint, options: shuffle([b.found, ...opts.map(fix)]), optLang: "fr" };
}

/* ---------- gramática ---------- */
export function drillItem(d) {
  const base = { uid: uid(), key: `gd:${d.id}`, skills: [d.skill], topic: d.topic, x: d.x };
  if (d.type === "order") return { ...base, kind: "order", prompt: "Ordena la frase en francés", q: d.es, qLang: "es", answer: d.a, accept: [d.a, ...(d.alt || [])], say: d.a, full: { fr: d.a, es: d.es } };
  const es = inSpanish(d.q), gaps = (d.q.match(/___/g) || []).length, answer = (d.o || d.a)[0];
  let full = null;
  if (gaps && !es) {
    const parts = gaps === 1 ? [answer] : answer.split(/\s*,\s*| \/ /);
    // El hueco de elisión: "J'___" o "___'ami" se pega sin espacio; "Ø" es no poner nada.
    if (parts.length === gaps) { let i = 0; full = { fr: d.q.replace(/___/g, () => (parts[i] === "Ø" ? (i++, "") : parts[i++])).replace(/\s*\((?!e\)|s\))[^)]*\)/g, "").replace(/' /g, "'").replace(/\s+/g, " ").trim() }; }
  }
  const say = full?.fr;
  if (d.type === "type") return { ...base, kind: "type", strict: !!d.strict, prompt: d.i || (gaps ? "Completa la frase" : "Escribe la respuesta"), q: d.q, qLang: es ? "es" : "fr", answer, accept: d.a, full, say };
  return { ...base, kind: "choice", prompt: gaps ? "Completa la frase" : "Elige la mejor respuesta", q: d.q, qLang: es ? "es" : "fr", options: shuffle(d.o), answer, optLang: /signific|quiere decir|Por qué|Cuándo se/.test(d.q) ? "es" : "fr", full, say };
}
/** Ejercicios de una habilidad: primero los que toca repasar, luego los nuevos y al final los más antiguos. */
export function drillsFor(progress, skill, level, count) {
  const now = Date.now();
  const all = DRILLS.filter((d) => d.skill === skill);
  const pool = upTo(all, level).length >= 2 ? upTo(all, level) : all;
  const score = (d) => { const s = progress.srs["gd:" + d.id]; return !s ? 1 : s.due <= now ? 0 : 2 + s.due / 1e13; };
  return shuffle(pool).sort((a, b) => score(a) - score(b)).slice(0, count).map(drillItem);
}

/* ---------- montar sesiones ---------- */
const TENSE_FOR_SKILL = {};
TENSES.forEach((t) => (TENSE_FOR_SKILL[t.skill] ??= []).push(t.id));

function fromKey(key, progress, opt) {
  const [kind, id] = [key.slice(0, key.indexOf(":")), key.slice(key.indexOf(":") + 1)];
  if (kind === "v" && WORD[id]) return wordFor(WORD[id], progress.srs[key].reps, opt.audio);
  if (kind === "b" && VERB[id]) {
    const ok = TENSES.filter((t) => rank(t.level) <= rank(opt.level));
    return verbItem(VERB[id], pick(ok).id, opt) || verbItem(VERB[id], "present", opt);
  }
  if (kind === "gd" && DRILL_BY_ID[id]) return drillItem(DRILL_BY_ID[id]);
  return null;
}
export const reviewCount = (progress) => dueKeys(progress.srs).filter((k) => {
  const id = k.slice(k.indexOf(":") + 1);
  return k.startsWith("v:") ? WORD[id] : k.startsWith("b:") ? VERB[id] : k.startsWith("gd:") && DRILL_BY_ID[id];
}).length;

/** Mezcla tipos: evita dos seguidos iguales y deja cada palabra nueva antes de su pregunta. */
function interleave(items) {
  const rest = shuffle(items);
  const out = [];
  while (rest.length) {
    const last = out[out.length - 1];
    let i = rest.findIndex((x) => !last || (x.kind !== last.kind && x.skills[0] !== last.skills[0]));
    if (i < 0) i = rest.findIndex((x) => x.key !== last.key);
    out.push(...rest.splice(Math.max(i, 0), 1));
  }
  return out;
}
function withNewWords(core, words, opt) {
  const out = [...core];
  words.forEach((v, i) => {
    const at = Math.min(out.length, i * 3);
    out.splice(at, 0, wordItem.intro(v));
    out.splice(Math.min(out.length, at + 3), 0, wordFor(v, 0, opt.audio));
  });
  return out;
}
const compact = (l) => l.filter(Boolean);
const uniqueKeys = (l) => { const s = new Set(); return l.filter((x) => !s.has(x.key) && s.add(x.key)); };

export function verbSet(progress, tenseId, verbs, count, opt) {
  const list = shuffle(verbs);
  const out = [];
  for (let round = 0; out.length < count && round < 3; round++) {
    for (const v of list) { if (out.length >= count) break; const it = verbItem(v, tenseId, { ...opt, typed: opt.typed }); if (it && !out.some((o) => o.q === it.q)) out.push(it); }
  }
  return out;
}

/** El verbo del módulo, en el tiempo que ese módulo trabaja (o en presente). */
const tenseOf = (m) => (TENSES.find((t) => t.topic === m.id) || TENSES.find((t) => t.skill === m.skill && rank(t.level) <= rank(m.level)) || TENSES[0]).id;
const verbsOf = (m) => m.verbs.map((i) => VERB[i]).filter(Boolean);
/** focus: { type: daily|review|module|skill|tense|cat|dictation|order|weak, ... } */
export function buildSession(progress, focus, { audio = true } = {}) {
  const level = progress.settings.level || "A1";
  const opt = { level, audio };
  const verbsUp = (l) => upTo(VERBS, l);
  switch (focus.type) {
    case "review": {
      const keys = shuffle(dueKeys(progress.srs)).sort((a, b) => progress.srs[a].due - progress.srs[b].due);
      return interleave(compact(keys.map((k) => fromKey(k, progress, opt))).slice(0, 15));
    }
    case "module": {
      const m = MODULE_BY_ID[focus.module], own = shuffle(DRILLS.filter((d) => d.topic === m.id)).slice(0, 6).map(drillItem);
      const verbs = verbSet(progress, tenseOf(m), verbsOf(m), 3, opt), words = m.cats.length ? newWords(progress, m.level, 3, m.cats) : [];
      return withNewWords(interleave(uniqueKeys([...own, ...verbs])), words, opt);
    }
    case "skill": {
      const drills = drillsFor(progress, focus.skill, focus.level || level, 10);
      const tense = TENSE_FOR_SKILL[focus.skill];
      const verbs = tense ? tense.flatMap((id) => verbSet(progress, id, verbsUp(level), Math.ceil((12 - drills.length) / tense.length), opt)) : [];
      return interleave([...drills, ...verbs].slice(0, 12));
    }
    case "tense": {
      const pool = focus.verb ? [VERB[focus.verb]] : verbsUp(focus.level || level);
      return verbSet(progress, focus.tense, pool, focus.verb ? 5 : 12, { ...opt, typed: focus.typed });
    }
    case "cat": {
      const pool = BY_CAT[focus.cat] || [];
      const seen = pool.filter((v) => progress.srs["v:" + v.fr]);
      const words = newWords(progress, level, 5, [focus.cat]);
      const more = words.length ? words : shuffle(pool).slice(0, 5);
      const old = shuffle(seen).sort((a, b) => progress.srs["v:" + a.fr].due - progress.srs["v:" + b.fr].due).slice(0, words.length ? 5 : 10);
      const core = interleave(uniqueKeys([...old, ...(words.length ? [] : more)].map((v) => wordFor(v, progress.srs["v:" + v.fr]?.reps ?? 0, audio))));
      return withNewWords(core, words, opt);
    }
    case "dictation": return sample(upTo(VOCAB, level).filter((v) => typeable(v) && !v.fr.includes("/")), 60)
      .sort((a, b) => rank(b.level) - rank(a.level)).slice(0, 10).map((v) => wordItem.dictation(v));
    case "order": {
      const all = DRILLS.filter((d) => d.type === "order");
      const pool = upTo(all, level);
      return shuffle(pool.length >= 8 ? pool : all).slice(0, 8).map(drillItem);
    }
    case "weak": {
      const weak = weakSkills(progress).filter((s) => DRILLS.some((d) => d.skill === s.id)).slice(0, 4);
      return interleave(uniqueKeys(weak.flatMap((s) => drillsFor(progress, s.id, level, Math.ceil(12 / weak.length)))));
    }
    default: {
      const due = shuffle(dueKeys(progress.srs)).sort((a, b) => progress.srs[a].due - progress.srs[b].due);
      const review = compact(due.map((k) => fromKey(k, progress, opt))).slice(0, 7);
      const m = currentModule(progress) || MODULES[0], weak = weakSkills(progress).slice(0, 2).map((s) => s.id);
      // El módulo por el que va la persona, sus puntos flojos y algo del nivel.
      const drills = shuffle(DRILLS.filter((d) => d.topic === m.id)).slice(0, 2).map(drillItem);
      for (const s of new Set([...weak, ...shuffle(levelSkills(level))])) { if (drills.length + review.length >= 10) break; drills.push(...drillsFor(progress, s, level, 1)); }
      const vs = verbsOf(m), verbs = compact([verbItem(vs.length ? pick(vs) : pick(verbsUp(level)), tenseOf(m), opt)]);
      const words = newWords(progress, level, review.length > 6 ? 2 : 3, m.cats);
      return withNewWords(interleave(uniqueKeys([...review, ...drills, ...verbs])), words.length ? words : newWords(progress, level, 2), opt);
    }
  }
}
export const levelSkills = (level) => [...new Set(DRILLS.filter((d) => rank(d.level) <= rank(level) && rank(d.level) >= rank(level) - 1).map((d) => d.skill))].filter((s) => SKILL_BY_ID[s]);

/** Prueba rápida: sin pistas ni palabras nuevas, solo respuestas objetivas. */
export function buildExam(level) {
  const exact = shuffle(DRILLS.filter((d) => d.level === level && d.type === "choice")), seen = {};
  const spread = exact.filter((d) => (seen[d.skill] = (seen[d.skill] || 0) + 1) <= 2).slice(0, 8).map(drillItem);
  const words = sample(VOCAB.filter((v) => v.level === level && !twin(v)), 4).map((v) => wordItem.es2fr(v));
  const t = TENSES.filter((x) => rank(x.level) <= rank(level) && rank(x.level) <= rank("B1") && x.id !== "imperatif");
  const verbs = compact(sample(upTo(VERBS, level).filter((v) => !v.extra), 6).map((v) => verbItem(v, pick(t).id, { typed: false }))).slice(0, 3);
  return shuffle([...spread, ...words, ...verbs]);
}
const LABEL = { leer: "Lee y responde", oir: "Escucha y responde", uso: "Elige lo que se dice en esta situación" };
/** Prueba de nivel: por nivel, dos de gramática, una de verbo, una de vocabulario, lectura, escucha (si hay voz) y uso práctico. */
export function buildPlacement(audio = true) {
  return LEVELS.map((level) => {
    const ds = shuffle(DRILLS.filter((d) => d.level === level && d.type === "choice" && !inSpanish(d.q))), used = new Set();
    const g = ds.filter((d) => !used.has(d.skill) && used.add(d.skill)).slice(0, 2).map(drillItem);
    const tenses = TENSES.filter((t) => t.level === (rank(level) > rank("B1") ? "B1" : level) && t.id !== "imperatif");
    const verb = compact(sample(upTo(VERBS, level).filter((v) => !v.extra), 8).map((v) => verbItem(v, pick(tenses).id, { typed: false }))).slice(0, 1);
    const more = NIVEL[level].filter((x) => audio || x.kind !== "oir").map((x) => ({ prompt: LABEL[x.kind], text: x.kind === "leer" ? x.text : null, heard: x.kind === "oir" ? x.text : null, q: x.q, qLang: "es", options: shuffle(x.o), answer: x.o[0], optLang: x.kind === "uso" ? "fr" : "es" }));
    return { level, items: [...g, wordItem.es2fr(pick(VOCAB.filter((v) => v.level === level && typeable(v) && !twin(v)))), ...verb, ...more] };
  });
}
