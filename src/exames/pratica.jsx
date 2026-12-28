// Leitura, escuta, escrita, fala e simulados.
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../logic/progress.js";
import { speak, stopSpeaking } from "../logic/speech.js";
import { sample } from "../logic/text.js";
import { NotFound } from "../pages/misc.jsx";
import { DoneTag } from "../pages/practice.jsx";
import { Volume2 } from "../ui/icons.jsx";
import { Choice, LinkRow, Page, Rows, Section, Tag } from "../ui/kit.jsx";
import { to } from "../ui/route.js";
import { SpeakButton, VoiceContext } from "../ui/speak.jsx";
import { Activity, Blocks, grade } from "./activity.jsx";
import { SCENES } from "./cenas.jsx";
import { CCSE_Q } from "./data/ccse.js";
import { ESCRITA } from "./data/escrita.js";
import { ESCUTA } from "./data/escuta.js";
import { CCSE, DELE_CRITERIA } from "./data/info.js";
import { LEITURA } from "./data/leitura.js";
import { ORAL } from "./data/oral.js";
import { Strategies } from "./info.jsx";
import { Acc, Bars, Errors, ex, LEVELS, mmss, Own, Pairs, Rich, Timer, useCountdown } from "./parts.jsx";

const DIFF = ["", "Más fácil del nivel", "En el nivel", "Más difícil del nivel"];
const Meta = ({ a }) => <p className="soft mb-5">{a.kind}. {a.exams.join(" e ")}. {a.diff ? `${DIFF[a.diff]}, unos ${a.min} min.` : ""}</p>;
export function LevelPick({ items, render }) {
  const { progress: p } = useApp();
  const levels = LEVELS.filter((l) => items.some((x) => x.level === l));
  const [level, setLevel] = useState(levels.includes(p.settings.level) ? p.settings.level : levels[0]);
  return <><Choice label="Nivel" value={level} onChange={setLevel} options={levels.map((l) => [l, l])} /><div className="mt-5"><Rows>{items.filter((x) => x.level === level).map(render)}</Rows></div></>;
}
const LISTS = {
  leitura: [LEITURA, "Lectura para los exámenes", "Lee primero las preguntas. El vocabulario de apoyo está cerrado hasta que lo necesites.", "lectura"],
  escuta: [ESCUTA, "Escucha para los exámenes", "Mira en la página de tu examen cuántas veces suena cada audio e intenta hacer lo mismo aquí.", "escucha"],
  escrita: [ESCRITA, "Escritura para los exámenes", "Escribe, compara con el modelo y evalúate con los criterios del examen.", "escritura"],
  fala: [ORAL, "Habla para los exámenes", "Prepárate, habla con el cronómetro y solo después lee el modelo.", "habla"],
};
export function ListPage({ kind }) {
  const { progress: p } = useApp();
  const [items, title, lead, strat] = LISTS[kind];
  return (
    <Page title={title} back={ex()} backLabel="Exámenes" lead={lead}>
      <LevelPick items={items} render={(a) => <LinkRow key={a.id} href={ex(kind, a.id)} title={a.title} lang="fr" sub={<span lang="es">{a.kind}. {a.exams.join(" e ")}</span>} right={<DoneTag score={p.done[`ex:${a.id}`]} />} />} />
      <Own /><Section title="Estrategia"><Strategies only={[strat]} /></Section>
    </Page>
  );
}
const NextLink = ({ kind, items, a }) => { const n = items[items.indexOf(a) + 1]; return n ? <a className="link" href={ex(kind, n.id)}>Siguiente: <span lang="fr">{n.title}</span></a> : <a className="link" href={ex(kind)}>Ver todos</a>; };
const After = ({ a }) => (
  <Section title="Para llevarte de este texto"><div className="grid gap-4 max-w-[46rem]"><div className="note note-plain"><p className="note-h">Gramática</p><p><Rich>{a.grammar}</Rich></p></div><div className="note note-warn"><p className="note-h">Error común</p><p><Rich>{a.trap}</Rich></p></div></div></Section>
);
export const Body = ({ a }) => <div className="reader panel" lang="fr">{a.body.map((t, i) => <p key={i}>{t.split(/\{(\d)\}/).map((s, k) => (k % 2 ? <b key={k} style={{ color: "var(--cobalt)" }}>[Hueco {s}]</b> : <Rich key={k}>{s}</Rich>))}</p>)}</div>;
export function ReadPage({ id }) {
  const a = LEITURA.find((x) => x.id === id);
  if (!a) return <NotFound />;
  return (
    <Page title={<span lang="fr">{a.title}</span>} name={a.title} back={ex("lectura")} backLabel="Lectura" aside={<Tag>{a.level}</Tag>}>
      <Meta a={a} /><Body a={a} />
      <div className="mt-4"><Acc title="Vocabulario de apoyo"><Pairs list={a.vocab} /></Acc></div>
      <Section title="Preguntas"><Activity key={id} id={id} blocks={a.blocks} after={<After a={a} />} next={<NextLink kind="leitura" items={LEITURA} a={a} />} /></Section>
      <Own />
    </Page>
  );
}
export function Player({ a, max }) {
  const voice = useContext(VoiceContext);
  const [plays, setPlays] = useState(0);
  useEffect(() => stopSpeaking, []);
  const play = (slow) => { setPlays(plays + 1); speak(a.audio, { slow }); };
  const Script = () => <div className="fr grid gap-1" lang="fr">{a.audio.split(/\s—\s/).map((s, i) => <p key={i}>{s.replace(/^—\s*/, "")}</p>)}</div>;
  if (!voice) return <div className="panel"><p className="mb-3">Este aparato no tiene voz en francés, así que la actividad se convierte en lectura. <a className="link" href={to("ajustes")}>Cómo instalar una voz</a></p><Script /></div>;
  return (
    <div className="panel">
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="listen-big" disabled={max && plays >= max} style={max && plays >= max ? { opacity: .4 } : undefined} aria-label={`${plays ? "Escuchar otra vez" : "Escuchar"}: ${a.title}`} onClick={() => play(false)}><Volume2 size={36} aria-hidden="true" /></button>
        <div><p className="font-semibold">{plays ? `Has escuchado ${plays} ${plays === 1 ? "vez" : "veces"}${max && plays >= max ? ", como en el examen" : ""}` : "Lee las preguntas y después escucha"}</p><p className="soft">{a.setting}</p>
          <div className="flex gap-4">{!max && <button type="button" className="link min-h-[2.75rem]" onClick={() => play(true)}>Más despacio</button>}<button type="button" className="link min-h-[2.75rem]" onClick={stopSpeaking}>Parar</button></div></div>
      </div>
      {!max && <Acc title="Transcripción"><Script /></Acc>}
    </div>
  );
}
export function ListenPage({ id }) {
  const a = ESCUTA.find((x) => x.id === id);
  if (!a) return <NotFound />;
  return (
    <Page title={<span lang="fr">{a.title}</span>} name={a.title} back={ex("escucha")} backLabel="Escucha" aside={<Tag>{a.level}</Tag>}>
      <Meta a={a} /><Player key={id} a={a} />
      <div className="mt-4"><Acc title="Vocabulario de apoyo"><Pairs list={a.vocab} /></Acc></div>
      <Section title="Preguntas"><Activity key={id} id={id} blocks={a.blocks} after={<After a={a} />} next={<NextLink kind="escuta" items={ESCUTA} a={a} />} /></Section>
      <Own />
    </Page>
  );
}

const KEY = "mon-francais-examenes-borradores";
const drafts = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const RATE = [[0, "Todavía no"], [1, "En parte"], [2, "Sí"]];
/** Autoavaliação: cada item vale 0, 1 ou 2. */
function SelfCheck({ id, rows }) {
  const app = useApp();
  const [v, setV] = useState({});
  const [saved, setSaved] = useState(null);
  const full = rows.every((_, i) => v[i] !== undefined);
  return (
    <div>
      {rows.map(([t, d, es], i) => (
        <fieldset key={t} className="ex-block" style={{ marginBottom: "1.2rem" }}><legend lang={es ? "fr" : undefined} style={{ marginBottom: ".3rem" }}>{t}</legend>{d && <p className="soft mb-2 max-w-[60ch]">{d}</p>}
          <div className="ex-rate">{RATE.map(([n, l]) => <label key={n}><input type="radio" name={`r${i}`} checked={v[i] === n} onChange={() => { setV({ ...v, [i]: n }); setSaved(null); }} />{l}</label>)}</div></fieldset>))}
      <button type="button" className="btn" disabled={!full} onClick={() => { const s = rows.reduce((t, _, i) => t + v[i], 0) / (rows.length * 2); app.markDone(`ex:${id}`, s); app.answer({ correct: true }); setSaved(s); }}>Guardar evaluación</button>
      <p role="status" className="mt-3">{saved !== null && `Evaluación guardada: ${Math.round(saved * 100)}%. ${saved < 0.7 ? "Reescribe o repite la parte en la que marcaste «Todavía no»." : "Buen trabajo. Compara otra vez dentro de una semana."}`}</p>
    </div>
  );
}
const Points = ({ list }) => <ul className="grid gap-1 my-4" lang="fr">{list.map((x) => <li key={x} className="li">{x}</li>)}</ul>;
export function WritePage({ id }) {
  const a = ESCRITA.find((x) => x.id === id);
  const [text, setText] = useState(() => drafts()[id] || "");
  const [fail, setFail] = useState(false);
  if (!a) return <NotFound />;
  const n = (text.match(/[\p{L}\d]+(?:[-'’][\p{L}\d]+)*/gu) || []).length, [min, max] = a.words;
  const change = (t) => { setText(t); try { localStorage.setItem(KEY, JSON.stringify({ ...drafts(), [id]: t })); setFail(false); } catch { setFail(true); } };
  return (
    <Page title={<span lang="fr">{a.title}</span>} name={a.title} back={ex("escritura")} backLabel="Escritura" aside={<Tag>{a.level}</Tag>}>
      <Meta a={a} />
      <div className="panel"><p className="fr" lang="fr">{a.fr}</p>{a.data && <div className="mt-4"><Bars data={a.data} /></div>}<Points list={a.points} /><p>Escribe de {min} a {max} palabras en {a.min} minutos como máximo.</p></div>
      <div className="mt-6 mb-3"><Timer seconds={a.min * 60} label="Empezar a contar" /></div>
      <label htmlFor="texto" className="ex-q block">Tu texto</label>
      <textarea id="texto" className="field ex-area" lang="fr" spellCheck={false} value={text} onChange={(e) => change(e.target.value)} aria-describedby="conta" />
      <p id="conta" className="mt-2">{n} {n === 1 ? "palabra" : "palabras"}{n > 0 && (n < min ? `, faltan ${min - n}` : n > max ? `, ${n - max} de más` : ", dentro de lo pedido")}. {fail ? "El navegador no deja guardar el borrador: copia el texto antes de salir." : "El borrador queda guardado."}</p>
      <Section title="Ayuda"><Acc title="Expresiones útiles"><Pairs list={a.useful} /></Acc><Acc title="Modelo de respuesta" ><div className="reader" lang="fr">{a.model.map((t) => <p key={t}>{t}</p>)}</div><h3 className="th">Por qué funciona</h3><ul className="grid gap-2">{a.notes.map((t) => <li key={t} className="li"><Rich>{t}</Rich></li>)}</ul></Acc><Acc title="Errores comunes"><Errors list={a.errors} /></Acc></Section>
      <Section title="Evalúa tu texto"><p className="soft mb-4 max-w-[60ch]">La app no corrige textos libres. Relee el tuyo con estos criterios, cercanos a los que usan los examinadores. Es una autoevaluación, no una nota oficial.</p><SelfCheck key={id} id={id} rows={DELE_CRITERIA.escrita} /></Section>
      <Own />
    </Page>
  );
}
export function SpeakPage({ id }) {
  const a = ORAL.find((x) => x.id === id);
  if (!a) return <NotFound />;
  const Scene = SCENES[a.scene];
  return (
    <Page title={<span lang="fr">{a.title}</span>} name={a.title} back={ex("habla")} backLabel="Habla" aside={<Tag>{a.level}</Tag>}>
      <Meta a={a} />
      <div className="panel">{Scene && <div className="mb-4"><Scene /></div>}<p className="fr" lang="fr">{a.fr}</p>{a.data && <div className="mt-4"><Bars data={a.data} /></div>}<Points list={a.points} />{a.link && <a className="link" href={to(...a.link)}>Abrir el texto</a>}</div>
      <div key={id} className="grid gap-5 mt-6"><div><p className="ex-q">1. Prepárate y anota ideas</p><Timer seconds={a.prep} label="Empezar la preparación" /></div><div><p className="ex-q">2. Habla en voz alta</p><Timer seconds={a.talk} label="Empezar a hablar" /></div></div>
      <p className="soft mt-3 max-w-[60ch]">Grábate para escucharte después.</p>
      {a.dialog && <Section title="La otra persona dice"><p className="soft mb-3">Escucha una frase, responde y pasa a la siguiente.</p><ol className="grid gap-2">{a.dialog.map((t) => <li key={t} className="bubble them flex items-center gap-2"><span lang="fr" className="flex-1">{t}</span><SpeakButton text={t} /></li>)}</ol></Section>}
      <Section title="Preguntas que pueden venir después"><ul className="grid gap-1">{a.follow.map((t) => <li key={t} className="flex items-center gap-2"><SpeakButton text={t} /><span lang="fr">{t}</span></li>)}</ul></Section>
      <Section title="Ayuda"><Acc title="Expresiones útiles"><Pairs list={a.useful} /></Acc><Acc title="Modelo de respuesta"><div className="flex items-start gap-2"><p className="reader flex-1" lang="fr">{a.model}</p><SpeakButton text={a.model} /></div></Acc><Acc title="Errores comunes"><Errors list={a.errors} /></Acc></Section>
      <Section title="Evalúa tu intervención"><SelfCheck key={id} id={id} rows={DELE_CRITERIA.oral} /></Section>
      <Own />
    </Page>
  );
}

/* ---------- simulados ---------- */
const testOf = (level) => ({ read: LEITURA.filter((x) => x.level === level), listen: ESCUTA.filter((x) => x.level === level) });
const minutes = (l) => l.reduce((n, x) => n + x.min, 0);
export function MockList() {
  const { progress: p } = useApp();
  return (
    <Page title="Simulacros con tiempo" back={ex()} backLabel="Exámenes" lead="Un reloj, una entrega y las respuestas solo al final.">
      <Rows>{LEVELS.map((l) => { const t = testOf(l); return <LinkRow key={l} href={ex("simulacro", l)} title={`Simulacro ${l}`} sub={`${t.read.length} textos y ${t.listen.length} audios en ${minutes([...t.read, ...t.listen])} minutos`} right={<DoneTag score={p.done[`ex:sim-${l}`]} />} />; })}
        <LinkRow href={ex("simulacro", "ccse")} title="Simulado CCSE" sub="25 perguntas sorteadas em 45 minutos" right={<DoneTag score={p.done["ex:sim-ccse"]} />} /></Rows>
      <p className="ex-src max-w-[60ch]">Los simulacros son más cortos que el examen real y usan los mismos textos y audios de la sección de práctica. Si quieres sorpresa, haz antes el simulacro.</p>
    </Page>
  );
}
export function MockPage({ id }) {
  const ccse = id === "ccse";
  const parts = useMemo(() => {
    if (ccse) return CCSE.dist.map((n, i) => ({ key: `t${i}`, title: `Tarefa ${i + 1}`, group: `Tarefa ${i + 1}: ${CCSE.tasks[i][2].toLowerCase()}`, blocks: sample(CCSE_Q.filter((q) => q.t === i + 1), n).map((q) => ({ ...q, t: q.o ? "mc" : "tf" })) }));
    if (!LEVELS.includes(id)) return null;
    const t = testOf(id);
    return [...t.read.map((a) => ({ key: a.id, a, group: "Lectura", title: a.title, blocks: a.blocks })), ...t.listen.map((a) => ({ key: a.id, a, audio: true, group: "Escucha", title: a.title, blocks: a.blocks }))];
  }, [id]);
  return parts ? <Mock key={id} id={id} ccse={ccse} parts={parts} /> : <NotFound />;
}
function Mock({ id, ccse, parts }) {
  const app = useApp();
  const total = ccse ? 45 : minutes(parts.map((x) => x.a));
  const [stage, setStage] = useState("start");
  const [ans, setAns] = useState({});
  const [left] = useCountdown(total * 60, stage === "run");
  const top = useRef(null);
  const res = parts.map((x) => ({ ...x, r: grade(x.blocks, ans, `${x.key}-`) }));
  const all = res.flatMap((x) => x.r), good = all.filter(Boolean).length, done = stage === "done";
  const answered = parts.reduce((n, x) => n + Object.keys(ans).filter((k) => k.startsWith(`${x.key}-`) && ans[k] !== "").length, 0);
  const finish = () => { stopSpeaking(); setStage("done"); all.forEach((correct) => app.answer({ correct })); app.markDone(`ex:sim-${id}`, good / all.length); setTimeout(() => { window.scrollTo(0, 0); top.current?.focus(); }, 0); };
  const title = ccse ? "Simulado CCSE" : `Simulacro ${id}`;
  if (stage === "start") return (
    <Page title={title} back={ex("simulacro")} backLabel="Simulados" lead={`${all.length} respuestas en ${total} minutos como máximo.`}>
      <ul className="grid gap-2 mb-6">{["El reloj empieza cuando tocas Empezar.", ccse ? "As perguntas são sorteadas a cada vez, na mesma proporção da prova." : "Cada audio suena dos veces como máximo.", "Lo que queda en blanco cuenta como fallo.", "Si sales de esta pantalla, las respuestas se pierden."].map((t) => <li key={t} className="li">{t}</li>)}</ul>
      <button type="button" className="btn" onClick={() => { setStage("run"); window.scrollTo(0, 0); }}>Empezar</button><Own />
    </Page>
  );
  const groups = [...new Set(res.map((x) => x.group))].map((g) => { const r = res.filter((x) => x.group === g).flatMap((x) => x.r); return [g, r.filter(Boolean).length, r.length]; });
  const pass = ccse ? good >= 15 : groups.every(([, g, t]) => g / t >= 0.6);
  return (
    <Page title={title} back={ex("simulacro")} backLabel={done ? "Simulados" : "Salir del simulacro"}>
      {done ? (
        <div ref={top} tabIndex={-1} className="panel mb-8"><p className="text-2xl font-bold">Has acertado {good} de {all.length}</p>
          <p className="my-2 max-w-[60ch]">{ccse ? (pass ? "Passou do mínimo de 15 acertos." : `Faltaram ${15 - good} para o mínimo de 15.`) : pass ? "Has pasado del 60 % en las dos destrezas. Es buena señal para este nivel." : "Para llegar con margen al examen, busca al menos un 60 % en cada destreza."}</p>
          <dl className="ex-dl my-4">{groups.map(([g, a, t]) => <React.Fragment key={g}><dt style={{ color: "var(--ink)" }}>{g}</dt><dd>{a} de {t}</dd></React.Fragment>)}</dl>
          <p className="soft max-w-[60ch]">Este resultado orienta el estudio. No equivale a la nota oficial{ccse ? "" : ", que incluye también escritura y habla"}.</p>
          {!ccse && <p className="mt-3 flex flex-wrap gap-5"><a className="link" href={ex("escritura")}>Practicar escritura</a><a className="link" href={ex("habla")}>Practicar habla</a></p>}</div>
      ) : (
        <div className="ex-bar"><span className="ex-clock" role="timer" aria-label="Tiempo restante">{mmss(left)}</span><span>{answered} de {all.length} respondidas</span><button type="button" className="btn" onClick={finish}>Entregar</button><span role="status" className="w-full" style={{ display: left ? "none" : undefined }}>{!left && "Se acabó el tiempo. En el examen pararías aquí. Entrega para ver el resultado."}</span></div>
      )}
      {parts.map((x) => (
        <Section key={x.key} title={x.a ? <span lang="fr">{x.title}</span> : x.title} more={x.a && <Tag>{x.group}</Tag>}>
          {x.a && (x.audio ? (done ? <div className="panel"><p className="fr" lang="fr">{x.a.audio}</p></div> : <Player a={x.a} max={2} />) : <Body a={x.a} />)}
          <div className="mt-6"><Blocks blocks={x.blocks} pre={`${x.key}-`} ans={ans} shown={done} set={(k, v) => setAns((s) => ({ ...s, [k]: v }))} /></div>
        </Section>
      ))}
      {!done && <button type="button" className="btn" onClick={finish}>Entregar</button>}
    </Page>
  );
}
