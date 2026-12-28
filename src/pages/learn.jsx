import React, { useMemo, useState } from "react";
import { TOPIC_BY_ID, TOPIC_GROUPS, TOPICS } from "../data/topics.js";
import { Errors, Rich, Table } from "../examenes/parts.jsx";
import { CSS as EX } from "../examenes/styles.js";
import { DRILLS } from "../logic/engine.js";
import { masteryLevel, useApp } from "../logic/progress.js";
import { clean, stripAccents } from "../logic/text.js";
import { Empty, LinkRow, Page, Rows, Section, Sub, Tag } from "../ui/kit.jsx";
import { to } from "../ui/route.js";
import { SearchBox } from "../ui/search.jsx";
import { SpeakButton } from "../ui/speak.jsx";
import { LessonVideos } from "../views/video-card.jsx";
import { NotFound } from "./misc.jsx";

export const LearnTabs = ({ at }) => (
  <Sub label="Aprender">
    {[["ruta", "Mi ruta", to("aprender")], ["teoria", "Gramática", to("aprender", "teoria")], ["sonidos", "Pronunciación", to("aprender", "sonidos")], ["videos", "Vídeos", to("biblioteca", "videos")]].map(([id, label, href]) => <a key={id} href={href} aria-current={at === id ? "page" : undefined}>{label}</a>)}
  </Sub>
);
/** La explicación de un módulo: texto, tablas y ejemplos con audio. */
export const Parts = ({ parts }) => parts.map((x, i) => (
  <section key={i} className={parts[i + 1] && !parts[i + 1].h ? "mb-3" : "mb-7"}>{x.h && <h3 className="text-xl font-bold mb-2">{x.h}</h3>}
    {x.p?.map((t) => <p key={t} className="max-w-[65ch] mb-3"><Rich>{t}</Rich></p>)}
    {x.table && <Table label={x.h || parts[i - 1].h} head={x.head} rows={x.table} />}
    {x.ex && <ul className="grid gap-2 mt-3">{x.ex.map(([a, b]) => <li key={a} className="flex items-center gap-2"><SpeakButton text={a} /><span><span lang="fr" className="font-semibold">{a}</span><br /><span className="soft">{b}</span></span></li>)}</ul>}
  </section>));

const STATE = { flojo: ["Reforzar", "sun"], curso: ["En curso", ""], firme: ["Firme", "ok"] };
const norm = (s) => stripAccents(clean(s));
const TEXT = new Map(TOPICS.map((t) => [t.id, norm([t.title, t.hint, ...t.m.parts.flatMap((x) => [x.h || "", ...(x.p || []), ...(x.head || []), ...(x.table || []).flat(), ...(x.ex || []).flat()])].join(" ").replace(/\*\*/g, ""))]));
export function TheoryPage() {
  const { progress } = useApp();
  const [q, setQ] = useState("");
  const query = norm(q);
  const hits = useMemo(() => (query ? TOPICS.filter((t) => TEXT.get(t.id).includes(query)).sort((a, b) => norm(b.title).includes(query) - norm(a.title).includes(query)) : []), [query]);
  const Row = (t) => { const st = STATE[masteryLevel(progress.skillMastery[t.skill])]; return <LinkRow key={t.id} href={to("aprender", "tema", t.id)} title={t.title} sub={t.hint} left={<Tag>{t.level}</Tag>} right={st && <span className="hidden sm:inline"><Tag tone={st[1]}>{st[0]}</Tag></span>} />; };
  return (
    <Page title="Gramática" lead="Todas las explicaciones, pensadas para quien habla español: lo que se parece, lo que cambia y lo que engaña.">
      <LearnTabs at="teoria" />
      <SearchBox value={q} onChange={setQ} label="Buscar: partitivo, subjonctif, dont…" />
      {query ? <div className="mt-5">{hits.length ? <Rows>{hits.map(Row)}</Rows> : <Empty title="Nada con esas palabras">Prueba el nombre en francés o en español: imparfait, comparativo, liaison.</Empty>}</div>
        : TOPIC_GROUPS.map((g) => <Section key={g.id} title={g.title} className="mt-8"><Rows>{TOPICS.filter((t) => t.group === g.id).map(Row)}</Rows></Section>)}
    </Page>
  );
}
export function TopicPage({ id }) {
  const t = TOPIC_BY_ID[id];
  if (!t) return <NotFound />;
  const group = TOPICS.filter((x) => x.group === t.group), after = group[group.indexOf(t) + 1];
  return (
    <Page title={t.title} back={to("aprender", "teoria")} backLabel="Gramática" lead={`${t.hint}.`} aside={<Tag>{t.level}</Tag>}>
      <style>{EX}</style>
      <article><Parts parts={t.m.parts} /></article>
      <Section title="Errores frecuentes"><Errors list={t.m.mistakes} /></Section>
      <div className="mt-8 flex flex-wrap gap-3 items-center">
        <a className="btn" href={to("aprender", "ruta", "modulo", id)}>Abrir el módulo con ejercicios</a>
        {DRILLS.some((d) => d.skill === t.skill) && <a className="btn line" href={to("practicar", "sesion", "skill", t.skill)}>Practicar este tema</a>}
        {after && <a className="link py-3" href={to("aprender", "tema", after.id)}>Siguiente: {after.title}</a>}
      </div>
      <LessonVideos topic={id} />
    </Page>
  );
}
