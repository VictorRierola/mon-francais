import React, { useMemo, useState } from "react";
import { CATEGORY_ORDER, VOCAB } from "../data/vocab.js";
import { LEVELS } from "../data/levels.js";
import { VERBS } from "../data/verbs.js";
import { VIDEOS, VIDEO_CATEGORIES } from "../data/videos.js";
import { READINGS } from "../data/readings.js";
import { isPron, participePresent } from "../logic/conjugation.js";
import { knownWords, useApp } from "../logic/progress.js";
import { FORMS, PERSONS, TENSES, TENSE_BY_ID, TENSE_ES, examplesFor, imperatif, imperatifNegatif, plain, spellings, withSubject } from "../logic/tenses.js";
import { stripAccents } from "../logic/text.js";
import { Check } from "../ui/icons.jsx";
import { Choice, Empty, LinkRow, Meter, Page, Rows, Section, Tag } from "../ui/kit.jsx";
import { to } from "../ui/route.js";
import { SearchBox } from "../ui/search.jsx";
import { SpeakButton } from "../ui/speak.jsx";
import { VideoCard } from "../views/video-card.jsx";
import { NotFound } from "./misc.jsx";

const norm = (s) => stripAccents(s.toLowerCase()).replace(/’/g, "'");
const BY_CAT = {};
VOCAB.forEach((v) => (BY_CAT[v.cat] ??= []).push(v));
for (const c in BY_CAT) if (c !== "Números") BY_CAT[c].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));

const ICON = Object.fromEntries(Object.entries(BY_CAT).map(([c, l]) => [c, l.find((v) => v.emoji)?.emoji || "💬"]));
export function LibraryPage() {
  const { progress: p } = useApp();
  const known = knownWords(p).size;
  return (
    <Page title="Biblioteca" lead="Todo para consultar, con audio.">
      <Rows>
        <LinkRow href={to("biblioteca", "vocabulario")} title="Vocabulario" sub={`${VOCAB.length} palabras y expresiones por tema. Conoces ${known}.`} />
        <LinkRow href={to("biblioteca", "verbos")} title="Verbos" sub={`${VERBS.length} verbos conjugados en ${TENSES.length} tiempos, con frases`} />
        <LinkRow href={to("biblioteca", "lecturas")} title="Lecturas" sub={`${READINGS.length} textos con preguntas`} />
        <LinkRow href={to("biblioteca", "videos")} title="Vídeos" sub={`${VIDEOS.length} clases de YouTube elegidas por tema`} />
        <LinkRow href={to("aprender", "teoria")} title="Gramática" sub="Todas las explicaciones, con buscador" />
        <LinkRow href={to("aprender", "sonidos")} title="Pronunciación" sub="Los sonidos del francés, uno a uno, con prueba de oído" />
      </Rows>
    </Page>
  );
}

const WordRow = React.memo(function WordRow({ v, known, onToggle }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="long">
      <div className="row !gap-1">
        <button type="button" className="grow flex items-center gap-3 text-left min-h-[2.75rem]" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span aria-hidden="true" className="text-xl min-w-7 whitespace-nowrap text-center shrink-0">{v.emoji}</span>
          <span className="min-w-0 [overflow-wrap:anywhere]"><span lang="fr" className="font-semibold block">{v.fr}</span><span className="soft block">{v.es}{v.en && <i>, {v.en}</i>}</span></span>
        </button>
        <SpeakButton text={v.fr} />
        <button type="button" className="min-h-[2.75rem] px-3 rounded-lg font-semibold inline-flex items-center gap-1" style={known ? { color: "var(--ok)", background: "var(--ok-wash)" } : { color: "var(--cobalt)" }} aria-pressed={known} aria-label={`Ya la sé: ${v.fr}`} onClick={() => onToggle(v.fr)}>{known && <Check size={16} aria-hidden="true" />}Ya la sé</button>
      </div>
      {open && <div className="px-5 pb-4 sm:pl-16 grid gap-2">
        <p className="soft">Nivel {v.level}{v.gender && `, ${v.gender === "m" ? "masculino" : "femenino"}`}{v.plural && <>, plural <span lang="fr">{v.plural}</span></>}{v.ph && <>, suena más o menos [{v.ph}]</>}</p>
        {[["Sinónimos", v.syn], ["Contrarios", v.ant], ["Se combina con", v.col], ["Familia", v.fam]].map(([t, l]) => l && <p key={t}>{t}: <span lang="fr">{l}</span></p>)}
        {v.nota && <p className="note note-tip">{v.nota}</p>}
        {v.examples.map((e) => <div key={e.fr} className="flex justify-between gap-2"><div><p lang="fr" className="fr">{e.fr}</p><p className="tr">{e.es}</p></div><SpeakButton text={e.fr} /></div>)}
      </div>}
    </div>
  );
});
export function VocabPage({ cat }) {
  const { progress: p, toggleWord } = useApp();
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");
  const known = useMemo(() => knownWords(p), [p.srs, p.learnedVocab]);
  const query = norm(q.trim());
  const pool = cat ? BY_CAT[cat] : VOCAB;
  const hits = useMemo(() => (!pool ? [] : pool.filter((v) => (!level || v.level === level) && (!query || norm(v.fr).includes(query) || norm(v.es).includes(query) || norm(v.en || "").includes(query)))
    .sort((a, b) => (query ? score(a, query) - score(b, query) : 0))), [query, level, cat]);
  if (cat && !pool) return <NotFound />;
  const showList = cat || query;
  return (
    <Page title={cat || "Vocabulario"} back={cat ? to("biblioteca", "vocabulario") : to("biblioteca")} backLabel={cat ? "Vocabulario" : "Biblioteca"}
      aside={cat && <a className="btn" href={to("practicar", "sesion", "cat", cat)}>Practicar estas palabras</a>}
      lead={cat ? `${pool.filter((v) => known.has(v.fr)).length} de ${pool.length} conocidas. Toca una palabra para ver ejemplos y notas.` : null}>
      <SearchBox value={q} onChange={setQ} label={cat ? "Buscar en este tema" : "Buscar en francés, español o inglés"} />
      {showList && <div className="my-4"><Choice label="Nivel" value={level} onChange={setLevel} options={[["", "Todos"], ...LEVELS.filter((l) => pool.some((v) => v.level === l)).map((l) => [l, l])]} /></div>}
      {!showList ? (
        <div className="mt-6"><Rows>{CATEGORY_ORDER.filter((c) => BY_CAT[c]).map((c) => {
          const n = BY_CAT[c].filter((v) => known.has(v.fr)).length;
          return <LinkRow key={c} href={to("biblioteca", "vocabulario", c)} title={c} left={<span aria-hidden="true" className="text-2xl w-8 text-center">{ICON[c]}</span>} right={<span className="w-24 sm:w-40"><span className="soft block text-right">{n}/{BY_CAT[c].length}</span><Meter value={n} max={BY_CAT[c].length} label={`Palabras conocidas de ${c}`} /></span>} />;
        })}</Rows></div>
      ) : hits.length ? <ul className="rows" role="list">{hits.slice(0, 150).map((v) => <li key={v.fr}><WordRow v={v} known={known.has(v.fr)} onToggle={toggleWord} /></li>)}{hits.length > 150 && <li className="row soft">Mostrando 150 de {hits.length}. Escribe más letras para afinar.</li>}</ul>
        : <div className="mt-4"><Empty title="No hay resultados">Revisa la escritura o busca la palabra en español.</Empty></div>}
    </Page>
  );
}
const score = (v, q) => (norm(v.fr) === q || norm(v.es) === q ? 0 : norm(v.fr).replace(/^(le |la |les |l')/, "").startsWith(q) || norm(v.es).startsWith(q) ? 1 : 2);

/** Todas las formas de un verbo, sin acentos, para buscarlo por una forma cualquiera. Se calcula en la primera búsqueda. */
let forms = null;
const formsOf = () => (forms ??= new Map(VERBS.map((v) => [v.inf, new Set(Object.values(FORMS).flatMap((f) => f(v)).filter(Boolean).flatMap(spellings).concat(v.pp).flatMap((f) => [norm(f), norm(f).replace(/^(me|te|se|nous|vous) |^[mts]'/, "")]))])));
export function VerbsPage() {
  const { progress: p } = useApp();
  const [q, setQ] = useState("");
  const [level, setLevel] = useState(p.settings.level === "C2" ? "C1" : p.settings.level || "A1");
  const query = norm(q.trim()).replace(/^(je|tu|il|elle|on|nous|vous|ils|elles) (?=.)|^j'(?=.)/, "");
  const list = VERBS.filter((v) => (query ? norm(v.inf).includes(query) || norm(v.es).includes(query) || formsOf().get(v.inf).has(query) : v.level === level));
  return (
    <Page title="Verbos" back={to("biblioteca")} backLabel="Biblioteca" lead={`${VERBS.length} verbos en ${TENSES.length} tiempos. Escribe cualquier forma y te lleva a su infinitivo.`}>
      <SearchBox value={q} onChange={setQ} label="Buscar verbo, traducción o forma" />
      {!query && <div className="my-4"><Choice label="Nivel" value={level} onChange={setLevel} options={LEVELS.filter((l) => VERBS.some((v) => v.level === l)).map((l) => [l, l])} /></div>}
      <div className="mt-4">{list.length ? <Rows>{list.map((v) => <LinkRow key={v.inf} href={to("biblioteca", "verbos", v.inf)} title={v.inf} lang="fr" sub={v.es} right={p.learnedVerbs.includes(v.inf) || p.srs["b:" + v.inf]?.reps >= 2 ? <Tag tone="ok">Ya lo sé</Tag> : null} />)}</Rows> : <Empty title="Ningún verbo encontrado">Prueba el infinitivo, como parler, o la traducción.</Empty>}</div>
    </Page>
  );
}
const SUBJ = ["subjonctif", "subjpasse", "subjimparfait"];
const groupOf = (v) => { const b = v.inf.replace(/^se |^s'/, "").split(" ")[0]; return b === "aller" ? "Irregular, aunque termina en -er" : /er$/.test(b) ? "Primer grupo, en -er" : /ir$/.test(b) && /issons$/.test(v.pr[3]?.split(" ").pop() || "") ? "Segundo grupo, en -ir con -iss-" : "Tercer grupo, irregular"; };
export function VerbPage({ inf, tense: initial }) {
  const { progress: p, toggleVerb } = useApp();
  const v = VERBS.find((x) => x.inf === inf);
  const [tense, setTense] = useState(TENSE_BY_ID[initial] ? initial : "present");
  if (!v) return <NotFound />;
  const t = TENSE_BY_ID[tense], known = p.learnedVerbs.includes(inf), imp = tense === "imperatif", aff = imperatif(v);
  const list = imp ? null : t.forms(v), ex = examplesFor(v, tense).filter(Boolean), shown = ex.length ? ex : tense === "present" && v.frase ? [{ fr: v.frase[0], es: v.frase[1] }] : [];
  const pr = participePresent(v);
  return (
    <Page title={<span lang="fr">{inf}</span>} name={inf} back={to("biblioteca", "verbos")} backLabel="Verbos" lead={v.es}
      aside={<div className="flex gap-2"><SpeakButton text={inf} size={24} /><button type="button" className="btn line" aria-pressed={known} onClick={() => toggleVerb(inf)}>{known && <Check size={18} aria-hidden="true" />}Ya lo sé</button></div>}>
      <ul className="grid gap-1 mb-5">
        <li className="li">{groupOf(v)}. Nivel {v.level}.</li>
        <li className="li">Compuestos con <b lang="fr">{v.aux}</b>, participio <b lang="fr">{v.pp}</b>{pr && <>, participio presente <b lang="fr">{pr}</b></>}.{v.aux === "être" && !isPron(v) && " El participio concuerda con el sujeto."}</li>
        {v.prep && <li className="li">{v.prep}</li>}
      </ul>
      <Choice label="Tiempo verbal" value={tense} onChange={setTense} options={TENSES.map((x) => [x.id, x.label])} />
      <div className="grid gap-8 mt-6 lg:grid-cols-[1fr_1.2fr]">
        <div>
          {imp && !aff ? <p className="note note-plain">Este verbo no se usa para dar órdenes.</p> : (
            <table className="conj"><caption className="text-left font-bold mb-2">{t.label} <span className="soft font-normal">({TENSE_ES[tense]})</span></caption><tbody>
              {imp ? aff.map((f, i) => <tr key={f}><th scope="row" lang="fr">{["tu", "nous", "vous"][i]}</th><td lang="fr">{f}<small lang="fr">{imperatifNegatif(v)[i]}</small></td><td className="w-10"><SpeakButton text={f} /></td></tr>)
                : PERSONS.map((person, i) => !list[i] ? null : (
                  <tr key={person}><th scope="row" lang="fr">{person}</th><td lang="fr">{withSubject(i, list[i], SUBJ.includes(tense))}{tense === "present" && v.esPr && <small lang="es">{v.esPr[i]}</small>}</td><td className="w-10"><SpeakButton text={plain(withSubject(i, list[i], SUBJ.includes(tense)))} /></td></tr>
                ))}
            </tbody></table>)}
          <div className="flex flex-wrap gap-3 mt-5">{!(imp && !aff) && <a className="btn" href={to("practicar", "sesion", "tense", tense, inf)}>Practicar {inf}</a>}<a className="link py-3" href={to("aprender", "tema", t.topic)}>Cuándo usar este tiempo</a></div>
        </div>
        {shown.length > 0 && <div>
          <h2 className="mb-2">En frases</h2>
          {shown.map((e) => <div key={e.fr} className="flex justify-between gap-2 py-2.5 border-b" style={{ borderColor: "var(--line)" }}><div><p lang="fr" className="fr">{e.fr}</p><p className="tr">{e.es}</p></div><SpeakButton text={e.fr} /></div>)}
        </div>}
      </div>
    </Page>
  );
}
export function VideosPage() {
  const [cat, setCat] = useState("Gramática");
  return (
    <Page title="Vídeos" back={to("biblioteca")} backLabel="Biblioteca" lead="Clases de profesores en YouTube. Necesitan internet.">
      <Choice label="Tema" value={cat} onChange={setCat} options={VIDEO_CATEGORIES.map((c) => [c, c])} />
      <div className="grid gap-6 mt-6 sm:grid-cols-2 lg:grid-cols-3">{VIDEOS.filter((v) => v.category === cat).map((v) => <VideoCard key={v.id} video={v} />)}</div>
    </Page>
  );
}
