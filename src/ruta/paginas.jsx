// "Mi ruta para aprender francés": pantallas en #/aprender. Reúne módulos, lecturas, escuchas y evaluaciones.
import React, { useMemo, useRef, useState } from "react";
import { SKILL_BY_ID } from "../data/skills.js";
import { LEVEL_NAME } from "../data/levels.js";
import { Activity, Blocks, grade } from "../examenes/activity.jsx";
import { Errors } from "../examenes/parts.jsx";
import { Body, Player } from "../examenes/practica.jsx";
import { CSS as EX } from "../examenes/styles.js";
import { useApp } from "../logic/progress.js";
import { stopSpeaking } from "../logic/speech.js";
import { sample, shuffle } from "../logic/text.js";
import { LearnTabs, Parts } from "../pages/learn.jsx";
import { NotFound } from "../pages/misc.jsx";
import { DoneTag } from "../pages/practice.jsx";
import { Dot, LinkRow, Meter, Page, Rows, Section, Tag } from "../ui/kit.jsx";
import { to } from "../ui/route.js";
import { SpeakButton } from "../ui/speak.jsx";
import { LessonVideos } from "../views/video-card.jsx";
import { CSS } from "./estilos.js";
import { AIMS, applyOf, currentLevel, currentModule, levelExam, levelState, LEVELS, moduleState, MODULE_BY_ID, nextModule, PASS, STATE, toReview, weakModules, wordsOf } from "./recorrido.js";

const rota = (...p) => to("aprender", "ruta", ...p);
const mod = (m, ...p) => rota("modulo", m.id, ...p);
const pct = (x) => `${x <= 0.01 ? 0 : Math.round(x * 100)}%`; // 0.01 solo marca "hecho" con cero aciertos
const TITLE = "Mi ruta para aprender francés";
const StateTag = ({ s }) => (s === "nuevo" ? <span className="vh">{STATE[s][0]}</span> : <Tag tone={STATE[s][1]}>{STATE[s][0]}</Tag>);

const LevelStrip = ({ p, at }) => (
  <ul className="rt-levels" role="list">{LEVELS.map((l) => {
    const s = levelState(p, l);
    return <li key={l}><a href={rota(l)} aria-current={l === at ? "step" : undefined}><b>{l}</b><span className="soft">{s.pct}%{l === at && <span className="vh">, nivel actual</span>}</span><Meter value={s.n} max={s.total} label={`Progreso en ${l}`} tone={s.pct === 100 ? "ok" : ""} /></a></li>;
  })}</ul>
);
function Now({ p }) {
  const level = currentLevel(p), next = LEVELS[LEVELS.indexOf(level) + 1], m = currentModule(p);
  const s = levelState(p, level);
  return (
    <div className="rt-now">
      <div>
        <p>Nivel actual: <b>{level}</b>, {LEVEL_NAME[level].toLowerCase()}. {next ? <>Siguiente: <b>{next}</b>.</> : "Es el último nivel."}</p>
        <p className="soft">{s.n} de {s.total} módulos del {level} completados.</p>
      </div>
      {m ? <a className="btn" href={mod(m)}>{moduleState(p, m).state === "nuevo" ? "Estudiar" : "Continuar"}: {m.title}</a> : <p className="font-semibold">Todos los módulos completados.</p>}
    </div>
  );
}

/** Destacado en la pantalla Hoy. */
export function RouteToday() {
  const { progress: p } = useApp();
  return (
    <section className="panel rt-home"><style>{CSS}</style>
      <div><h2>{TITLE}</h2><p className="soft mt-1">Todo el francés en orden, del A1 al C2. <a className="link inline-block py-1" href={rota()}>Ver la ruta completa</a></p></div>
      <LevelStrip p={p} at={currentLevel(p)} /><Now p={p} />
    </section>
  );
}

function RoutePage() {
  const { progress: p } = useApp();
  const at = currentLevel(p), review = toReview(p).slice(0, 5), weak = weakModules(p).slice(0, 3);
  return (
    <Page title={TITLE} lead="Del A1 al C2, en el orden recomendado. Cada módulo tiene explicación, vocabulario, verbos, ejercicios corregidos, lectura, escucha y evaluación.">
      <LearnTabs at="ruta" />
      <section className="panel rt-home" style={{ marginTop: 0 }}><LevelStrip p={p} at={at} /><Now p={p} /></section>
      {(review.length > 0 || weak.length > 0) && <Section title="Recomendado para ti"><Rows>
        {review.map((m) => { const s = moduleState(p, m); return <LinkRow key={m.id} href={mod(m)} title={m.title} sub={s.due ? "Hace más de un mes que aprobaste este módulo" : `Evaluación: ${pct(s.exam)}. Hace falta un ${pct(PASS)}`} right={<StateTag s="repaso" />} />; })}
        {weak.filter((w) => !review.includes(w.m)).map(({ skill, m }) => <LinkRow key={skill.id} href={mod(m)} title={m.title} sub={`Fallas bastante en ${skill.label}: ${skill.m.correct} de ${skill.m.total} bien`} right={<Tag>{m.level}</Tag>} />)}
      </Rows></Section>}
      {LEVELS.map((l) => {
        const s = levelState(p, l);
        return <Section key={l} title={`${l}, ${LEVEL_NAME[l].toLowerCase()}`} more={<a className="link" href={rota(l)}>Abrir el {l}</a>}>
          <ul className="grid gap-1 mb-3">{AIMS[l].map((a) => <li key={a} className="li">{a}</li>)}</ul>
          <p className="soft">{s.total} módulos y evaluación final. {s.pct}% completado.</p>
        </Section>;
      })}
      <Section title="¿No sabes por dónde empezar?"><p className="max-w-[60ch]">Haz la <a className="link" href={to("nivel")}>prueba de nivel</a> o empieza por el <a className="link" href={rota("A1")}>A1</a>. Ningún módulo está bloqueado: solo la evaluación final de cada nivel espera a que avances.</p>
        <p className="ex-src">La selección de temas sigue los niveles del Marco Común Europeo de Referencia (MCER). Los textos y ejercicios son nuestros y no son material oficial.</p></Section>
    </Page>
  );
}

function LevelPage({ level }) {
  const { progress: p } = useApp();
  if (!LEVELS.includes(level)) return <NotFound />;
  const s = levelState(p, level), next = LEVELS[LEVELS.indexOf(level) + 1], here = currentModule(p);
  return (
    <Page title={`Nivel ${level}`} back={rota()} backLabel="Mi ruta para aprender francés" lead={LEVEL_NAME[level]} aside={<Tag tone={s.pct === 100 ? "ok" : ""}>{s.pct}%</Tag>}>
      <Meter value={s.n} max={s.total} label={`Progreso en ${level}`} />
      <p className="soft mt-2">{s.n} de {s.total} módulos completados.</p>
      <Section title="Objetivos"><ul className="grid gap-1">{AIMS[level].map((a) => <li key={a} className="li">{a}</li>)}</ul></Section>
      <Section title="Módulos, en el orden recomendado"><Rows>{s.mods.map((m, i) => {
        const st = s.states[i];
        return <LinkRow key={m.id} href={mod(m)} title={m.title} sub={m.goal} left={<><span className="rt-n">{i + 1}</span><Dot on={st.passed} half={st.state !== "nuevo"} /></>} right={m === here && st.state === "nuevo" ? <Tag tone="sun">Estás aquí</Tag> : <StateTag s={st.state} />} />;
      })}</Rows></Section>
      <Section title="Evaluación final">
        {s.open ? <Rows><LinkRow href={rota("evaluacion", level)} title={`Evaluación del ${level}`} sub="Gramática, vocabulario, una lectura y una escucha" left={<Dot on={s.passed} half={s.exam > 0} />} right={s.exam ? <DoneTag score={s.exam} /> : <StateTag s="nuevo" />} /></Rows>
          : <div className="panel"><p className="flex flex-wrap items-center gap-3"><b>Evaluación del {level}</b><Tag>{STATE.bloqueado[0]}</Tag></p><p className="soft mt-1">Se abre cuando completes {s.need} de los {s.mods.length} módulos. Faltan {s.need - s.n}.</p></div>}
      </Section>
      <Section title="Prepárate para el examen"><Rows><LinkRow href={to("examenes", ["C1", "C2"].includes(level) ? "dalf" : "delf", level)} title={`${["C1", "C2"].includes(level) ? "DALF" : "DELF"} ${level}`} sub="Cómo es el examen oficial" /><LinkRow href={to("examenes", "simulacro", level)} title={`Simulacro ${level}`} sub="Ejercicios nuestros, con tiempo" /></Rows></Section>
      {next && <p className="mt-8"><a className="link inline-block py-2" href={rota(next)}>Siguiente nivel: {next}</a></p>}
    </Page>
  );
}

function ModulePage({ id }) {
  const app = useApp(), p = app.progress;
  const m = MODULE_BY_ID[id];
  const words = useMemo(() => (m ? wordsOf(m) : []), [id]);
  if (!m) return <NotFound />;
  const s = moduleState(p, m), n = nextModule(m), i = levelState(p, m.level).mods.indexOf(m) + 1;
  const jump = (to) => () => { const e = document.getElementById(to); e.scrollIntoView(); e.focus({ preventScroll: true }); };
  const steps = [["Explicación", s.theory, "explicacion"], [s.practice ? `Ejercicios: ${pct(s.practice)}` : "Ejercicios", !!s.practice, "ejercicios"], [s.exam ? `Evaluación: ${pct(s.exam)}` : "Evaluación", s.exam >= PASS, "evaluacion"]];
  const At = ({ id: at, title, children }) => <section id={at} tabIndex={-1} className="mt-9" style={{ outline: "none" }}><h2 className="mb-3">{title}</h2>{children}</section>;
  return (
    <Page title={m.title} back={rota(m.level)} backLabel={`Nivel ${m.level}`} lead={`${m.goal}. Módulo ${i} del ${m.level}.`} aside={s.state === "nuevo" ? <Tag>{STATE.nuevo[0]}</Tag> : <StateTag s={s.state} />}>
      <ol className="rt-steps" role="list" aria-label="Etapas del módulo">{steps.map(([t, on, at]) => <li key={at}><Dot on={on} /><button type="button" className="link" onClick={jump(at)}>{t}{on && <span className="vh">, hecho</span>}</button></li>)}</ol>
      {At({ id: "explicacion", title: "Explicación", children: <><Parts parts={m.parts} />
        {!s.theory && <button type="button" className="btn line mt-5" onClick={() => app.markDone(`mt:${id}`)}>Ya he estudiado la explicación</button>}</> })}
      <Section title="Errores frecuentes"><Errors list={m.mistakes} /></Section>
      <Section title="Vocabulario" more={m.cats[0] && <a className="link" href={to("biblioteca", "vocabulario", m.cats[0])}>Ver más</a>}>
        <ul className="rt-words" role="list">{words.map((w) => <li key={w.fr}><SpeakButton text={w.fr} /><span><b lang="fr">{w.fr}</b>, {w.es}{w.en && <i className="soft"> ({w.en})</i>}{w.ex && <><br /><span className="soft" lang="fr">{w.ex}</span></>}</span></li>)}</ul></Section>
      {m.verbs.length > 0 && <Section title="Verbos"><div className="rt-chips" lang="fr">{m.verbs.map((v) => <a key={v} href={to("biblioteca", "verbos", v)}>{v}</a>)}</div></Section>}
      {At({ id: "ejercicios", title: "Ejercicios", children: <Activity key={id} blocks={m.practica} skills={[m.skill]} onResult={(x) => app.markDone(`m:${id}`, x)} next={<a className="link" href={mod(m, "evaluacion")}>Ir a la evaluación</a>} /> })}
      <div className="mt-5"><Rows><LinkRow href={to("practicar", "sesion", "module", id)} title="Sesión rápida de este módulo" sub="Mezcla ejercicios, verbos y palabras, y repite lo que falles" /><LinkRow href={to("practicar", "sesion", "skill", m.skill)} title={`Entrenar más: ${SKILL_BY_ID[m.skill].label}`} sub="Ejercicios de todos los módulos que tratan este tema" /></Rows></div>
      <Section title="Usa lo aprendido"><Rows>{applyOf(m).map((a) => <LinkRow key={a.key} href={to(...a.href)} title={<span lang={a.es ? undefined : "fr"}>{a.title}</span>} sub={a.label} left={<Dot on={!!p.done[a.key]} />} right={<DoneTag score={p.done[a.key]} />} />)}</Rows></Section>
      {At({ id: "evaluacion", title: "Evaluación del módulo", children: <div className="panel"><p className="max-w-[60ch] mb-4">{m.prueba.length} preguntas nuevas sobre este módulo. Con un {pct(PASS)} de aciertos y los ejercicios hechos, queda completado.{s.exam ? ` Tu mejor nota: ${pct(s.exam)}.` : ""}</p>
        <a className={`btn ${s.practice ? "" : "line"}`} href={mod(m, "evaluacion")}>{s.exam ? "Repetir la evaluación" : "Hacer la evaluación"}</a></div> })}
      <LessonVideos topic={id} />
      <p className="mt-8">{n ? <a className="link inline-block py-2" href={mod(n)}>Siguiente módulo: {n.title}{n.level !== m.level && ` (${n.level})`}</a> : <a className="link inline-block py-2" href={rota("C2")}>Has llegado al último módulo. Volver al C2</a>}</p>
    </Page>
  );
}

function ModuleExam({ id }) {
  const app = useApp();
  const m = MODULE_BY_ID[id];
  const [score, setScore] = useState(null);
  if (!m) return <NotFound />;
  const s = moduleState(app.progress, m), n = nextModule(m);
  const done = (x) => { setScore(x); app.markDone(`me:${id}`, x); if (x >= PASS) app.markDone(`mf:${id}`, Date.now()); };
  return (
    <Page title={`Evaluación: ${m.title}`} back={mod(m)} backLabel={m.title} lead={`Responde sin consultar la explicación. Hace falta un ${pct(PASS)} para aprobar.`} aside={<Tag>{m.level}</Tag>}>
      <Activity key={id} blocks={m.prueba} skills={[m.skill]} onResult={done}
        after={score !== null && <div className={`note mt-5 ${score >= PASS ? "note-plain" : "note-warn"}`} role="status"><p>{score < PASS ? <>Esta vez no ha salido. Repasa la <a className="link" href={mod(m)}>explicación</a> y prueba otra vez cuando quieras.</> : s.practice ? "Módulo completado. Vuelve para repaso dentro de un mes." : <>Has aprobado. Para completar el módulo, haz también los <a className="link" href={mod(m)}>ejercicios</a>.</>}</p></div>}
        next={score >= PASS && n ? <a className="link" href={mod(n)}>Siguiente módulo: {n.title}</a> : <a className="link" href={mod(m)}>Volver al módulo</a>} />
    </Page>
  );
}

function LevelExam({ level }) {
  const app = useApp();
  const [round, setRound] = useState(0);
  const x = useMemo(() => (LEVELS.includes(level) ? levelExam(level, shuffle, (l) => sample(l, 1)[0]) : null), [level, round]);
  const [ans, setAns] = useState({});
  const [shown, setShown] = useState(false);
  const counted = useRef(false), box = useRef(null);
  if (!x) return <NotFound />;
  const st = levelState(app.progress, level), next = LEVELS[LEVELS.indexOf(level) + 1];
  const page = { title: `Evaluación del ${level}`, back: rota(level), backLabel: `Nivel ${level}` };
  if (!st.open) return <Page {...page}><div className="panel"><p><b>{STATE.bloqueado[0]}</b></p><p className="soft mt-1 mb-4">Completa {st.need} de los {st.mods.length} módulos del {level} para abrir esta evaluación. Faltan {st.need - st.n}.</p><a className="btn" href={rota(level)}>Ver los módulos</a></div></Page>;
  const parts = [["Gramática y vocabulario", "l", x.items.map((i) => i.b)], ["Lectura", "r", x.read.blocks], ["Escucha", "e", x.listen.blocks]].map(([t, k, blocks]) => ({ t, k, blocks, r: grade(blocks, ans, k) }));
  const all = parts.flatMap((q) => q.r), good = all.filter(Boolean).length, score = good / all.length;
  const set = (k, v) => setAns((a) => ({ ...a, [k]: v }));
  const check = () => {
    stopSpeaking(); setShown(true); app.markDone(`nv:${level}`, score);
    if (!counted.current) { counted.current = true; parts.forEach((q) => q.r.forEach((correct, i) => app.answer({ correct, skills: q.k === "l" ? [x.items[i].m.skill] : q.k === "r" ? ["informacion"] : [] }))); }
    setTimeout(() => box.current?.focus(), 0);
  };
  const again = () => { counted.current = false; setAns({}); setShown(false); setRound(round + 1); window.scrollTo(0, 0); };
  const miss = [...new Set(x.items.filter((_, i) => !parts[0].r[i]).map((i) => i.m))];
  const B = (q) => <Blocks key={q.k + round} blocks={q.blocks} ans={ans} set={set} shown={shown} pre={q.k} />;
  return (
    <Page {...page} lead={`${all.length} respuestas. Las preguntas cambian en cada intento. Hace falta un ${pct(PASS)} para aprobar.`}>
      <Section title={parts[0].t} className="mt-2">{B(parts[0])}</Section>
      <Section title={parts[1].t}><Body a={x.read} /><div className="mt-6">{B(parts[1])}</div></Section>
      <Section title={parts[2].t}><Player key={round} a={x.listen} max={shown ? 0 : 2} /><div className="mt-6">{B(parts[2])}</div></Section>
      {!shown ? <button type="button" className="btn" onClick={check}>Entregar y corregir</button> : (
        <div ref={box} tabIndex={-1} className="panel ex-end">
          <p className="text-xl font-bold">Has acertado {good} de {all.length}</p>
          <dl className="ex-dl my-3">{parts.map((q) => <React.Fragment key={q.k}><dt>{q.t}</dt><dd>{q.r.filter(Boolean).length} de {q.r.length}</dd></React.Fragment>)}</dl>
          <p className="mb-4 max-w-[60ch]">{score >= PASS ? `Has aprobado la evaluación del ${level}.${next ? ` La ruta sigue en el ${next}.` : ""}` : "Repasa los módulos de abajo y prueba otra vez."} Este resultado orienta el estudio y no equivale a un certificado oficial.</p>
          {miss.length > 0 && <div className="mb-5"><h2 className="mb-2">Conviene repasar</h2><Rows>{miss.slice(0, 8).map((m) => <LinkRow key={m.id} href={mod(m)} title={m.title} sub={m.goal} />)}</Rows></div>}
          <div className="flex flex-wrap items-center gap-4"><button type="button" className="btn line" onClick={again}>Hacer otra versión</button><a className="link" href={rota(score >= PASS && next ? next : level)}>{score >= PASS && next ? `Ir al ${next}` : `Volver al ${level}`}</a></div>
        </div>)}
    </Page>
  );
}

function route([a, b, c]) {
  if (!a) return <RoutePage />;
  if (a === "modulo") return c === "evaluacion" ? <ModuleExam key={b} id={b} /> : c ? <NotFound /> : <ModulePage key={b} id={b} />;
  if (a === "evaluacion") return <LevelExam key={b} level={b} />;
  return b ? <NotFound /> : <LevelPage level={a} />;
}
export const RouteArea = ({ parts }) => <><style>{EX + CSS}</style>{route(parts)}</>;
