import React, { useMemo } from "react";
import { VOCAB } from "../data/vocab.js";
import { dayKey, daysAgo, todayKey } from "../logic/dates.js";
import { AccountNudge } from "./account.jsx";
import { ExamsToday } from "../examenes/index.jsx";
import { RouteToday } from "../ruta/paginas.jsx";
import { newWords, reviewCount } from "../logic/engine.js";
import { computeStreak, useApp, weakSkills } from "../logic/progress.js";
import { LinkRow, Meter, Page, Rows, Section, Tag } from "../ui/kit.jsx";
import { to } from "../ui/route.js";
import { SpeakButton } from "../ui/speak.jsx";

const IDIOMS = VOCAB.filter((v) => v.cat === "Expresiones idiomáticas" && v.ex);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export function TodayPage() {
  const { progress: p } = useApp();
  const due = useMemo(() => reviewCount(p), [p.srs]);
  const done = p.activity[todayKey()] || 0;
  const goal = p.settings.goal;
  const streak = computeStreak(p.activity, p.streakBonus);
  const weak = weakSkills(p).slice(0, 3);
  const news = Math.min(newWords(p, p.settings.level || "A1", 3).length, due > 6 ? 2 : 3);
  const idiom = IDIOMS[Math.floor(daysAgo(0) / 86400000) % IDIOMS.length];
  const first = p.exercises.total === 0;
  const met = done >= goal;
  return (
    <><p className="brand-top">Mon Français <span>del A1 al C2</span></p>
    <Page title={first ? "Empieza por aquí" : met ? "Meta de hoy cumplida" : "Hoy"}>
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section className="today">
          <span className="mark" aria-hidden="true">{met ? "»" : "«"}</span>
          <h2 className="text-3xl mb-2">{first ? "Tu primera lección" : met ? "¿Otra ronda?" : "Lección de hoy"}</h2>
          <p className="text-lg mb-6">{due > 0 ? `${plural(Math.min(due, 7), "repaso pendiente", "repasos pendientes")}, ${plural(news, "palabra nueva", "palabras nuevas")} y gramática de tu nivel.` : `${plural(news, "palabra nueva", "palabras nuevas")}, gramática y verbos de tu nivel.`} Son unos cinco minutos.</p>
          <a className="btn sun" href={to("practicar", "sesion", "daily")}>{first ? "Empezar" : met ? "Seguir estudiando" : "Empezar la lección"}</a>
          {due > 7 && <p className="mt-4">Hay {due} elementos por repasar. <a className="underline font-semibold" href={to("practicar", "sesion", "review")}>Solo repasar</a></p>}
        </section>
        <section className="panel flex flex-col justify-between gap-5">
          <div>
            <h2 className="mb-1">Meta del día</h2>
            <p className="mb-2">{done} de {goal} respuestas</p>
            <Meter value={done} max={goal} label="Meta del día" tone={met ? "ok" : ""} />
          </div>
          <div>
            <h2 className="mb-2">{streak > 0 ? `${plural(streak, "día seguido", "días seguidos")}` : "Tu semana"}</h2>
            <ul className="week" role="list">
              {[6, 5, 4, 3, 2, 1, 0].map((n) => {
                const d = daysAgo(n); const on = !!p.activity[dayKey(d)];
                return <li key={n} className={`${on ? "on" : ""} ${n === 0 ? "now" : ""}`}><b>{d.getDate()}</b><span aria-hidden="true">{["dom", "lun", "mar", "mié", "jue", "vie", "sáb"][d.getDay()]}</span><span className="vh">{on ? "estudiado" : "sin estudio"}</span></li>;
              })}
            </ul>
          </div>
        </section>
      </div>
      <RouteToday />
      <AccountNudge />
      <ExamsToday />

      <div className="grid gap-x-8 lg:grid-cols-2">
        {weak.length > 0 && (
          <Section title="Conviene reforzar">
            <Rows>{weak.map((s) => <LinkRow key={s.id} href={to("practicar", "sesion", "skill", s.id)} title={s.label} sub={`${s.m.correct} de ${s.m.total} bien`} right={<Tag tone="sun">Entrenar</Tag>} />)}</Rows>
          </Section>
        )}
        <Section title="Expresión del día">
          <div className="panel">
            <div className="flex items-start justify-between gap-2"><p lang="fr" className="text-2xl font-semibold">{idiom.fr}</p><SpeakButton text={idiom.fr} /></div>
            <p className="soft mb-3">{idiom.es}</p>
            <p lang="fr" className="fr">{idiom.ex}</p><p className="tr">{idiom.exEs}</p>
          </div>
        </Section>
      </div>
    </Page></>
  );
}
