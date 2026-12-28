// Laboratorio de pronunciación: un sonido por página, con ejemplos, parejas que se confunden, prueba de oído y micrófono.
import React, { useContext, useMemo, useState } from "react";
import { SOUNDS, SOUND_GROUPS } from "../data/sonidos.js";
import { Rich } from "../examenes/parts.jsx";
import { useApp } from "../logic/progress.js";
import { speak } from "../logic/speech.js";
import { shuffle } from "../logic/text.js";
import { Volume2 } from "../ui/icons.jsx";
import { Dot, LinkRow, Page, Rows, Section, Tag } from "../ui/kit.jsx";
import { Recorder, RecognitionNote, SayIt } from "../ui/recorder.jsx";
import { to } from "../ui/route.js";
import { SpeakButton, VoiceContext } from "../ui/speak.jsx";
import { LearnTabs } from "./learn.jsx";
import { NotFound } from "./misc.jsx";
import { DoneTag } from "./practice.jsx";

export function SoundsPage({ id }) { return id ? <SoundPage key={id} id={id} /> : <SoundList />; }
function SoundList() {
  const { progress: p } = useApp();
  return (
    <Page title="Pronunciación" lead="Un sonido cada vez: cómo se coloca la boca, cómo se escribe y con qué se confunde.">
      <LearnTabs at="sonidos" />
      {SOUND_GROUPS.map(([g, title]) => <Section key={g} title={title}><Rows>{SOUNDS.filter((s) => s.g === g).map((s) => <LinkRow key={s.id} href={to("aprender", "sonidos", s.id)} title={s.title} sub={s.sub} left={<Dot on={!!p.done[`so:${s.id}`]} />} right={<DoneTag score={p.done[`so:${s.id}`]} />} />)}</Rows></Section>)}
    </Page>
  );
}
/** Suena una de las dos palabras: ¿cuál? Entrena el oído antes que la boca. */
function Ear({ s }) {
  const app = useApp();
  const rounds = useMemo(() => shuffle([...s.pairs, ...s.pairs]).slice(0, 6).map((p) => { const two = [p[0], p[2]]; return { two, right: two[Math.random() < 0.5 ? 0 : 1] }; }), [s.id]);
  const [i, setI] = useState(0); const [pick, setPick] = useState(null); const [ok, setOk] = useState(0); const [heard, setHeard] = useState(false);
  const over = i >= rounds.length, r = rounds[i];
  if (over) return <div className="note note-plain" role="status"><p><b>{ok} de {rounds.length} bien.</b> {ok >= 5 ? "Tu oído ya las distingue." : "Escucha otra vez las parejas de arriba, despacio, y repite."}</p><button type="button" className="link min-h-[2.75rem]" onClick={() => { setI(0); setOk(0); setPick(null); setHeard(false); }}>Repetir</button></div>;
  const choose = (w) => { if (pick) return; setPick(w); const good = w === r.right, n = ok + good; if (good) setOk(n); app.answer({ skills: ["sonidos"], correct: good }); if (i + 1 === rounds.length) app.markDone(`so:${s.id}`, n / rounds.length); };
  return (
    <div className="panel">
      <p className="soft mb-3">{i + 1} de {rounds.length}. Escucha y elige lo que has oído.</p>
      <div className="flex flex-wrap items-center gap-4"><button type="button" className="listen-big" aria-label="Escuchar la palabra" onClick={() => { setHeard(true); speak(r.right); }}><Volume2 size={36} aria-hidden="true" /></button>
        <div className="flex flex-wrap gap-3" role="group" aria-label="Opciones">{r.two.map((w) => <button key={w} type="button" className={`opt ${pick ? (w === r.right ? "right" : w === pick ? "wrong" : "") : ""}`} disabled={!heard || !!pick} onClick={() => choose(w)}><span lang="fr">{w}</span></button>)}</div></div>
      <div role="status">{pick && <p className="mt-3"><b style={{ color: pick === r.right ? "var(--ok)" : "var(--no)" }}>{pick === r.right ? "Bien." : `Era: ${r.right}.`}</b></p>}</div>
      {pick && <button type="button" className="btn mt-3" onClick={() => { setPick(null); setHeard(false); setI(i + 1); }}>{i + 1 < rounds.length ? "Siguiente" : "Ver el resultado"}</button>}
    </div>
  );
}
function SoundPage({ id }) {
  const s = SOUNDS.find((x) => x.id === id), voice = useContext(VoiceContext), app = useApp();
  if (!s) return <NotFound />;
  const next = SOUNDS[SOUNDS.indexOf(s) + 1];
  return (
    <Page title={s.title} back={to("aprender", "sonidos")} backLabel="Pronunciación" lead={s.sub} aside={s.ipa && <Tag>{s.ipa}</Tag>}>
      <div className="grid gap-3 max-w-[65ch]">{s.how.map((t) => <p key={t}><Rich>{t}</Rich></p>)}</div>
      {s.es && <div className="note note-warn mt-5 max-w-[65ch]"><p className="note-h">Si hablas español</p><p><Rich>{s.es}</Rich></p></div>}
      {s.spell && <Section title="Cómo se escribe"><ul className="grid gap-2">{s.spell.map(([a, b]) => <li key={a} className="li"><b lang="fr">{a}</b>: <span lang="fr">{b}</span></li>)}</ul></Section>}
      <Section title="Escucha y repite"><ul className="rows" role="list">{s.words.map(([f, e]) => <li key={f} className="row"><SpeakButton text={f} /><span className="grow"><b lang="fr">{f}</b><br /><span className="soft">{e}</span></span></li>)}</ul></Section>
      {s.pairs && <><Section title="Parejas que se confunden"><ul className="grid gap-1">{s.pairs.map(([a, ea, b, eb]) => <li key={a + b} className="flex flex-wrap items-center gap-x-2"><SpeakButton text={a} /><span><b lang="fr">{a}</b>, {ea}</span><SpeakButton text={b} /><span><b lang="fr">{b}</b>, {eb}</span></li>)}</ul></Section>
        {voice && <Section title="Prueba de oído"><Ear s={s} /></Section>}</>}
      <Section title="Ahora tú">
        <div className="grid gap-5">{s.say.map(([f, e]) => <div key={f}><p className="flex items-center gap-2 mb-2"><SpeakButton text={f} /><SpeakButton text={f} slow size={14} /><span><b lang="fr" className="text-lg">{f}</b><br /><span className="soft">{e}</span></span></p><SayIt text={f} onResult={(x) => { app.answer({ skills: [s.g === "ritmo" ? "enlace" : "sonidos"], correct: x >= 0.85 }); if (!s.pairs) app.markDone(`so:${s.id}`, x); }} /></div>)}</div>
        <div className="mt-6"><Recorder /></div><div className="mt-4"><RecognitionNote /></div>
        {!s.pairs && !app.progress.done[`so:${s.id}`] && <button type="button" className="btn line mt-4" onClick={() => app.markDone(`so:${s.id}`)}>Ya lo he practicado</button>}
      </Section>
      {next && <p className="mt-8"><a className="link inline-block py-2" href={to("aprender", "sonidos", next.id)}>Siguiente: {next.title}</a></p>}
    </Page>
  );
}
