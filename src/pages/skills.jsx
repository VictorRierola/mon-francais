import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { LISTENING_BANK } from "../data/listening.js";
import { READING_QUESTIONS } from "../data/reading-questions.js";
import { READINGS } from "../data/readings.js";
import { SCENARIOS, SCENARIO_BY_ID } from "../data/scenarios.js";
import { TIPO_TO_DEFAULT_SKILL } from "../data/skills.js";
import { SPEAKING_BANK } from "../data/speaking.js";
import { WRITING_BANK } from "../data/writing.js";
import { lookup } from "../logic/gloss.js";
import { useApp } from "../logic/progress.js";
import { speak, stopSpeaking } from "../logic/speech.js";
import { shuffle } from "../logic/text.js";
import { Mic, Volume2, X } from "../ui/icons.jsx";
import { Choice, LinkRow, Meter, Page, Tag } from "../ui/kit.jsx";
import { Questions } from "../ui/questions.jsx";
import { to } from "../ui/route.js";
import { SpeakButton, VoiceContext } from "../ui/speak.jsx";
import { NotFound } from "./misc.jsx";
import { DoneTag, LevelList } from "./practice.jsx";

/* ---------- leitura ---------- */
export function ReadingList() {
  const { progress: p } = useApp();
  return <Page title="Lecturas" back={to("biblioteca")} lead="Textos con audio, traducción y preguntas."><LevelList items={READINGS} start={p.settings.level} render={(r) => <LinkRow key={r.id} lang="fr" href={to("biblioteca", "lecturas", r.id)} title={r.title} sub={<span lang="es">{r.tipo}. <span lang="fr">{r.resumo}</span></span>} right={<DoneTag score={p.done[`rd:${r.id}`]} />} />} /></Page>;
}
/** Parágrafo em que cada palavra pode ser tocada; `proof` marca o trecho que responde à pergunta. */
function Tappable({ text, proofs, active, onWord }) {
  const marks = proofs.map((p) => { const i = text.indexOf(p); return i < 0 ? null : [i, i + p.length]; }).filter(Boolean);
  let at = 0;
  return text.split(/(\p{L}+)/u).map((tok, k) => {
    const from = at; at += tok.length;
    const inside = marks.some(([a, b]) => from >= a && from < b);
    // Num diálogo, cada fala (travessão depois do ponto) começa numa linha nova.
    if (k % 2 === 0) { const m = tok.match(/[.!?…] —(?=[¿¡]|$)/); const turn = m ? m.index + 2 : -1; const next = text[at] || ""; const brk = turn >= 0 && (turn < tok.length - 1 || next !== next.toLowerCase()); return <span key={k} className={inside ? "proof" : ""}>{brk ? <>{tok.slice(0, turn)}<br />{tok.slice(turn)}</> : tok}</span>; }
    return <span key={k} className={`w ${inside ? "proof" : ""} ${active === `${text.length}-${k}` ? "on" : ""}`} onClick={() => onWord(tok, `${text.length}-${k}`)}>{tok}</span>;
  });
}
export function ReadingPage({ id }) {
  const app = useApp();
  const r = READINGS.find((x) => x.id === id);
  const [pt, setPt] = useState(false);
  const [word, setWord] = useState(null);
  const [proofs, setProofs] = useState([]);
  useEffect(() => stopSpeaking, []);
  const questions = useMemo(() => (READING_QUESTIONS[id] || []).map((q) => ({ ...q, skill: q.skill || TIPO_TO_DEFAULT_SKILL[r?.tipo] })), [id]);
  if (!r) return <NotFound />;
  const tap = (w, key) => setWord({ w, key, hits: lookup(w) });
  return (
    <Page title={<span lang="fr">{r.title}</span>} name={r.title} back={to("biblioteca", "lecturas")} backLabel="Lecturas" lead={<span lang="fr">{r.resumo}</span>} aside={<Tag>{r.level}</Tag>}>
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <button type="button" className="btn line" aria-pressed={pt} onClick={() => setPt(!pt)}>{pt ? "Ocultar traducción" : "Mostrar traducción"}</button>
        <span className="soft">Toca una palabra para ver qué significa.</span>
      </div>
      <div className="reader" lang="fr">
        {r.paragraphs.map((p, i) => (
          <div key={i} className="para flex items-start gap-1">
            <div className="flex-1"><p><Tappable text={p.fr} proofs={proofs} active={word?.key} onWord={tap} /></p>{pt && <p lang="es" className="soft text-base mt-1" style={{ fontFamily: "Gabarito" }}>{p.es}</p>}</div>
            <SpeakButton text={p.fr} />
          </div>
        ))}
      </div>
      {word && (
        <div className="gloss mt-4" role="status">
          <div className="flex-1">{word.hits.length ? word.hits.map((h) => <p key={h.fr}><b lang="fr">{h.fr}</b> {h.es}{h.form && <span style={{ opacity: .85 }}> ({h.form})</span>}</p>) : <p><b lang="fr">{word.w}</b> no está en el diccionario de la app. Mira la traducción del párrafo.</p>}</div>
          <SpeakButton text={word.w} /><button type="button" className="say" aria-label="Cerrar" onClick={() => setWord(null)}><X size={18} aria-hidden="true" /></button>
        </div>
      )}
      {questions.length > 0 && <section className="mt-10"><h2 className="mb-1">¿Lo has entendido?</h2><p className="soft mb-5">Responde sin abrir la traducción.</p>
        <Questions items={questions} onAnswer={(_, __, q) => q.proof && setProofs((l) => [...l, q.proof])} onDone={(s) => app.markDone(`rd:${id}`, s)} done={<a className="link" href={to("biblioteca", "lecturas")}>Elegir otra lectura</a>} /></section>}
    </Page>
  );
}

/* ---------- escuta ---------- */
export function ListenList() {
  const { progress: p } = useApp();
  return <Page title="Escucha" back={to("practicar")} lead="Escucha primero sin el texto. La transcripción aparece cuando tú quieras."><LevelList items={LISTENING_BANK} start={p.settings.level} render={(l) => <LinkRow key={l.id} lang="fr" href={to("practicar", "escucha", l.id)} title={l.title} sub={<span lang="es">{l.situacion}</span>} right={<DoneTag score={p.done[`li:${l.id}`]} />} />} /></Page>;
}
export function ListenPage({ id }) {
  const app = useApp();
  const voice = useContext(VoiceContext);
  const l = LISTENING_BANK.find((x) => x.id === id);
  const [plays, setPlays] = useState(0);
  const [show, setShow] = useState(!voice);
  useEffect(() => stopSpeaking, []);
  if (!l) return <NotFound />;
  return (
    <Page title={<span lang="fr">{l.title}</span>} name={l.title} back={to("practicar", "escucha")} backLabel="Escucha" aside={<Tag>{l.level}</Tag>}>
      <div className="panel mb-8">
        {voice ? (
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" className="listen-big" aria-label={plays ? "Escuchar otra vez" : "Escuchar"} onClick={() => { setPlays(plays + 1); speak(l.audioText); }}><Volume2 size={36} aria-hidden="true" /></button>
            <div><p className="font-semibold">{plays ? `Has escuchado ${plays} ${plays === 1 ? "vez" : "veces"}` : "Escucha antes de leer las preguntas"}</p>
              <div className="flex gap-4"><button type="button" className="link min-h-[2.75rem]" onClick={() => { setPlays(plays + 1); speak(l.audioText, { slow: true }); }}>Más despacio</button><button type="button" className="link min-h-[2.75rem]" onClick={stopSpeaking}>Parar</button></div></div>
          </div>
        ) : <p>Este aparato no tiene voz en francés, así que la actividad se convierte en lectura. <a className="link" href={to("ajustes")}>Cómo instalar una voz</a></p>}
        {voice && <button type="button" className="link mt-3 min-h-[2.75rem]" aria-expanded={show} onClick={() => setShow(!show)}>{show ? "Ocultar transcripción" : "Mostrar transcripción"}</button>}
        {show && <div className="fr mt-2 grid gap-1" lang="fr">{l.audioText.split(/\s—\s/).map((s, i) => <p key={i}>{s.replace(/^—\s*/, "")}</p>)}</div>}
      </div>
      <Questions items={l.questions} onDone={(s) => app.markDone(`li:${l.id}`, s)} done={<a className="link" href={to("practicar", "escucha")}>Elegir otro audio</a>} />
    </Page>
  );
}

/* ---------- conversas ---------- */
export function TalkList() {
  const { progress: p } = useApp();
  return <Page title="Conversaciones" back={to("practicar")} lead="Situaciones reales, turno a turno. Solo una respuesta funciona bien en cada momento."><LevelList items={SCENARIOS} start={p.settings.level} render={(s) => <LinkRow key={s.id} href={to("practicar", "conversaciones", s.id)} title={s.title} sub={`${s.place}. ${s.goal}.`} right={<DoneTag score={p.done[`t:${s.id}`]} />} />} /></Page>;
}
export function TalkPage({ id }) {
  const app = useApp();
  const s = SCENARIO_BY_ID[id];
  const opts = useMemo(() => s?.turns.map((t) => shuffle(t.r)) || [], [id]);
  const [turn, setTurn] = useState(0);
  const [tried, setTried] = useState([]);
  const [first, setFirst] = useState(0);
  const [pt, setPt] = useState(false);
  const end = useRef(null);
  useEffect(() => { if (s?.turns[turn]) speak(s.turns[turn].es); if (turn) end.current?.scrollIntoView({ block: "center", behavior: "smooth" }); return stopSpeaking; }, [turn, id]);
  if (!s) return <NotFound />;
  const over = turn >= s.turns.length;
  const pickReply = (o) => {
    const good = o === s.turns[turn].r[0];
    if (!tried.length) { app.answer({ skills: ["interaccion"], correct: good, xp: 8 }); if (good) setFirst(first + 1); }
    if (!good) return setTried([...tried, o]);
    const n = first + (tried.length ? 0 : 1);
    setTried([]); setTurn(turn + 1);
    if (turn + 1 === s.turns.length) app.markDone(`t:${s.id}`, n / s.turns.length);
  };
  const last = tried[tried.length - 1];
  return (
    <Page title={s.title} back={to("practicar", "conversaciones")} backLabel="Conversaciones" lead={`${s.place}. ${s.goal}.`} aside={<Tag>{s.level}</Tag>}>
      <div className="flex items-center gap-4 mb-5"><div className="flex-1"><Meter value={turn} max={s.turns.length} label="Avance de la conversación" /></div><button type="button" className="link min-h-[2.75rem]" aria-pressed={pt} onClick={() => setPt(!pt)}>{pt ? "Ocultar traducción" : "Mostrar traducción"}</button></div>
      <div className="grid gap-3">
        {s.turns.slice(0, turn + 1).map((t, i) => (
          <React.Fragment key={i}>
            <div className="bubble them flex gap-1 items-start"><div className="flex-1"><p className="soft">{s.who}</p><p lang="fr" className="fr">{t.fr}</p>{(pt || i < turn) && <p className="soft">{t.es}</p>}</div><SpeakButton text={t.fr} /></div>
            {i < turn && <div className="bubble me"><p lang="fr" className="fr">{t.r[0].es}</p><p style={{ opacity: .9 }}>{t.r[0].why}</p></div>}
          </React.Fragment>
        ))}
      </div>
      <div ref={end} className="mt-6">
        {!over ? (
          <div role="group" aria-label="Tu respuesta" className="grid gap-2">
            <h2>¿Qué respondes?</h2>
            {opts[turn].map((o) => <button key={o.fr} type="button" disabled={tried.includes(o)} className={`opt ${tried.includes(o) ? "wrong" : ""}`} onClick={() => pickReply(o)}><span><span lang="fr">{o.fr}</span>{pt && o.es && <span className="soft block text-base">{o.es}</span>}</span></button>)}
          </div>
        ) : (
          <div className="note note-plain">
            <h2>Conversación completada</h2>
            <p>{first} de {s.turns.length} respuestas bien a la primera. Ahora lee tus frases en voz alta, como si estuvieras allí.</p>
            <div className="flex flex-wrap gap-3 mt-4"><button type="button" className="btn" onClick={() => { setTurn(0); setFirst(0); setTried([]); window.scrollTo(0, 0); }}>Repetir</button><a className="btn line" href={to("practicar", "conversaciones")}>Otra conversación</a></div>
          </div>
        )}
        <div role="status">{last && <div className="note note-warn mt-3"><p>{last.why}</p></div>}</div>
      </div>
    </Page>
  );
}

/* ---------- escrita e fala ---------- */
const BANK = {
  escrita: { items: WRITING_BANK, title: "Escritura", lead: "Escribe, compara con el modelo y marca los criterios que has cumplido.", key: "wr" },
  fala: { items: SPEAKING_BANK, title: "Habla", lead: "Prepárate, habla en voz alta y compara con el modelo.", key: "sp" },
};
export function ProduceList({ kind }) {
  const { progress: p } = useApp();
  const b = BANK[kind];
  return <Page title={b.title} back={to("practicar")} lead={b.lead}><LevelList items={b.items} start={p.settings.level} render={(x) => <LinkRow key={x.id} lang="fr" href={to("practicar", kind, x.id)} title={x.task} sub={<span lang="es">{kind === "escritura" ? `De ${x.minWords} a ${x.maxWords} palabras` : `Unos ${x.speakTime} segundos`}</span>} right={<DoneTag score={p.done[`${b.key}:${x.id}`]} />} />} /></Page>;
}
function Recorder() {
  const [state, setState] = useState("idle");
  const [url, setUrl] = useState(null);
  const [secs, setSecs] = useState(0);
  const rec = useRef(null);
  useEffect(() => { if (state !== "on") return; const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t); }, [state]);
  useEffect(() => () => { rec.current?.stream.getTracks().forEach((t) => t.stop()); }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  if (!navigator.mediaDevices || !window.MediaRecorder) return <p className="soft">Este navegador no graba audio aquí. Habla en voz alta o usa la grabadora del móvil.</p>;
  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream); const data = [];
      r.ondataavailable = (e) => data.push(e.data);
      r.onstop = () => { stream.getTracks().forEach((t) => t.stop()); setUrl(URL.createObjectURL(new Blob(data, { type: r.mimeType }))); setState("done"); };
      rec.current = r; r.start(); setSecs(0); setState("on");
    } catch { setState("denied"); }
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        {state === "on" ? <button type="button" className="btn danger" onClick={() => rec.current.stop()}>Parar ({secs} s)</button> : <button type="button" className="btn" onClick={start}><Mic size={18} aria-hidden="true" />{state === "done" ? "Grabar otra vez" : "Grabar"}</button>}
        {url && state === "done" && <audio controls src={url} aria-label="Tu grabación" />}
      </div>
      <p className="soft mt-2" role="status">{state === "denied" ? "El micrófono está bloqueado. Permite el acceso en el candado de la barra de direcciones y prueba otra vez." : "La grabación se queda en este aparato y desaparece al salir de la página."}</p>
    </div>
  );
}
export function ProducePage({ kind, id }) {
  const app = useApp();
  const b = BANK[kind];
  const x = b.items.find((y) => y.id === id);
  const draftKey = `mon-francais-borrador-${id}`;
  const [text, setText] = useState(() => { try { return localStorage.getItem(draftKey) || ""; } catch { return ""; } });
  const [model, setModel] = useState(false);
  const [checks, setChecks] = useState([]);
  const [saved, setSaved] = useState(false);
  if (!x) return <NotFound />;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const write = (v) => { setText(v); try { localStorage.setItem(draftKey, v); } catch { /* sem espaço: o texto segue na tela */ } };
  const ready = kind === "habla" || words >= x.minWords;
  return (
    <Page title={<span lang="fr">{x.task}</span>} name={x.task} back={to("practicar", kind)} backLabel={b.title} aside={<Tag>{x.level}</Tag>}>
      <p lang="fr" className="fr text-xl max-w-[60ch]">{x.instructions}</p>
      <p className="note note-tip mt-4 max-w-[60ch]" lang="fr">{x.tips}</p>
      <div className="mt-6 max-w-[46rem]">
        {kind === "escritura" ? (
          <>
            <label htmlFor="txt" className="font-semibold">Tu texto en francés</label>
            <textarea id="txt" lang="fr" rows={9} className="field mt-1" style={{ fontSize: "1.25rem" }} value={text} onChange={(e) => write(e.target.value)} aria-describedby="cnt" spellCheck />
            <p id="cnt" className="soft">{words} palabras. La tarea pide de {x.minWords} a {x.maxWords}. El borrador queda guardado.</p>
          </>
        ) : <><p className="mb-3">Prepárate {x.prepTime} segundos y habla unos {x.speakTime}.</p><Recorder /></>}
        {!model && <button type="button" className="btn mt-5" disabled={!ready} onClick={() => setModel(true)}>Comparar con el modelo</button>}
        {!ready && <p className="soft mt-2">El modelo se abre cuando llegues a {x.minWords} palabras.</p>}
      </div>
      {model && (
        <div className="grid gap-6 mt-8 max-w-[46rem]">
          <div className="panel"><div className="flex justify-between items-start"><h2>Un modelo posible</h2><SpeakButton text={x.modelAnswer} /></div><p lang="fr" className="fr mt-2 whitespace-pre-line">{x.modelAnswer}</p></div>
          <fieldset><legend className="text-xl font-bold mb-2">¿Qué has cumplido?</legend>
            {x.rubric.map((c, i) => <label key={i} className="flex gap-3 items-start py-2 cursor-pointer"><input type="checkbox" className="mt-1 w-5 h-5 shrink-0" style={{ accentColor: "var(--cobalt)" }} disabled={saved} checked={checks.includes(i)} onChange={() => setChecks(checks.includes(i) ? checks.filter((k) => k !== i) : [...checks, i])} /><span lang="fr">{c}</span></label>)}
          </fieldset>
          <div role="status">{saved ? <p className="note note-plain">Registrado: {checks.length} de {x.rubric.length} criterios. {checks.length < x.rubric.length ? "Repítela mañana apuntando a los que faltaron." : "Pasa a una tarea más larga."}</p>
            : <button type="button" className="btn" onClick={() => { const s = checks.length / x.rubric.length; app.answer({ skills: [x.skill], correct: s >= 0.6, xp: 20 }); app.markDone(`${b.key}:${x.id}`, s); setSaved(true); }}>Registrar evaluación</button>}</div>
        </div>
      )}
    </Page>
  );
}
