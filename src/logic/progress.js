import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { writeDrafts } from "../cloud/drafts.js";
import { ALL_SKILLS } from "../data/skills.js";
import { DAY, dayKey, daysAgo, startOfDay, todayKey } from "./dates.js";

/** La clave no cambia nunca: así una versión nueva conserva el progreso de quien ya usaba la app. */
export const PROGRESS_KEY = "progreso-mon-francais-v1";
export const DEFAULT_SETTINGS = { level: null, goal: 20, rate: 0.9, onboarded: false };
export const emptyProgress = () => ({
  learnedVocab: [], learnedVerbs: [], exercises: { correct: 0, total: 0 }, xp: 0,
  lastVisit: null, streak: 0, streakBonus: null, bestStreak: 0,
  activity: {}, srs: {}, dailyPlan: { date: null, done: [] },
  skillMastery: {}, examHistory: [],
  done: {}, sessions: 0, perfect: 0, settings: { ...DEFAULT_SETTINGS },
});

/* ---------- repetición espaciada (SM-2 simplificado) ---------- */
export function srsUpdate(state, correct) {
  let { ease = 2.5, interval = 0, reps = 0 } = state || {};
  if (!correct) { reps = 0; interval = 1; ease = Math.max(1.3, ease - 0.2); }
  else {
    reps += 1;
    interval = reps === 1 ? 1 : reps === 2 ? 4 : Math.min(180, Math.max(interval + 1, Math.round(interval * ease)));
    ease = Math.min(2.8, ease + 0.05);
  }
  return { ease, interval, reps, due: startOfDay(Date.now()) + interval * DAY };
}
export const isDue = (s) => !!s && s.due <= Date.now();
export const dueKeys = (srs) => Object.keys(srs).filter((k) => isDue(srs[k]));

export function skillUpdate(state, correct) {
  const s = state || { correct: 0, total: 0 };
  return { ...srsUpdate(s, correct), correct: s.correct + (correct ? 1 : 0), total: s.total + 1, lastResult: correct, lastSeen: Date.now() };
}
/** "nuevo" | "flojo" | "curso" | "firme" */
export function masteryLevel(m) {
  if (!m || !m.total) return "nuevo";
  const acc = m.correct / m.total;
  if (m.total >= 3 && acc < 0.6) return "flojo";
  if (acc >= 0.8 && m.reps >= 3 && m.total >= 5) return "firme";
  return "curso";
}
export function skillRows(progress) {
  return ALL_SKILLS.map((s) => {
    const m = progress.skillMastery[s.id];
    return { ...s, m, state: masteryLevel(m), accuracy: m?.total ? m.correct / m.total : null };
  });
}
export const weakSkills = (progress) => skillRows(progress)
  .filter((r) => r.state === "flojo" || (r.m && r.m.lastResult === false && r.state !== "firme"))
  .sort((a, b) => a.accuracy - b.accuracy);

/* ---------- días seguidos ---------- */
export function computeStreak(activity, bonus) {
  let n = 0;
  for (let i = activity[todayKey()] ? 0 : 1; i < 4000; i++) {
    const k = dayKey(daysAgo(i));
    if (bonus && k === bonus.date) return n + bonus.count;
    if (!activity[k]) break;
    n++;
  }
  return n;
}

/* ---------- logros: siempre calculados a partir de los datos ---------- */
export function achievements(p, streak) {
  const known = knownWords(p).size;
  const modules = Object.keys(p.done).filter((k) => k.startsWith("mf:")).length;
  const talks = Object.keys(p.done).filter((k) => k.startsWith("t:")).length;
  const reads = Object.keys(p.done).filter((k) => k.startsWith("rd:")).length;
  const firm = skillRows(p).filter((r) => r.state === "firme").length;
  const mk = (id, title, what, value, target) => ({ id, title, what, value: Math.min(value, target), target, got: value >= target });
  return [
    mk("s1", "Primer paso", "Termina una sesión", p.sessions, 1),
    mk("d3", "Tres días seguidos", "Estudia tres días seguidos", Math.max(streak, p.bestStreak), 3),
    mk("d7", "Una semana entera", "Estudia siete días seguidos", Math.max(streak, p.bestStreak), 7),
    mk("d30", "Un mes de francés", "Estudia treinta días seguidos", Math.max(streak, p.bestStreak), 30),
    mk("w50", "50 palabras", "Aprende 50 palabras", known, 50),
    mk("w250", "250 palabras", "Aprende 250 palabras", known, 250),
    mk("w1000", "Mil palabras", "Aprende 1.000 palabras", known, 1000),
    mk("u1", "Módulo cerrado", "Aprueba la evaluación de un módulo", modules, 1),
    mk("u10", "Diez módulos", "Aprueba la evaluación de diez módulos", modules, 10),
    mk("p1", "Sin un fallo", "Termina una sesión sin fallar", p.perfect, 1),
    mk("t3", "Buena conversación", "Completa tres conversaciones", talks, 3),
    mk("r10", "A gusto leyendo", "Lee diez textos y responde a las preguntas", reads, 10),
    mk("k5", "Terreno firme", "Deja cinco temas firmes", firm, 5),
  ];
}
/** Palabras conocidas: marcadas a mano o acertadas al menos dos veces seguidas. */
export function knownWords(p) {
  const s = new Set(p.learnedVocab);
  for (const k in p.srs) if (k.startsWith("v:") && p.srs[k].reps >= 2) s.add(k.slice(2));
  return s;
}

/* ---------- lectura y migración ---------- */
/** Entradas del vocabulario que cambien de escritura: vieja → nueva. */
const RENAMED = {};
const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
const num = (x) => (Number.isFinite(x) && x >= 0 ? x : 0);
export function migrate(raw) {
  const base = emptyProgress();
  const d = obj(raw);
  const arr = (x) => (Array.isArray(x) ? x : []);
  const p = {
    ...base, ...d,
    learnedVocab: [...new Set(arr(d.learnedVocab).filter((x) => typeof x === "string").map((w) => RENAMED[w] || w))],
    learnedVerbs: [...new Set(arr(d.learnedVerbs).filter((x) => typeof x === "string"))],
    exercises: { correct: num(d.exercises?.correct), total: num(d.exercises?.total) },
    xp: num(d.xp), sessions: num(d.sessions), perfect: num(d.perfect), bestStreak: num(d.bestStreak),
    activity: Object.fromEntries(Object.entries(obj(d.activity)).filter(([, n]) => num(n) > 0)),
    skillMastery: Object.fromEntries(Object.entries(obj(d.skillMastery)).filter(([, m]) => m && Number.isFinite(m.total) && Number.isFinite(m.correct))),
    srs: Object.fromEntries(Object.entries(obj(d.srs)).filter(([, s]) => s && Number.isFinite(s.due))),
    done: obj(d.done),
    examHistory: arr(d.examHistory).filter((e) => e && Number.isFinite(e.total)),
    settings: { ...DEFAULT_SETTINGS, ...obj(d.settings) },
  };
  for (const [a, b] of Object.entries(RENAMED)) if (p.srs["v:" + a]) { p.srs["v:" + b] ??= p.srs["v:" + a]; delete p.srs["v:" + a]; }
  p.bestStreak = Math.max(p.bestStreak, computeStreak(p.activity, p.streakBonus));
  return p;
}

/* ---------- estado de la app ---------- */
/** Con cuenta abierta, cada persona tiene su clave; sin cuenta, la de siempre. */
const keyFor = (uid) => (uid ? `${PROGRESS_KEY}:${uid}` : PROGRESS_KEY);
const readKey = (uid) => { try { return migrate(JSON.parse(localStorage.getItem(keyFor(uid)))); } catch { return migrate(null); /* sin datos legibles: empieza vacío */ } };

export function useProgressStore(startUid = null) {
  const [progress, setProgress] = useState(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const ref = useRef(null);
  const dirty = useRef(false);
  const timer = useRef(0);
  const scope = useRef(startUid);
  const listener = useRef(null);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    if (!dirty.current) return;
    dirty.current = false;
    try { localStorage.setItem(keyFor(scope.current), JSON.stringify(ref.current)); setSaveFailed(false); }
    catch { setSaveFailed(true); }
  }, []);

  useEffect(() => {
    ref.current = readKey(scope.current);
    setProgress(ref.current);
    const hide = () => { if (document.visibilityState === "hidden") flush(); };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", hide);
    return () => { window.removeEventListener("pagehide", flush); document.removeEventListener("visibilitychange", hide); };
  }, [flush]);

  const update = useCallback((fn) => {
    ref.current = fn(ref.current);
    dirty.current = true;
    setProgress(ref.current);
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 300);
    listener.current?.();
  }, [flush]);

  const actions = useRef(null);
  if (!actions.current) {
    const bump = (p) => {
      const activity = { ...p.activity, [todayKey()]: (p.activity[todayKey()] || 0) + 1 };
      return { activity, bestStreak: Math.max(p.bestStreak, computeStreak(activity, p.streakBonus)) };
    };
    actions.current = {
      /** Una respuesta vale para todo: elemento, habilidades, puntos y actividad del día. */
      answer: ({ key, skills = [], correct, xp = 5 }) => update((p) => {
        const skillMastery = { ...p.skillMastery };
        skills.forEach((id) => { if (id) skillMastery[id] = skillUpdate(skillMastery[id], correct); });
        return {
          ...p, ...bump(p), skillMastery,
          srs: key ? { ...p.srs, [key]: srsUpdate(p.srs[key], correct) } : p.srs,
          exercises: { correct: p.exercises.correct + (correct ? 1 : 0), total: p.exercises.total + 1 },
          xp: p.xp + (correct ? xp : 1),
        };
      }),
      finishSession: ({ correct, total }) => update((p) => ({ ...p, sessions: p.sessions + 1, perfect: p.perfect + (total >= 8 && correct === total ? 1 : 0) })),
      markDone: (key, score = 1) => update((p) => ({ ...p, done: { ...p.done, [key]: Math.max(p.done[key] || 0, score || 0.01) } })),
      toggleWord: (fr) => update((p) => toggle(p, "learnedVocab", "v:", fr)),
      toggleVerb: (inf) => update((p) => toggle(p, "learnedVerbs", "b:", inf)),
      examResult: (r) => update((p) => ({ ...p, examHistory: [...p.examHistory, { ...r, date: Date.now() }].slice(-20) })),
      setSettings: (s) => update((p) => ({ ...p, settings: { ...p.settings, ...s } })),
      /** Vuelve al primer día: progreso, ajustes y borradores. */
      reset: () => { writeDrafts({}); update(() => ({ ...emptyProgress(), resetAt: Date.now() })); flush(); },
      importData: (raw) => {
        const d = obj(raw);
        if (!("srs" in d || "learnedVocab" in d || "exercises" in d)) return false;
        update(() => { const p = migrate(d); return { ...p, resetAt: Date.now(), settings: { ...p.settings, onboarded: true, level: p.settings.level || "A1" } }; });
        return true;
      },
      flush,
      /* ---------- solo lo usa la cuenta (src/cloud) ---------- */
      peek: () => ref.current,
      onChange: (fn) => { listener.current = fn; },
      /** Cambio de persona: guarda la actual y abre el progreso de la otra. */
      swap: (uid) => { flush(); scope.current = uid; ref.current = readKey(uid); setProgress(ref.current); },
      /** Progreso que llega de la nube: se guarda sin avisar a la sincronización. */
      replace: (p) => { ref.current = p; dirty.current = true; setProgress(p); flush(); },
      discard: (uid) => { if (uid !== scope.current) try { localStorage.removeItem(keyFor(uid)); } catch { /* nada que hacer */ } },
    };
  }
  return { progress, saveFailed, ...actions.current };
}
/** Marcar "ya la sé" también programa un repaso, para confirmarlo dentro de unos días. */
function toggle(p, field, prefix, id) {
  const has = p[field].includes(id);
  const srs = { ...p.srs };
  if (has) delete srs[prefix + id];
  else if (!srs[prefix + id] || srs[prefix + id].reps < 2) srs[prefix + id] = { ease: 2.5, interval: 6, reps: 2, due: startOfDay(Date.now()) + 6 * DAY };
  return { ...p, srs, [field]: has ? p[field].filter((x) => x !== id) : [...p[field], id] };
}

export const ProgressContext = createContext(null);
export const useApp = () => useContext(ProgressContext);
