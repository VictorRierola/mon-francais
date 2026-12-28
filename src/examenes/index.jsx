// Sección "Exámenes": rutas propias en #/examenes, estilos propios.
import React from "react";
import { NotFound } from "../pages/misc.jsx";
import { LinkRow, Rows } from "../ui/kit.jsx";
import { ComparePage, DiplomaHome, DiplomaPage, Home, SourcesPage, TcfPage, TefPage } from "./info.jsx";
import { ex } from "./parts.jsx";
import { ListenPage, ListPage, MockList, MockPage, ReadPage, SpeakPage, WritePage } from "./practica.jsx";
import { CSS } from "./styles.js";

const one = { lectura: ReadPage, escucha: ListenPage, escritura: WritePage, habla: SpeakPage };
function route([a, b]) {
  if (!a) return <Home />;
  if (a === "delf" || a === "dalf") return b ? <DiplomaPage kind={a} level={b} /> : <DiplomaHome kind={a} />;
  if (a === "tcf") return <TcfPage />;
  if (a === "tef") return <TefPage />;
  if (a === "comparar") return <ComparePage />;
  if (a === "fuentes") return <SourcesPage />;
  if (Object.hasOwn(one, a)) { const One = one[a]; return b ? <One key={b} id={b} /> : <ListPage kind={a} />; }
  if (a === "simulacro") return b ? <MockPage id={b} /> : <MockList />;
  return <NotFound />;
}
export const ExamsArea = ({ parts }) => <><style>{CSS}</style>{route(parts)}</>;

const DOORS = {
  aprender: [[[], "Exámenes oficiales de francés", "DELF, DALF, TCF y TEF"]],
  practicar: [[["simulacro"], "Simulacros de examen", "Lectura y escucha con tiempo, del A1 al C2"], [["escritura"], "Escritura para los exámenes", "Tareas con modelo y criterios"], [["habla"], "Habla para los exámenes", "Con cronómetro, modelo y preguntas"]],
};
/** Destacado en la pantalla Hoy, debajo de la lección. */
export const ExamsToday = () => (
  <section className="panel ex-today"><style>{CSS}</style>
    <div><h2>Exámenes oficiales</h2><p className="soft mt-1">Mira cómo son las pruebas y entrena para la tuya. <a className="link" href={ex()}>Abrir la sección</a></p></div>
    <ul role="list">{[["delf", "DELF"], ["dalf", "DALF"], ["tcf", "TCF"], ["tef", "TEF"]].map(([p, t]) => <li key={p}><a href={ex(p)}>{t}</a></li>)}</ul>
  </section>
);
export function ExamsDoor({ at }) {
  if (!Object.hasOwn(DOORS, at)) return null;
  return <aside className="ex-door" aria-label="Exámenes oficiales"><style>{CSS}</style><Rows>{DOORS[at].map(([p, t, s]) => <LinkRow key={t} href={ex(...p)} title={t} sub={s} />)}</Rows></aside>;
}
