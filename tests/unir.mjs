// Pruebas de la unión del progreso entre aparatos. Uso: node scripts/correr.mjs tests/unir.mjs
import { emptyProgress, migrate } from "../src/logic/progress.js"; import { countersOf, hasStudy, merge } from "../src/cloud/merge.js"; import { DAY } from "../src/logic/dates.js";
let bad = 0; const eq = (a, b, m) => { const ok = JSON.stringify(a) === JSON.stringify(b); console.log((ok ? "ok    " : "FALLO ") + m + (ok ? "" : ` ${JSON.stringify(a)} != ${JSON.stringify(b)}`)); if (!ok) bad++; };
const P = (o) => migrate({ ...emptyProgress(), ...o }); const T = Date.now();
const base = P({ exercises: { correct: 8, total: 10 }, xp: 50, activity: { "2026-12-01": 10 } });
const a = P({ ...base, exercises: { correct: 11, total: 15 }, xp: 70, activity: { "2026-12-01": 10, "2026-12-02": 5 }, learnedVocab: ["le chat"] });
const b = P({ ...base, exercises: { correct: 10, total: 13 }, xp: 60, activity: { "2026-12-01": 11, "2026-12-02": 2 }, learnedVocab: ["la maison"], done: { "t:presentarse": 1 } });
const m = merge(a, b, countersOf(base));
eq(m.exercises, { correct: 13, total: 18 }, "dos aparatos: las respuestas se suman una sola vez"); eq(m.xp, 80, "puntos"); eq(m.activity, { "2026-12-01": 11, "2026-12-02": 7 }, "actividad por día");
eq(m.learnedVocab, ["le chat", "la maison"], "palabras de los dos lados"); eq(m.done, { "t:presentarse": 1 }, "actividades hechas");
eq(merge(m, m, countersOf(m)).exercises, m.exercises, "repetir la unión no cambia nada");
const old = { ease: 2.5, interval: 30, reps: 5, due: T + 20 * DAY }, fail = { ease: 2.3, interval: 1, reps: 0, due: T + DAY };
eq(merge(P({ srs: { "v:x": old } }), P({ srs: { "v:x": fail } }), null).srs["v:x"].reps, 0, "vale el repaso más reciente, aunque sea un fallo");
const guest = P({ exercises: { correct: 3, total: 4 }, resetAt: T, settings: { ...base.settings, level: "A1", onboarded: true } }), conta = P({ ...base, settings: { ...base.settings, level: "B2", onboarded: true } });
const g = merge(conta, guest, null, { adopt: true }); eq([g.exercises.total, g.settings.level], [14, "B2"], "lo estudiado sin cuenta entra en ella y se mantienen sus ajustes");
eq(merge(a, P({ ...emptyProgress(), resetAt: T }), countersOf(base)).exercises.total, 0, "borrar todo vale para la cuenta");
eq(merge(P({ resetAt: T }), a, countersOf(base)).exercises.total, 0, "lo borrado en otro aparato no vuelve"); eq([hasStudy(emptyProgress()), hasStudy(guest)], [false, true], "reconoce a quien ya ha estudiado");
if (bad) process.exitCode = 1;
