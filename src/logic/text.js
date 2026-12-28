/** Comparación de respuestas escritas en francés. */
export const stripAccents = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/Œ/g, "Oe").replace(/æ/g, "ae");
export const clean = (s) => s.toLowerCase().normalize("NFC").replace(/œ/g, "oe").replace(/[¿?¡!.,;:«»"“”…()]/g, " ").replace(/[-–‑]/g, " ").replace(/\s*[’'`´]\s*/g, "'").replace(/\s+/g, " ").trim();
const soft = (s) => clean(s).replace(/'/g, "");

const ARTICLE = /^(le |la |les |l'|un |une |des |du )/;
const FEM = [[/^ère$/, /er$/, "ère"], [/^euse$/, /eu[xr]$/, "euse"], [/^trice$/, /teur$/, "trice"], [/^ive$/, /if$/, "ive"], [/^ouse$/, /oux$/, "ouse"], [/^ète$/, /et$/, "ète"], [/^ienne$/, /ien$/, "ienne"]];
const join = (a, b) => { b = b.replace(/^-/, ""); for (const [s, end, to] of FEM) if (s.test(b) && end.test(a)) return a.replace(end, to); return b; };
/** "le/la cuisinier/ère" → ["le cuisinier", "la cuisinière"]; sin barra devuelve la entrada. */
export function variants(entry) {
  const base = entry.replace(/\s\([^)]*\)/g, " ").replace(/\.\.\.|…/g, " ").replace(/\s+/g, " ").trim();
  return [...new Set(base.split(" / ").flatMap((part) => [0, 1].map((g) => part.split(" ").map((tok) => {
    let m = tok.match(/^(.+)\(-(\p{L}+)\)$/u);
    if (m) return g ? join(m[1], m[2]) : m[1];
    tok = tok.replace(/\((\p{L}+)\)/gu, (_, x) => (g ? x : ""));
    m = tok.match(/^(\p{L}+)\/(\p{L}+)$/u);
    return m ? (g ? join(m[1], m[2]) : m[1]) : tok;
  }).join(" "))))];
}
/** Formas aceptadas al escribir: todas las variantes, con o sin artículo. */
export function vocabAnswers(entry) {
  const all = variants(entry);
  return [...new Set(all.flatMap((a) => { const c = clean(a), b = c.replace(ARTICLE, ""); return b !== c && b.split(" ").length === 1 ? [c, b] : [c]; }).concat(clean(entry)))].filter(Boolean); // la solución copiada tal cual también vale
}
/** Lo que lee la voz: sin marcas de gramática. " / " separa piezas que suenan una tras otra. */
export const spoken = (text) => text;

/** "ok" · "accent" (solo falta el acento) · "no". */
export function checkTyped(value, accepted) {
  const v = soft(value), list = accepted.map(soft);
  if (list.includes(v)) return "ok";
  const bare = stripAccents(v);
  return list.some((a) => stripAccents(a) === bare) ? "accent" : "no";
}

const shuffleOnce = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const shuffle = (list) => shuffleOnce([...list]);
export const sample = (list, n) => shuffle(list).slice(0, n);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** Cambia la primera aparición exacta de `form` por un hueco; null si no aparece como palabra entera. */
export function blank(sentence, form) {
  const esc = form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = sentence.match(new RegExp(`(^|[^\\p{L}])(${esc})(?=$|[^\\p{L}])`, "iu"));
  if (!m) return null;
  const at = m.index + m[1].length;
  return { text: `${sentence.slice(0, at)}___${sentence.slice(at + m[2].length)}`, found: m[2] };
}

/* ---------- comparar lo que se ha dicho con lo que había que decir ---------- */
function distance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const row = [i]; for (let j = 1; j <= b.length; j++) row[j] = a[i - 1] === b[j - 1] ? prev[j - 1] : 1 + Math.min(prev[j], row[j - 1], prev[j - 1]); prev = row; }
  return prev[b.length];
}
export function similarity(a, b) { const x = stripAccents(soft(a)), y = stripAccents(soft(b)); return x.length || y.length ? 1 - distance(x, y) / Math.max(x.length, y.length) : 1; }
/** Palabras de la frase que el reconocimiento no ha encontrado, en orden. */
export function missedWords(target, heard) {
  const h = stripAccents(clean(heard)).split(/[ ']/);
  return clean(target).split(/[ ']/).filter((w) => { const at = h.indexOf(stripAccents(w)); if (at < 0) return w.length > 1; h.splice(at, 1); return false; });
}
