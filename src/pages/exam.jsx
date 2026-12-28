import React, { useEffect, useMemo, useRef, useState } from "react";
import { READING_QUESTIONS } from "../data/reading-questions.js";
import { READINGS } from "../data/readings.js";
import { SKILL_BY_ID } from "../data/skills.js";
import { buildExam } from "../logic/engine.js";
import { useApp } from "../logic/progress.js";
import { pick, shuffle } from "../logic/text.js";
import { Choice, Meter, Modal, Page, Rows, Section, Tag } from "../ui/kit.jsx";
import { GapText } from "../ui/player.jsx";
import { to } from "../ui/route.js";

const TIME = 900;
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
function make(level, variant) {
  const r = pick(READINGS.filter((x) => x.level === level && READING_QUESTIONS[x.id]));
  const reading = r ? READING_QUESTIONS[r.id].map((q, i) => ({ uid: `r${i}`, reading: r, skills: [q.skill || "informacion"], prompt: "Lee el texto y responde", q: q.q, qLang: "fr", options: shuffle(q.o), answer: q.o[0], optLang: "fr", x: q.x || (q.proof ? `En el texto: “${q.proof}”.` : null) })) : [];
  return [...buildExam(level, variant), ...reading];
}
export function ExamPage() {
  const app = useApp();
  const { progress: p } = app;
  const [level, setLevel] = useState(p.settings.level || "A1");
  const [exam, setExam] = useState(null);
  const [ans, setAns] = useState({});
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [over, setOver] = useState(false);
  const [ask, setAsk] = useState(false);
  const endsAt = useRef(0);
  const head = useRef(null);
  const missing = exam ? exam.filter((q) => !(q.uid in ans)).length : 0;
  function finish() {
    if (over) return;
    setOver(true); setAsk(false); window.scrollTo(0, 0);
    const bySkill = {};
    exam.forEach((q) => {
      const ok = ans[q.uid] === q.answer;
      if (q.uid in ans) app.answer({ key: q.key, skills: q.skills, correct: ok });
      const b = (bySkill[q.skills[0]] ??= { correct: 0, total: 0 }); b.total++; if (ok) b.correct++;
    });
    app.examResult({ level, correct: exam.filter((q) => ans[q.uid] === q.answer).length, total: exam.length, bySkill });
  }
  const finishRef = useRef(finish); finishRef.current = finish;
  useEffect(() => {
    if (!exam || over) return;
    const t = setInterval(() => { const s = Math.max(0, Math.round((endsAt.current - Date.now()) / 1000)); setLeft(s); if (!s) finishRef.current(); }, 500);
    return () => clearInterval(t);
  }, [exam, over]);
  useEffect(() => { if (exam) head.current?.focus({ preventScroll: true }); }, [i, over]);
  const begin = () => { endsAt.current = Date.now() + TIME * 1000; setLeft(TIME); setAns({}); setI(0); setOver(false); setExam(make(level, p.settings.variant)); };

  if (!exam) return (
    <main className="main"><Page title="Prueba rápida" back={to("practicar")} lead="Gramática, vocabulario y lectura, sin pistas ni corrección hasta el final. Sirve para medir, no para aprender.">
      <Choice label="Nivel" value={level} onChange={setLevel} options={["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => [l, l])} />
      <button type="button" className="btn mt-6" onClick={begin}>Empezar la prueba</button>
      <Section title="Antes de un examen oficial">
        <ul className="grid gap-2 max-w-[65ch]">
          <li className="li">El DELF, el DALF, el TCF y el TEF evalúan leer, escuchar, escribir y hablar. Alterna las cuatro, no solo tu favorita.</li>
          <li className="li">En las lecturas, responde antes de abrir la traducción. En el examen no existe.</li>
          <li className="li">Lee la explicación también cuando aciertes: lo que ayuda en el examen es la regla, no la frase.</li>
          <li className="li">Haz una prueba por semana. Sube de nivel solo cuando pases del 80 %.</li>
        </ul>
      </Section>
    </Page></main>
  );
  if (over) {
    const ok = exam.filter((q) => ans[q.uid] === q.answer).length; const pct = Math.round((ok / exam.length) * 100);
    const weak = [...new Set(exam.filter((q) => ans[q.uid] !== q.answer).map((q) => q.skills[0]))];
    return (
      <main className="main"><Page title={`${ok} de ${exam.length}, ${pct}%`} name="Resultado da prova" back={to("practicar")} lead={pct >= 80 ? `El nivel ${level} está firme. Puedes ir a por el siguiente.` : pct >= 60 ? `Aprobarías el ${level}, por poco margen.` : `O ${level} todavía necesita práctica. Empieza por los temas de abajo.`}>
        {weak.length > 0 && <p className="mb-4">Temas con fallos: {weak.map((s) => SKILL_BY_ID[s]?.label.toLowerCase()).filter(Boolean).join(", ")}.</p>}
        <div className="flex flex-wrap gap-3 mb-6"><a className="btn" href={to("practicar", "sesion", "weak")}>Entrenar puntos débiles</a><button type="button" className="btn line" onClick={() => setExam(null)}>Hacer otra prueba</button></div>
        <Rows>{exam.map((q) => { const good = ans[q.uid] === q.answer; return <div key={q.uid} className="row" style={{ alignItems: "start" }}><Tag tone={good ? "ok" : "no"}>{good ? "Bien" : "Mal"}</Tag><div className="grow"><p lang={q.qLang === "fr" ? "fr" : undefined}>{q.q.includes("___") ? <GapText text={q.q} fill={q.answer} tone="right" /> : q.q}</p>{!q.q.includes("___") && <p><b lang={q.optLang === "fr" ? "fr" : undefined}>{q.answer}</b></p>}{!good && <p className="soft">{ans[q.uid] ? `Has marcado: ${ans[q.uid]}` : "Sin respuesta"}</p>}{q.x && <p>{q.x}</p>}</div></div>; })}</Rows>
      </Page></main>
    );
  }
  const q = exam[i];
  return (
    <main className="stage">
      <div className="stage-top"><b className={left < 60 ? "" : "soft"} style={left < 60 ? { color: "var(--no)" } : undefined}><span className="vh">Tiempo restante </span><span className="tabular-nums">{clock(left)}</span></b><div className="flex-1"><Meter value={exam.length - missing} max={exam.length} label="Respondidas" /></div><button type="button" className="btn line" onClick={() => setAsk(true)}>Entregar</button></div>
      <div className="stage-body">
        <div className="glyph" aria-hidden="true">¿</div>
        <div><p className="soft">Pregunta {i + 1} de {exam.length}. {q.prompt}</p>
          {q.reading && <div lang="fr" className="reader panel my-4 max-h-[40vh] overflow-y-auto" tabIndex={0} aria-label="Texto" style={{ fontSize: "1.15rem" }}>{q.reading.paragraphs.map((x, k) => <p key={k}>{x.fr}</p>)}</div>}
          <h1 ref={head} tabIndex={-1} className="ask" lang={q.qLang === "fr" ? "fr" : "es"}>{q.q.includes("___") ? <GapText text={q.q} /> : q.q}</h1>{q.note && <p className="soft mt-1">{q.note}</p>}{q.hint && <p lang="fr"><b>{q.hint}</b></p>}</div>
        <div className="full"><div className="opts" role="group" aria-label="Opciones">{q.options.map((o) => <button key={o} type="button" aria-pressed={ans[q.uid] === o} className={`opt ${ans[q.uid] === o ? "sel" : ""}`} onClick={() => setAns({ ...ans, [q.uid]: o })}><span lang={q.optLang === "fr" ? "fr" : undefined}>{o}</span></button>)}</div>
          <div className="flex justify-between gap-3 mt-7"><button type="button" className="btn line" disabled={!i} onClick={() => setI(i - 1)}>Anterior</button>{i + 1 < exam.length ? <button type="button" className="btn" onClick={() => setI(i + 1)}>Siguiente</button> : <button type="button" className="btn" onClick={() => setAsk(true)}>Entregar</button>}</div></div>
      </div>
      <Modal open={ask} onClose={() => setAsk(false)} title="¿Entregar la prueba?"><p>{missing ? `Faltan ${missing} ${missing === 1 ? "pregunta" : "preguntas"} sin respuesta.` : "Todas las preguntas están respondidas."}</p><div className="flex flex-wrap gap-3 mt-5"><button type="button" className="btn" onClick={finish}>Entregar</button><button type="button" className="btn line" onClick={() => setAsk(false)}>Volver a la prueba</button></div></Modal>
    </main>
  );
}
