// Compara cada forma del conjugador con el léxico Lefff (paquete french-verbs-lefff, solo para pruebas).
import esbuild from "esbuild"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath, pathToFileURL } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), out = path.join(root, "work/verbos.mjs");
await esbuild.build({ stdin: { contents: 'export * from "./src/logic/conjugation.js"; export * from "./src/data/verbs.js";', resolveDir: root }, bundle: true, format: "esm", outfile: out, logLevel: "error" });
const { VERBS, FORMS, bare, participePresent, imperatif, isPron, spellings } = await import(pathToFileURL(out).href);
const require = createRequire(import.meta.url), L = require("french-verbs-lefff/dist/conjugations.json");
const T = { P: "present", I: "imparfait", F: "futur", C: "conditionnel", S: "subjonctif", J: "passesimple", T: "subjimparfait" };
/** Dobles formas admitidas: elegimos je paie (no paye), je m'assieds (no assois), je peux (no puis), il se tait, résolu. */
const DOBLE = /^(payer|essayer|étayer|s'asseoir|pouvoir present 1|se taire present 3|résoudre participio)/;
let n = 0, missing = [], bad = [];
for (const v of VERBS) {
  const [b, ...rest] = bare(v.inf).split(" "), tail = rest.length ? " " + rest.join(" ") : "", x = L[b];
  if (!x) { missing.push(b); continue; }
  const clean = (f, i) => f && f.replace(isPron(v) ? (i === 3 ? /^nous / : i === 4 ? /^vous / : /^(me|te|se) |^[mts]'/) : /^$/, "").replace(tail, "");
  for (const k in T) { const f = FORMS[T[k]](v); for (let i = 0; i < 6; i++) { const w = x[k]?.[i], m = clean(f[i], i); if (!m) continue; n++; if (w && w !== "NA" && m !== w) bad.push(`${v.inf} ${T[k]} ${i + 1}: ${m} / ${w}`); else if (!w || w === "NA") missing.push(`${v.inf} ${T[k]}${i + 1}`); } }
  const g = x.G?.[0], p = x.K?.[0], y = x.Y, im = imperatif(v);
  n += 2; if (g && participePresent(v).replace(/^se |^s'/, "").replace(tail, "") !== g && participePresent(v)) bad.push(`${v.inf} part. presente: ${participePresent(v)} / ${g}`);
  if (p && v.pp.replace(tail, "") !== p) bad.push(`${v.inf} participio: ${v.pp} / ${p}`);
  if (im && y) [1, 3, 4].forEach((i, k) => { const w = y[i]; n++; const m = im[k].replace(tail, "").replace(/-(toi|nous|vous)$/, ""); if (w && w !== "NA" && w !== m) bad.push(`${v.inf} imperativo ${k}: ${m} / ${w}`); });
}
let ex = 0, noex = [];
for (const v of VERBS) for (const t in v.ex || {}) v.ex[t].forEach((e, i) => { if (!e) return; ex++; const f = FORMS[t](v)[i], s = e[0].toLowerCase().normalize("NFC"); if (!spellings(f).some((q) => s.includes(q.toLowerCase()))) noex.push(`${v.inf} ${t} ${i + 1}: ${f} // ${e[0]}`); });
console.log(`${VERBS.length} verbos, ${n} formas comparadas, ${bad.length} diferencias; sin dato en Lefff: ${missing.length}`);
const dobles = bad.filter((b) => DOBLE.test(b)); bad = bad.filter((b) => !DOBLE.test(b)); console.log(`dobles formas admitidas: ${dobles.length}; errores: ${bad.length}`);
bad.forEach((b) => console.log("  " + b)); if (process.argv.includes("--todo")) console.log(missing.join("; "), "\n" + noex.join("\n"));
console.log(`${ex} frases de ejemplo; en ${noex.length} la forma no aparece seguida (negación, pronombres o adverbios)`);
process.exit(bad.length ? 1 : 0);
