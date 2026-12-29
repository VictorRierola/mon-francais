import React, { useContext, useRef, useState } from "react";
import { useAccount } from "../cloud/account.js";
import { SKILL_TAXONOMY } from "../data/skills.js";
import { dayKey, daysAgo, todayKey } from "../logic/dates.js";
import { achievements, computeStreak, knownWords, skillRows, useApp } from "../logic/progress.js";
import { speak } from "../logic/speech.js";
import { Choice, Dot, Empty, Meter, Modal, Page, Rows, Section, Tag, LinkRow } from "../ui/kit.jsx";
import { go, to } from "../ui/route.js";
import { VoiceContext } from "../ui/speak.jsx";
import { DRILLS } from "../logic/engine.js";

/** Respuestas por día en los últimos 14 días. Una sola serie: el título ya dice qué es. */
function ActivityChart({ activity, goal }) {
  const [sel, setSel] = useState(null);
  const days = Array.from({ length: 14 }, (_, i) => { const d = daysAgo(13 - i); return { d, n: activity[dayKey(d)] || 0 }; });
  const max = Math.max(goal * 1.25, ...days.map((x) => x.n));
  const cur = sel == null ? null : days[sel];
  const label = (x) => `${x.d.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" })}: ${x.n} ${x.n === 1 ? "respuesta" : "respuestas"}`;
  return (
    <figure className="panel">
      <figcaption className="mb-3 min-h-[1.5rem]" aria-live="polite">{cur ? label(cur) : `Línea de puntos: tu meta de ${goal} al día`}</figcaption>
      <div className="bars">
        <span className="goal" style={{ bottom: `${(goal / max) * 100}%` }} aria-hidden="true" />
        {days.map((x, i) => <button key={i} type="button" aria-label={label(x)} onMouseEnter={() => setSel(i)} onMouseLeave={() => setSel(null)} onFocus={() => setSel(i)} onBlur={() => setSel(null)}><i style={{ height: `${(x.n / max) * 100}%` }} /></button>)}
      </div>
      <div className="grid text-center soft mt-1" style={{ gridTemplateColumns: "repeat(14, 1fr)" }} aria-hidden="true">{days.map((x, i) => <span key={i} className="text-sm">{i % 2 ? x.d.getDate() : ""}</span>)}</div>
    </figure>
  );
}
const STATES = [["flojo", "Reforzar", "sun"], ["curso", "En curso", ""], ["firme", "Firme", "ok"]];
export function ProgressPage() {
  const { progress: p } = useApp();
  const streak = computeStreak(p.activity, p.streakBonus);
  const rows = skillRows(p).filter((r) => r.m);
  const acc = p.exercises.total ? Math.round((p.exercises.correct / p.exercises.total) * 100) : 0;
  const ach = achievements(p, streak);
  const got = ach.filter((a) => a.got);
  const nextUp = ach.filter((a) => !a.got).sort((a, b) => b.value / b.target - a.value / a.target);
  return (
    <Page title="Progreso" aside={<a className="btn line" href={to("ajustes")}>Ajustes</a>}>
      {!p.exercises.total ? <Empty title="Aquí aparece tu progreso" action={<a className="btn" href={to("practicar", "sesion", "daily")}>Hacer la primera lección</a>}>Después de la primera lección ves qué está firme y qué necesita refuerzo.</Empty> : (
        <>
          <p className="text-xl max-w-[46ch]">Conoces <b>{knownWords(p).size} palabras</b>, has respondido <b>{p.exercises.total} ejercicios</b> con {acc}% de aciertos y has sumado <b>{p.xp} puntos</b>. {streak > 1 ? `Llevas ${streak} días seguidos` : "Estudia hoy y mañana para empezar una racha"}{p.bestStreak > streak ? `; tu récord es ${p.bestStreak}.` : "."}</p>
          <Section title="Respuestas por día"><ActivityChart activity={p.activity} goal={p.settings.goal} /></Section>
          <Section title="Temas">
            {STATES.map(([id, title, tone]) => {
              const list = rows.filter((r) => r.state === id).sort((a, b) => a.accuracy - b.accuracy);
              return list.length > 0 && <div key={id} className="mb-6"><p className="mb-2"><Tag tone={tone}>{title}</Tag></p><Rows>{list.map((r) => {
                const body = <><span className="grow"><span className="font-semibold block">{r.label}</span><span className="soft">{r.m.correct} de {r.m.total} bien</span></span><span className="w-24 sm:w-48"><Meter value={r.accuracy} label={`Aciertos en ${r.label}`} tone={id === "firme" ? "ok" : ""} /></span></>;
                return DRILLS.some((d) => d.skill === r.id) ? <a key={r.id} className="row" href={to("practicar", "sesion", "skill", r.id)}>{body}</a> : <div key={r.id} className="row">{body}</div>;
              })}</Rows></div>;
            })}
          </Section>
        </>
      )}
      <Section title="Logros" more={<span className="soft">{got.length} de {ach.length}</span>}>
        <Rows>{[...got, ...nextUp].map((a) => <div key={a.id} className="row"><Dot on={a.got} /><span className="grow"><span className="font-semibold block">{a.title}</span><span className="soft">{a.what}</span></span>{!a.got && <span className="w-24 sm:w-40"><span className="soft block text-right">{a.value}/{a.target}</span><Meter value={a.value} max={a.target} label={a.title} /></span>}</div>)}</Rows>
      </Section>
      {p.examHistory.length > 0 && <Section title="Pruebas rápidas"><Rows>{[...p.examHistory].reverse().map((e) => <div key={e.date} className="row"><Tag>{e.level}</Tag><span className="grow">{new Date(e.date).toLocaleDateString("es")}</span><b>{e.correct} de {e.total}</b></div>)}</Rows></Section>}
    </Page>
  );
}

export function SettingsPage() {
  const app = useApp();
  const { progress: p, setSettings } = app;
  const account = useAccount();
  const s = p.settings;
  const voice = useContext(VoiceContext);
  const [ask, setAsk] = useState(false);
  const [pending, setPending] = useState(null);
  const [msg, setMsg] = useState("");
  const file = useRef(null);
  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(p, null, 1)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `mon-francais-${todayKey()}.json` });
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg("Copia guardada en la carpeta de descargas.");
  }
  async function read(e) {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { const d = JSON.parse(await f.text()); if (!d || typeof d !== "object" || !("srs" in d || "learnedVocab" in d || "exercises" in d)) throw 0; setPending(d); }
    catch { setMsg("Este archivo no es una copia de Mon Français. Elige el archivo .json que guardaste aquí."); }
  }
  const Row = ({ title, children, note }) => <div className="py-5 border-b" style={{ borderColor: "var(--line)" }}><h2 className="mb-2 text-lg">{title}</h2>{children}{note && <p className="soft mt-2 max-w-[60ch]">{note}</p>}</div>;
  return (
    <Page title="Ajustes" back={to("progreso")} backLabel="Progreso">
      {account.enabled && Row({ title: "Cuenta", note: account.user ? "Tu progreso te acompaña en cualquier aparato." : "Con una cuenta gratuita, el progreso queda guardado y se abre en cualquier aparato.", children: account.user ? <div className="flex flex-wrap gap-3 items-center"><span className="[overflow-wrap:anywhere]">{account.user.email}</span><a className="btn line" href={to("cuenta")}>Gestionar cuenta</a></div> : <div className="flex flex-wrap gap-3"><a className="btn" href={to("cuenta", "crear")}>Crear cuenta</a><a className="btn line" href={to("cuenta", "entrar")}>Entrar</a></div> })}
      {Row({ title: "Nivel", note: "Define las palabras nuevas y la gramática de la lección del día.", children: <><Choice label="Nivel" value={s.level} onChange={(level) => setSettings({ level })} options={["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => [l, l])} /><button type="button" className="link min-h-[2.75rem] mt-1" onClick={() => go("nivel")}>Descubrir mi nivel</button></> })}
      {Row({ title: "Meta diaria", children: <Choice label="Meta diaria" value={s.goal} onChange={(goal) => setSettings({ goal })} options={[[10, "10 respuestas"], [20, "20 respuestas"], [40, "40 respuestas"]]} /> })}
      {Row({ title: "Voz", note: voice ? null : "Este aparato no tiene voz en francés: las grabaciones de la app suenan igual, pero los textos sin grabar no. En Windows: Configuración, Hora e idioma, Voz, Agregar voces. En el móvil: Ajustes, Accesibilidad, Texto a voz. Después abre la app otra vez.", children: <div className="flex flex-wrap gap-3 items-center"><Choice label="Velocidad" value={s.rate} onChange={(rate) => setSettings({ rate })} options={[[0.7, "Lenta"], [0.9, "Normal"], [1.05, "Rápida"]]} /><button type="button" className="btn line" onClick={() => speak("Bonjour, voici ma voix en français.")}>Probar</button></div> })}
      {Row({ title: "Tus datos", note: account.user ? "El progreso está en tu cuenta. La copia es una garantía más. Reiniciar vale también para la cuenta." : "El progreso está solo en este navegador. Guarda una copia para cambiar de aparato.", children: <div className="flex flex-wrap gap-3"><button type="button" className="btn line" onClick={exportData}>Guardar una copia</button><button type="button" className="btn line" onClick={() => file.current.click()}>Restaurar una copia</button><input ref={file} type="file" accept="application/json,.json" className="hidden" aria-label="Archivo de la copia" onChange={read} /></div> })}
      {Row({ title: "Empezar de cero", note: "Borra todo el progreso: respuestas, ejercicios, palabras, módulos, pruebas, textos escritos y ajustes. La app vuelve a la primera pantalla.", children: <button type="button" className="btn danger" onClick={() => setAsk(true)}>Reiniciar todo</button> })}
      {Row({ title: "Sobre la app", note: "Los textos y ejercicios se han creado y comprobado para esta app, sin revisión de un docente nativo. Los de examen no son oficiales. Las voces grabadas son sintéticas: Supertonic 3 de Supertone (OpenRAIL-M); lo que aún no se ha regrabado usa Kokoro-82M (Apache 2.0), con la voz del corpus SIWIS (CC BY 4.0)." })}
      <p role="status" className="mt-3 font-semibold">{msg}</p>
      <Modal open={ask} onClose={() => setAsk(false)} title="¿Reiniciar todo?">
        <p>Desaparecen {knownWords(p).size} palabras conocidas, {p.exercises.total} respuestas, los módulos hechos, los textos escritos y los ajustes. No se puede deshacer. Si quieres conservar el progreso, guarda antes una copia; los textos escritos no van en ella.</p>
        <div className="flex flex-wrap gap-3 mt-5"><button type="button" className="btn danger" onClick={() => { app.reset(); window.scrollTo(0, 0); }}>Reiniciar todo</button><button type="button" className="btn line" onClick={() => setAsk(false)}>Cancelar</button></div>
      </Modal>
      <Modal open={!!pending} onClose={() => setPending(null)} title="¿Sustituir el progreso actual?">
        <p>La copia tiene {pending?.exercises?.total || 0} respuestas. El progreso de este navegador tiene {p.exercises.total} y se cambiará por ella.</p>
        <div className="flex flex-wrap gap-3 mt-5"><button type="button" className="btn" onClick={() => { setMsg(app.importData(pending) ? "Copia restaurada." : "No se ha podido leer la copia."); setPending(null); }}>Sustituir</button><button type="button" className="btn line" onClick={() => setPending(null)}>Cancelar</button></div>
      </Modal>
    </Page>
  );
}
