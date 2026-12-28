/** La ruta A1–C2: estado de cada módulo y lo que viene después. Aquí nada guarda: solo lee el progreso. */
import { LISTENING_BANK } from "../data/listening.js";
import { READINGS } from "../data/readings.js";
import { SCENARIOS } from "../data/scenarios.js";
import { SPEAKING_BANK } from "../data/speaking.js";
import { LEVELS, rank } from "../data/levels.js";
import { VOCAB } from "../data/vocab.js";
import { WRITING_BANK } from "../data/writing.js";
import { ESCRITURA } from "../examenes/data/escritura.js";
import { ESCUCHA } from "../examenes/data/escucha.js";
import { LECTURA } from "../examenes/data/lectura.js";
import { HABLA } from "../examenes/data/habla.js";
import { DAY } from "../logic/dates.js";
import { weakSkills } from "../logic/progress.js";
import { MODULES, MODULE_BY_ID, modulesOf, nextModule } from "./modulos.js";

export { LEVELS, MODULES, MODULE_BY_ID, modulesOf, nextModule };
export const PASS = 0.7;
/** Un módulo aprobado vuelve a repaso pasado este plazo. */
const REVIEW = 30 * DAY;
/** Parte del nivel que abre la evaluación final. */
export const UNLOCK = 0.8;
export const STATE = {
  nuevo: ["Sin empezar", ""], curso: ["En curso", ""], completo: ["Completado", "ok"],
  repaso: ["Para repasar", "sun"], bloqueado: ["Bloqueado", ""],
};
/* Claves en progress.done: mt: explicación, m: práctica, me: evaluación (mejor nota), mf: fecha del último aprobado, nv: evaluación del nivel. */
export function moduleState(p, m) {
  const d = p.done, theory = !!d[`mt:${m.id}`], practice = d[`m:${m.id}`], exam = d[`me:${m.id}`];
  const passed = practice > 0 && exam >= PASS;
  const due = passed && Date.now() - (d[`mf:${m.id}`] || 0) > REVIEW;
  const state = passed ? (due ? "repaso" : "completo") : exam > 0 && exam < PASS ? "repaso" : theory || practice || exam ? "curso" : "nuevo";
  return { theory, practice, exam, passed, due, state };
}
export function levelState(p, level) {
  const mods = modulesOf(level), states = mods.map((m) => moduleState(p, m)), n = states.filter((s) => s.passed).length, total = mods.length;
  const need = Math.ceil(total * UNLOCK), exam = p.done[`nv:${level}`];
  return { level, mods, states, n, total, pct: Math.floor((n / total) * 100), need, open: n >= need || exam > 0, exam, passed: exam >= PASS };
}
/** Nivel actual: el elegido, o el siguiente cuando ya se ha aprobado su evaluación final. */
export function currentLevel(p) {
  let i = Math.max(0, rank(p.settings.level || "A1"));
  while (i < LEVELS.length - 1 && levelState(p, LEVELS[i]).passed) i++;
  return LEVELS[i];
}
export function currentModule(p) {
  const from = modulesOf(currentLevel(p));
  const open = (l) => l.find((m) => !moduleState(p, m).passed);
  return open(from) || open(MODULES.slice(MODULES.indexOf(from[0]))) || open(MODULES) || null;
}
export const toReview = (p) => MODULES.filter((m) => moduleState(p, m).state === "repaso");
/** Habilidades flojas con el módulo que las trabaja, del nivel más cercano al de la persona. */
export function weakModules(p) {
  const at = rank(currentLevel(p));
  return weakSkills(p).map((s) => {
    const all = MODULES.filter((m) => m.skill === s.id).sort((a, b) => Math.abs(rank(a.level) - at) - Math.abs(rank(b.level) - at));
    return all[0] && { skill: s, m: all[0] };
  }).filter(Boolean);
}

/* ---------- lo que cada módulo usa del resto de la app ---------- */
const pool = (level, ...lists) => lists.flatMap(([items, href, key]) => items.filter((x) => x.level === level).map((x) => ({ id: x.id, title: x.title || x.task, es: key === "t", href: [...href, x.id], key: `${key}:${x.id}` })));
const POOLS = Object.fromEntries(LEVELS.map((l) => [l, {
  leer: pool(l, [READINGS, ["biblioteca", "lecturas"], "rd"], [LECTURA, ["examenes", "lectura"], "ex"]),
  escuchar: pool(l, [LISTENING_BANK, ["practicar", "escucha"], "li"], [ESCUCHA, ["examenes", "escucha"], "ex"]),
  escribir: pool(l, [WRITING_BANK, ["practicar", "escritura"], "wr"], [ESCRITURA, ["examenes", "escritura"], "ex"]),
  hablar: pool(l, [SCENARIOS, ["practicar", "conversaciones"], "t"], [SPEAKING_BANK, ["practicar", "habla"], "sp"], [HABLA, ["examenes", "habla"], "ex"]),
}]));
export const SKILLS4 = [["leer", "Leer"], ["escuchar", "Escuchar"], ["escribir", "Escribir"], ["hablar", "Hablar"]];
/** Una actividad de cada destreza, repartidas para que el nivel entero pase por todas. */
export function applyOf(m) {
  const i = modulesOf(m.level).indexOf(m);
  return SKILLS4.map(([k, label]) => { const l = POOLS[m.level][k]; return { label, ...l[i % l.length] }; });
}

/** Hasta 12 palabras del módulo: las suyas propias y, después, las de sus categorías, primero las del nivel. */
export function wordsOf(m) {
  const each = Math.ceil((12 - Math.min(m.words.length, 12)) / Math.max(1, m.cats.length));
  // Los módulos que comparten categoría empiezan en puntos distintos de ella.
  const fromCats = m.cats.flatMap((c) => {
    const l = VOCAB.filter((v) => v.cat === c && rank(v.level) <= rank(m.level)).sort((a, b) => rank(b.level) - rank(a.level)), same = l.filter((v) => v.level === l[0].level);
    const users = MODULES.filter((x) => x.level === m.level && x.cats.includes(c)), at = (users.indexOf(m) * each) % same.length;
    return [...same.slice(at), ...same.slice(0, at), ...l.slice(same.length)].slice(0, each);
  });
  const seen = new Set();
  return [...m.words, ...fromCats].filter((w) => !seen.has(w.fr) && seen.add(w.fr)).slice(0, Math.max(12, m.words.length));
}

/** Evaluación del nivel: preguntas de módulos distintos, más una lectura y una escucha. */
export function levelExam(level, mix, pick) {
  const mods = mix(modulesOf(level)), used = new Set(), items = [];
  for (let round = 0; items.length < 20 && round < 3; round++) for (const m of mods) {
    if (items.length >= 20) break;
    const free = m.prueba.filter((b) => !used.has(b));
    if (!free.length) continue;
    const b = pick(free); used.add(b); items.push({ b, m });
  }
  return { items, read: pick(LECTURA.filter((a) => a.level === level)), listen: pick(ESCUCHA.filter((a) => a.level === level)) };
}

/** Lo que se espera en cada nivel, resumido con palabras nuestras a partir del Marco Común Europeo (MCER). */
export const AIMS = {
  A1: ["Presentarte y hablar de la familia, la casa y la rutina", "Entender frases cortas y hacer preguntas simples", "Escribir una nota o rellenar un formulario"],
  A2: ["Contar lo que has hecho y hacer planes", "Resolver compras, viajes y salud del día a día", "Escribir mensajes y relatos cortos"],
  B1: ["Contar experiencias y explicar opiniones", "Hablar de deseos, dudas y condiciones", "Escribir correos y textos enlazados sobre temas conocidos"],
  B2: ["Argumentar y defender un punto de vista", "Entender noticias, informes y conversaciones entre nativos", "Escribir textos claros, con matices"],
  C1: ["Expresarte con fluidez y en el registro adecuado", "Entender textos largos y lo que queda implícito", "Resumir, sintetizar y estructurar textos complejos"],
  C2: ["Percibir matices finos, ironía y alusiones", "Reformular y mediar entre personas y textos", "Escribir ensayos y hablar en público con precisión"],
};
