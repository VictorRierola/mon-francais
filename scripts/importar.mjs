// Convierte el contenido de la app de origen (C:\dev\mi-frances-app, que no se modifica) en src/data/gen/*.json.
// Solo hace falta si cambia el origen. Antes: node fuentes/puente.mjs   Uso: node scripts/importar.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), p = (...x) => path.join(root, ...x);
const F = await import(pathToFileURL(p("fuentes/frances.bundle.mjs")).href);
fs.mkdirSync(p("src/data/gen"), { recursive: true });
const save = (n, d) => { fs.writeFileSync(p("src/data/gen", n + ".json"), "[\n" + d.map((x) => JSON.stringify(x)).join(",\n") + "\n]\n"); console.log(n, d.length, Math.round(JSON.stringify(d).length / 1024) + " KB"); };
const PP = ["je", "tu", "il", "nous", "vous", "ils"];
const cut = (s) => { const m = /^(.*?)\s*\[(.*)\]$/.exec(s.trim()); return m ? [m[1], m[2]] : [s.trim(), ""]; };
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
const right = (q) => [q.correct, ...q.options.filter((o) => o !== q.correct)];
const used = new Set(), uniq = (id) => { let x = id, n = 2; while (used.has(x)) x = `${id}-${n++}`; used.add(x); return x; };

save("vocab", F.vocab.VOCAB.map((v) => {
  const ex = [{ fr: v.ex, es: v.exEs }, ...(v.examples || []).map((e) => ({ fr: e.fr, es: e.es }))].filter((e, i, l) => e.fr && l.findIndex((x) => x.fr === e.fr) === i);
  return { fr: v.fr, es: v.es, ph: v.ph, cat: v.cat, level: v.level, ...(v.emoji ? { emoji: v.emoji } : {}), ex: ex.slice(0, 4).map((e) => [e.fr, e.es]) };
}));
const EXF = { present: "presentEx", compose: "composeEx", imparfait: "imparfaitEx", plusqueparfait: "plusqueparfaitEx", futur: "futurEx", conditionnel: "conditionnelEx", subjonctif: "subjonctifEx" };
save("verbs", F.verbs.VERBS.map((v) => {
  const f = PP.map((x) => cut(v.forms[x] || ""));
  return { inf: v.inf, es: v.es, ph: v.ph, level: v.level, aux: v.aux, pp: v.participle, ppPh: v.participlePh, esPp: v.esParticiple, ...(v.esReflexive ? { esRefl: 1 } : {}), ...(v.futurStem ? { fut: v.futurStem } : {}), pr: f.map((x) => x[0]), prPh: f.map((x) => x[1]), esPr: PP.map((x) => v.esForms?.[x] || ""),
    ex: Object.fromEntries(Object.entries(EXF).map(([k, field]) => [k, PP.map((x) => (v[field]?.[x] ? [v[field][x].fr, v[field][x].es] : null))])) };
}));
// Una lectura guarda palabra a palabra: aquí se juntan y se parten en párrafos cuando francés y español tienen las mismas frases.
const join = (t) => t.map((w) => w[0]).join(" ").replace(/\s+([.,)…])/g, "$1").replace(/\(\s+/g, "(").replace(/ ' /g, "'").replace(/\s+/g, " ").trim();
const sent = (s) => (s.match(/[^.!?…]+[.!?…]+["»”]?(\s+|$)|[^.!?…]+$/g) || [s]).map((x) => x.trim()).filter(Boolean);
save("readings", F.readings.READINGS.map((r) => {
  const fr = join(r.text), es = r.translation, a = sent(fr), b = sent(es);
  const par = a.length === b.length && a.length > 4 ? Array.from({ length: Math.ceil(a.length / 4) }, (_, i) => ({ fr: a.slice(i * 4, i * 4 + 4).join(" "), es: b.slice(i * 4, i * 4 + 4).join(" ") })) : [{ fr, es }];
  return { id: uniq(slug(r.title)), title: r.title, level: r.level, kind: r.length || "corta", resumen: r.subtitle, paragraphs: par, questions: r.questions.map((q) => ({ q: q.q, o: right(q), ...(q.explanation ? { x: q.explanation } : {}) })) };
}));
used.clear();
save("listening", F.listening.LISTENING_DOCS.map((d) => ({ id: uniq(d.id && !/^\d/.test(String(d.id)) ? slug(String(d.id)) : slug(d.title)), level: d.level, title: d.title, type: d.type || "Diálogo", context: d.context || d.subtitle || "", lines: d.lines.map((l) => [l.speaker || "", l.fr, l.es]), questions: d.questions.map((q) => ({ q: q.q, o: right(q), ...(q.explanation ? { x: q.explanation } : {}) })) })));
save("cloze", F.cloze.CLOZE_TEXTS_FR.map((c) => ({ id: c.id, title: c.title, level: c.level, tema: c.tema, text: c.text, gaps: c.gaps.map((g) => ({ options: [g.options[g.correct], ...g.options.filter((_, i) => i !== g.correct)], explanation: g.explanation })) })));
save("videos", F.videos.VIDEOS);
save("orden", F.banks.ORDER_EXERCISES.map((o) => ({ id: o.id, level: o.level, es: o.translationEs, a: o.target, alt: o.acceptedVariants, pieces: o.pieces.map((x) => x.text) })));
save("transformar", F.banks.TRANSFORM_EXERCISES.map((t) => ({ id: t.id, level: t.level, type: t.transformType, base: t.baseFr, es: t.baseEs, ins: t.instruction, a: [t.correctAnswer, ...(t.acceptedVariants || [])] })));
save("tareas", F.delf.DELF_TASKS);
