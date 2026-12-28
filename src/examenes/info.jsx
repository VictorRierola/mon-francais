// Información de los exámenes: qué son, cómo se puntúan y por dónde empezar.
import React from "react";
import { useApp } from "../logic/progress.js";
import { NotFound } from "../pages/misc.jsx";
import { currentLevel, levelState } from "../ruta/recorrido.js";
import { LinkRow, Page, Rows, Section, Tag } from "../ui/kit.jsx";
import { to } from "../ui/route.js";
import { CHECKED, COMPARE, DIPLOMAS, DIPLOMA_OF, RULE, SOURCE, STRATEGY, STUDY, TCF, TEF_TASKS, TEF_TYPES } from "./data/info.js";
import { Acc, ex, LEVELS, Src, Table } from "./parts.jsx";

const HEAD = ["Parte", "Duración", "Qué se hace"];
const Practice = ({ level }) => (
  <Rows>
    <LinkRow href={ex("simulacro", level)} title={`Simulacro ${level} con tiempo`} sub="Lectura y escucha, con corrección al final" />
    {[["lectura", "Lectura"], ["escucha", "Escucha"], ["escritura", "Escritura"], ["habla", "Habla"]].map(([k, t]) => <LinkRow key={k} href={ex(k)} title={`${t} para los exámenes`} sub={k === "lectura" || k === "escucha" ? "Preguntas con respuesta y explicación" : "Tareas con modelo y criterios para evaluarte"} />)}
  </Rows>
);
export const Strategies = ({ only }) => <>{Object.entries(STRATEGY).filter(([k]) => !only || only.includes(k)).map(([k, [t, list]]) => <Acc key={k} title={t} open={!!only}><ul className="grid gap-2">{list.map((x) => <li key={x} className="li">{x}</li>)}</ul></Acc>)}</>;

export function Home() {
  const { progress: p } = useApp(), level = currentLevel(p);
  return (
    <Page title="Exámenes oficiales de francés" lead="Qué es cada examen, cómo se puntúa y ejercicios propios para llegar con práctica.">
      <section className="panel mb-8"><h2>Tu preparación: {DIPLOMA_OF(level)} {level}</h2><p className="soft my-2">Es el examen que corresponde al nivel que estudias ahora.</p><div className="flex flex-wrap gap-3"><a className="btn" href={ex(DIPLOMA_OF(level).toLowerCase(), level)}>Ver el plan</a><a className="btn line" href={ex("simulacro", level)}>Hacer un simulacro</a></div></section>
      <Section title="Los exámenes"><Rows>
        <LinkRow href={ex("delf")} title="DELF, de A1 a B2" sub="Diploma oficial del Ministerio de Educación francés, válido para siempre" />
        <LinkRow href={ex("dalf")} title="DALF, C1 y C2" sub="El diploma para los niveles avanzados" />
        <LinkRow href={ex("tcf")} title="TCF" sub="Un test que mide tu nivel ese día, válido dos años" />
        <LinkRow href={ex("tef")} title="TEF" sub="El test de la CCI de París: Canadá, Quebec, estudios y nacionalidad" />
        <LinkRow href={ex("comparar")} title="¿Cuál me conviene?" sub="Diploma o test, comparados" />
      </Rows></Section>
      <Section title="Practicar"><Practice level={level} /></Section>
      <Section title="Estrategias"><Strategies /></Section>
      <p className="ex-src">Datos consultados el {CHECKED}. Las fechas, los precios y las normas cambian: confírmalos con tu centro. <a href={ex("fuentes")}>Fuentes</a></p>
    </Page>
  );
}
export function DiplomaHome({ kind }) {
  const levels = kind === "delf" ? ["A1", "A2", "B1", "B2"] : ["C1", "C2"], name = kind.toUpperCase();
  return (
    <Page title={name} back={ex()} backLabel="Exámenes" lead={kind === "delf" ? "Diplôme d'études en langue française. Cuatro diplomas independientes: te presentas al nivel que elijas." : "Diplôme approfondi de langue française. Dos diplomas independientes para los niveles avanzados."}>
      <ul className="grid gap-2 mb-6 max-w-[65ch]"><li className="li">Lo concede el Ministerio de Educación francés, se reconoce en todo el mundo y no caduca.</li><li className="li">{kind === "delf" ? "El B2 sirve para entrar en muchas universidades francesas y para pedir la nacionalidad." : "El C1 se pide cada vez más para entrar en la universidad y en algunas grandes écoles."}</li><li className="li">{kind === "delf" ? RULE.four : `C1: ${RULE.four} C2: ${RULE.two}`}</li></ul>
      <Rows>{levels.map((l) => <LinkRow key={l} href={ex(kind, l)} title={`${name} ${l}`} sub={`Prueba colectiva: ${DIPLOMAS[l].total}. Oral: ${DIPLOMAS[l].oral.toLowerCase()}`} left={<Tag>{l}</Tag>} />)}</Rows>
      <Src ids={kind === "delf" ? ["delf", "delfb2"] : ["dalf"]} />
    </Page>
  );
}
export function DiplomaPage({ kind, level }) {
  const { progress: p } = useApp();
  if (!LEVELS.includes(level) || DIPLOMA_OF(level).toLowerCase() !== kind) return <NotFound />;
  const d = DIPLOMAS[level], s = levelState(p, level), name = `${kind.toUpperCase()} ${level}`;
  return (
    <Page title={name} back={ex(kind)} backLabel={kind.toUpperCase()} lead={`Prueba colectiva: ${d.total}. Oral: ${d.oral.toLowerCase()}.`}>
      <Table label={`Partes del ${name}`} head={HEAD} rows={d.parts} stack />
      <p className="mt-4 max-w-[65ch]">{level === "C2" ? RULE.two : RULE.four}</p>
      <Section title="Tu plan"><Rows>
        <LinkRow href={to("aprender", "ruta", level)} title={`1. Completa los módulos del ${level}`} sub={`${s.n} de ${s.total} hechos`} />
        <LinkRow href={to("aprender", "ruta", "evaluacion", level)} title="2. Haz la evaluación final del nivel" sub={s.exam ? `Mejor nota: ${Math.round(s.exam * 100)} %` : "Veinte preguntas, una lectura y una escucha"} />
        <LinkRow href={ex("simulacro", level)} title="3. Haz el simulacro con tiempo" sub="Lectura y escucha" />
        <LinkRow href={ex("escritura")} title="4. Escribe las tareas del nivel" sub="Con modelo, errores comunes y criterios" />
        <LinkRow href={ex("habla")} title="5. Practica el oral con cronómetro" sub="Preparación, grabación y preguntas posteriores" />
      </Rows></Section>
      <Section title="Estrategias"><Strategies /></Section>
      <Src ids={kind === "dalf" ? ["dalf"] : ["delf", "delfb2"]} />
    </Page>
  );
}
export const TcfPage = () => (
  <Page title="TCF" back={ex()} backLabel="Exámenes" lead="Test de connaissance du français. No se aprueba ni se suspende: te sitúa entre A1 y C2.">
    <Table label="Partes del TCF tout public" head={HEAD} rows={TCF} stack />
    <ul className="grid gap-2 mt-5 max-w-[65ch]"><li className="li">Las preguntas tienen cuatro opciones y van de fácil a difícil.</li><li className="li">El certificado vale 2 años. Hay que esperar 20 días entre dos intentos.</li><li className="li">Las dos partes de expresión son opcionales, pero para pedir plaza en primer curso en Francia (DAP) la escrita es obligatoria.</li><li className="li">Hecho por ordenador, el test tiene 15 preguntas más que no cuentan para la nota.</li></ul>
    <Section title="Cómo prepararte aquí"><Rows><LinkRow href={ex("escucha")} title="Escucha a la primera" sub="Haz los audios de tu nivel escuchando una sola vez" /><LinkRow href={to("practicar", "sesion", "daily")} title="Estructuras de la lengua" sub="Las sesiones diarias mezclan gramática y léxico, como esta parte" /><LinkRow href={ex("simulacro")} title="Simulacros" sub="Empieza por tu nivel y sube al siguiente" /></Rows></Section>
    <Src ids={["tcf"]} />
  </Page>
);
export const TefPage = () => (
  <Page title="TEF" back={ex()} backLabel="Exámenes" lead="Test d'évaluation de français. Hay una versión para cada trámite: elige según para qué lo necesitas.">
    <Table label="Versiones del TEF" head={["Versión", "Para qué", "Partes"]} rows={TEF_TYPES.map((r) => r.slice(0, 3))} stack />
    <Section title="Tareas de escritura y oral del TEF Canada"><Table label="Tareas del TEF" head={HEAD} rows={TEF_TASKS} stack /></Section>
    <ul className="grid gap-2 mt-5 max-w-[65ch]"><li className="li">Un acierto vale 1 punto. El error y el blanco valen 0: responde siempre.</li><li className="li">El certificado vale 2 años.</li><li className="li">El TEF IRN mide hasta B2, el nivel que se pide para la nacionalidad francesa. Ese nivel exige 400 puntos en tres partes y al menos 367 en la más floja.</li><li className="li">Una versión no sirve para el trámite de otra. Confírmalo antes de pagar.</li></ul>
    <Section title="Cómo prepararte aquí"><Practice level="B2" /></Section>
    <Src ids={["tef", "tefca", "tefet", "tefirn", "tefqc"]} />
  </Page>
);
export const ComparePage = () => (
  <Page title="¿Diploma o test?" back={ex()} backLabel="Exámenes">
    <Table label="Comparación" head={["", "DELF y DALF", "TCF y TEF"]} rows={COMPARE} stack />
    <Section title="Según tu objetivo"><ul className="grid gap-2 max-w-[65ch]"><li className="li"><b>Un título para el currículum:</b> DELF o DALF.</li><li className="li"><b>Estudiar en Francia:</b> DELF B2, DALF, TCF o TEF Études. Pregunta al centro.</li><li className="li"><b>Emigrar a Canadá:</b> TEF Canada o TCF Canada.</li><li className="li"><b>Residencia o nacionalidad francesa:</b> TEF IRN, TCF IRN o un DELF del nivel pedido.</li></ul></Section>
    <Src ids={["delf", "dalf", "tcf", "tef"]} />
  </Page>
);
export const SourcesPage = () => (
  <Page title="Fuentes" back={ex()} backLabel="Exámenes" lead={`Páginas consultadas el ${CHECKED}. Esta app no tiene relación con ninguna de estas instituciones.`}>
    <Section title="Exámenes"><Rows>{Object.entries(SOURCE).map(([k, s]) => <LinkRow key={k} href={s.url} title={s.title} sub={s.org} />)}</Rows></Section>
    <Section title="Para estudiar y consultar"><Rows>{STUDY.map(([t, s, u]) => <LinkRow key={u} href={u} title={t} sub={s} />)}</Rows></Section>
  </Page>
);
