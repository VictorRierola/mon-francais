import React, { useEffect, useRef, useState } from "react";
import { explain, useAccount } from "../cloud/account.js";
import { useApp } from "../logic/progress.js";
import { LinkRow, Modal, Page, Rows, Section } from "../ui/kit.jsx";
import { go, to } from "../ui/route.js";
import { NotFound } from "./misc.jsx";

const RULES = {
  name: (v) => (v.trim().length > 60 ? "Usa como máximo 60 caracteres." : ""),
  email: (v) => (!v.trim() ? "Escribe tu correo." : /^\S+@\S+\.\S+$/.test(v.trim()) ? "" : "Escribe un correo completo, como ana@ejemplo.com."),
  current: (v) => (v ? "" : "Escribe tu contraseña."),
  fresh: (v) => (v.length >= 8 ? "" : `La contraseña necesita al menos 8 caracteres${v ? `; esta tiene ${v.length}` : ""}.`),
};
/** Campo cuyo error solo se ve después de salir de él o de intentar enviar. */
function Field({ id, label, hint, rule, form, ...input }) {
  const [show, setShow] = useState(false);
  const secret = input.type === "password";
  const error = form.touched[id] ? RULES[rule](form.values[id] || "") : "";
  return (
    <div className="mb-4">
      <label htmlFor={id} className="font-semibold block">{label}</label>
      {hint && <p id={`${id}-pista`} className="soft">{hint}</p>}
      <div className="flex gap-2 items-center mt-1">
        <input {...input} id={id} name={id} className="field" type={secret && show ? "text" : input.type} value={form.values[id] || ""} style={error ? { borderColor: "var(--no)", background: "var(--no-wash)" } : undefined}
          aria-invalid={error ? "true" : "false"} aria-describedby={[hint && `${id}-pista`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}
          onChange={(e) => form.set(id, e.target.value)} onBlur={() => form.values[id] && form.touch(id)} />
        {secret && <button type="button" className="link min-h-[2.75rem] px-1 shrink-0" aria-pressed={show} aria-label={`Mostrar ${label.toLowerCase()}`} onClick={() => setShow(!show)}>{show ? "Ocultar" : "Mostrar"}</button>}
      </div>
      {error && <p id={`${id}-error`} className="mt-1 font-semibold" style={{ color: "var(--no)" }}>Error: {error}</p>}
    </div>
  );
}
/** Formulario: valida, envía una sola vez y enseña la respuesta. */
function Form({ fields, submit, onSubmit, children, done }) {
  const [values, setValues] = useState({});
  const [touched, setTouched] = useState({});
  const [state, setState] = useState({ busy: false, error: "", ok: "" });
  const box = useRef(null);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const form = { values, touched, set: (k, v) => setValues((o) => ({ ...o, [k]: v })), touch: (k) => setTouched((o) => ({ ...o, [k]: true })) };
  async function send(e) {
    e.preventDefault();
    if (state.busy) return;
    setTouched(Object.fromEntries(fields.map((f) => [f.id, true])));
    const bad = fields.find((f) => RULES[f.rule](values[f.id] || ""));
    if (bad) { setTimeout(() => box.current?.querySelector(`#${bad.id}`)?.focus()); return; }
    setState({ busy: true, error: "", ok: "" });
    try {
      await onSubmit(Object.fromEntries(fields.map((f) => [f.id, f.type === "password" ? values[f.id] : (values[f.id] || "").trim()])));
      if (alive.current) { setState({ busy: false, error: "", ok: done || "" }); setValues({}); setTouched({}); }
    } catch (err) { if (alive.current) setState({ busy: false, error: explain(err), ok: "" }); }
  }
  return (
    <form ref={box} noValidate onSubmit={send} className="max-w-[26rem]">
      {fields.map(({ id, ...f }, i) => <Field key={id} id={id} {...f} required={f.rule !== "name"} enterKeyHint={i === fields.length - 1 ? "done" : "next"} form={form} />)}
      <div aria-live="assertive">{state.error && <p className="note note-warn mb-4">{state.error}</p>}</div>
      <div aria-live="polite">{state.ok && <p className="note note-plain mb-4">{state.ok}</p>}</div>
      <button type="submit" className="btn" aria-disabled={state.busy}>{state.busy ? "Espera…" : submit}</button>
      {children}
    </form>
  );
}
const EMAIL = { id: "email", label: "Correo", rule: "email", type: "email", autoComplete: "username", spellCheck: false };
const CURRENT = { id: "clave", label: "Contraseña", rule: "current", type: "password", autoComplete: "current-password" };
const FRESH = { id: "clave-nueva", label: "Contraseña", hint: "Al menos 8 caracteres.", rule: "fresh", type: "password", autoComplete: "new-password" };
const Go = ({ to: href, children }) => <a className="link inline-block py-2" href={href}>{children}</a>;

const TITLES = { crear: "Crear cuenta", entrar: "Entrar", clave: "Recuperar la contraseña" };
function Gate({ view }) {
  const account = useAccount();
  const enter = () => go("hoy");
  if (view === "crear") return (
    <Form key="crear" submit="Crear cuenta" fields={[{ id: "nombre", label: "Nombre", hint: "Opcional. Solo lo ves tú.", rule: "name", type: "text", autoComplete: "name" }, EMAIL, FRESH]} onSubmit={(v) => account.register(v.nombre, v.email, v["clave-nueva"]).then(enter)}>
      <p className="mt-4">¿Ya tienes cuenta? <Go to={to("cuenta", "entrar")}>Entrar</Go></p>
      <p className="soft">Al crear la cuenta, tu progreso y tus borradores se guardan en línea. <Go to={to("privacidad")}>Cómo cuidamos tus datos</Go></p>
    </Form>);
  if (view === "clave") return (
    <Form key="clave" submit="Enviar enlace" fields={[EMAIL]} done="Si hay una cuenta con ese correo, el enlace llega en unos minutos. Mira también el correo no deseado." onSubmit={async (v) => { try { await account.recover(v.email); } catch (e) { if (e?.code !== "auth/user-not-found") throw e; } }}>
      <p className="mt-4"><Go to={to("cuenta", "entrar")}>Volver a Entrar</Go></p>
    </Form>);
  return (
    <Form key="entrar" submit="Entrar" fields={[EMAIL, CURRENT]} onSubmit={(v) => account.login(v.email, v.clave).then(enter)}>
      <p className="mt-4"><Go to={to("cuenta", "clave")}>He olvidado la contraseña</Go></p>
      <p>¿Aún no tienes cuenta? <Go to={to("cuenta", "crear")}>Crear cuenta</Go></p>
    </Form>);
}
const LEAD = { crear: "Es gratis. Lo que ya has estudiado en este aparato va incluido.", entrar: "Tu progreso sigue donde lo dejaste.", clave: "Recibes un enlace para elegir una contraseña nueva." };
const pickView = (v) => (TITLES[v] ? v : "entrar");

const STATUS = { idle: "Progreso guardado en este aparato.", syncing: "Sincronizando…", ok: "Progreso guardado en tu cuenta.", offline: "Sin conexión con la cuenta. El progreso está guardado en este aparato y sube cuando vuelva la conexión.", full: "El servidor gratuito ha llegado al límite de hoy. El progreso está guardado en este aparato y sube mañana." };
function Profile() {
  const account = useAccount();
  const { progress: p } = useApp();
  const { user } = account;
  const [msg, setMsg] = useState("");
  const [open, setOpen] = useState(null);
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; if (!user.verified) account.refresh().catch(() => {}); return () => { mounted.current = false; }; }, []);
  const act = async (fn, text) => { if (busy) return; setBusy(true); try { await fn(); if (mounted.current) setMsg(text); } catch (e) { if (mounted.current) setMsg(explain(e)); } finally { if (mounted.current) setBusy(false); } };
  const leave = () => act(async () => { await account.leave(); go("cuenta", "entrar"); }, "");
  const Edit = ({ id, title, sub, children }) => <div className="py-4 border-b" style={{ borderColor: "var(--line)" }}><h2 className="text-lg"><button type="button" className="flex w-full justify-between gap-4 text-left min-h-[2.75rem] items-center" aria-expanded={open === id} onClick={() => { setMsg(""); setOpen(open === id ? null : id); }}><span>{title}<span className="soft block text-base font-normal [overflow-wrap:anywhere]">{sub}</span></span><span className="link text-base">{open === id ? "Cerrar" : "Cambiar"}</span></button></h2>{open === id && <div className="mt-3">{children}</div>}</div>;
  return (
    <Page title={user.name ? `Hola, ${user.name}` : "Mi cuenta"} name="Mi cuenta" back={to("ajustes")} backLabel="Ajustes">
      <p role="status">{STATUS[account.status]}{account.status === "offline" && <> <button type="button" className="link min-h-[2.75rem]" onClick={account.sync}>Probar ahora</button></>}</p>
      {!user.verified && <div className="note note-tip mt-4 max-w-[40rem]"><p>Confirma tu correo con el enlace que hemos enviado a <b className="[overflow-wrap:anywhere]">{user.email}</b>. Con él recuperas la contraseña.</p><button type="button" className="link min-h-[2.75rem]" onClick={() => act(account.verify, "Hemos enviado otro enlace. Mira también el correo no deseado.")}>Enviar otra vez</button></div>}
      <p role="status" className="mt-3 font-semibold">{msg}</p>
      <Section title="Datos de la cuenta" className="mt-4">
        {Edit({ id: "n", title: "Nombre", sub: user.name || "Sin nombre", children: <Form key="n" submit="Guardar nombre" done="Nombre guardado." fields={[{ id: "nombre", label: "Nombre nuevo", rule: "name", type: "text", autoComplete: "name" }]} onSubmit={(v) => account.rename(v.nombre)} /> })}
        {Edit({ id: "e", title: "Correo", sub: user.email, children: <Form key="e" submit="Enviar confirmación" done="Abre el enlace que hemos enviado al correo nuevo. Hasta entonces sigue valiendo el actual." fields={[{ ...EMAIL, label: "Correo nuevo", autoComplete: "email" }, { ...CURRENT, label: "Contraseña actual" }]} onSubmit={(v) => account.changeEmail(v.clave, v.email)} /> })}
        {Edit({ id: "s", title: "Contraseña", sub: "Cámbiala cuando quieras", children: <Form key="s" submit="Cambiar contraseña" done="Contraseña cambiada." fields={[{ ...CURRENT, label: "Contraseña actual" }, { ...FRESH, label: "Contraseña nueva" }]} onSubmit={(v) => account.changePassword(v.clave, v["clave-nueva"])} /> })}
      </Section>
      <div className="flex flex-wrap gap-3 mt-7"><button type="button" className="btn" aria-disabled={busy} onClick={leave}>{busy ? "Espera…" : "Salir"}</button><button type="button" className="btn line" style={{ color: "var(--no)" }} onClick={() => setAsk(true)}>Eliminar cuenta</button></div>
      <p className="mt-5"><Go to={to("privacidad")}>Cómo cuidamos tus datos</Go></p>
      <Modal open={ask} onClose={() => setAsk(false)} title="¿Eliminar la cuenta?">
        <p className="mb-4">Borramos la cuenta, las {p.exercises.total} respuestas y los borradores, aquí y en el servidor. No se puede deshacer.</p>
        {ask && <Form submit="Eliminar para siempre" fields={[{ ...CURRENT, id: "clave-eliminar", label: "Contraseña para confirmar" }]} onSubmit={(v) => account.remove(v["clave-eliminar"]).then(() => go("cuenta", "crear"))} />}
      </Modal>
    </Page>
  );
}

export function AccountPage({ view }) {
  const account = useAccount();
  const v = pickView(view);
  if (!account.enabled) return <NotFound />;
  if (account.user) return <Profile />;
  return <Page title={TITLES[v]} back={to("ajustes")} backLabel="Ajustes" lead={LEAD[v]}><Gate view={v} /></Page>;
}
/** Lo mismo para quien aún no ha respondido a las preguntas iniciales: pantalla limpia, sin menú. */
export function AccountStage({ parts }) {
  const account = useAccount();
  const v = pickView(parts[1]);
  return <main className="main" style={{ maxWidth: "46rem", margin: "0 auto" }}>{parts[0] === "privacidad" ? <PrivacyPage /> : account.user ? <Profile /> : <Page title={TITLES[v]} back={to("hoy")} backLabel="Mon Français" lead={LEAD[v]}><Gate view={v} /></Page>}</main>;
}
/** Invitación discreta en Hoy, solo para quien no tiene cuenta. */
export function AccountNudge() {
  const account = useAccount();
  if (!account.enabled || account.user) return null;
  return <div className="mt-5"><Rows><LinkRow href={to("cuenta", "crear")} title="Guarda tu progreso" sub="Crea una cuenta gratuita o entra en la tuya para seguir en otro aparato" /></Rows></div>;
}
export function PrivacyPage() {
  const account = useAccount();
  const Item = ({ title, children }) => <Section title={title} className="mt-6"><div className="grid gap-2 max-w-[65ch]">{children}</div></Section>;
  if (!account.enabled) return <NotFound />;
  return (
    <Page title="Tus datos" back={to("cuenta")} backLabel="Cuenta" lead="Qué guarda la app, dónde y cómo borrarlo.">
      <Item title="Sin cuenta"><p>El progreso, las preferencias y los borradores se quedan solo en tu navegador. No se envía nada.</p></Item>
      <Item title="Con cuenta"><p>Guardamos el correo, el nombre que escribas, el progreso, las preferencias y los borradores de escritura. Nadie puede leer la contraseña: la protege Firebase, el servicio de Google donde se almacenan la cuenta y los datos.</p><p>Solo lo usamos para abrir tu progreso en otros aparatos y para recuperar la contraseña. No hay anuncios ni rastreo, y no vendemos datos.</p></Item>
      <Item title="Micrófono y vídeos"><p>Las grabaciones de las actividades de habla se quedan en el aparato y desaparecen al salir de la página. Si pides que la app compruebe tu pronunciación, el reconocimiento de voz lo hace el navegador, que puede enviar el audio a su propio servicio (Google en Chrome, Apple en Safari). La lista de vídeos carga imágenes de YouTube, y el vídeo solo se abre cuando lo tocas; ahí valen las normas de YouTube.</p></Item>
      <Item title="Llevar o borrar"><p>En <a className="link" href={to("ajustes")}>Ajustes</a> descargas una copia de todo. En <a className="link" href={to("cuenta")}>Mi cuenta</a>, «Eliminar cuenta» borra la cuenta y los datos del servidor al momento.</p></Item>
    </Page>
  );
}
