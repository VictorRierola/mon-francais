/** Cuenta y sincronización. Sin __CLOUD__ (archivo único y GitHub Pages) todo esto queda apagado. */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { emptyProgress, migrate } from "../logic/progress.js";
import { draftsText, dropDrafts, mergeDrafts, parseDrafts, readDrafts, swapDrafts, takeStash, writeDrafts } from "./drafts.js";
import { countersOf, hasStudy, merge } from "./merge.js";

export const CLOUD = !!__CLOUD__;
const WHO = "mon-francais-cuenta", META = "mon-francais-nube:";
const load = () => (__CLOUD__ ? import("./firebase.js") : Promise.reject(new Error("sin nube")));
const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin espacio */ } };
/** Cuenta abierta en este navegador, conocida antes de que cargue Firebase. */
export const savedUid = () => (CLOUD ? get(WHO)?.uid || null : null);

const TEXT = {
  "auth/email-already-in-use": "Ya existe una cuenta con este correo. Entra con ella o recupera la contraseña.",
  "auth/invalid-credential": "Correo o contraseña incorrectos.", "auth/wrong-password": "Contraseña incorrecta.", "auth/user-not-found": "Correo o contraseña incorrectos.",
  "auth/invalid-login-credentials": "Correo o contraseña incorrectos.",
  "auth/invalid-email": "Este correo no parece válido. Mira si falta alguna letra.",
  "auth/weak-password": "Contraseña débil. Usa al menos 8 caracteres.", "auth/password-does-not-meet-requirements": "Contraseña débil. Usa al menos 8 caracteres, con letras y números.",
  "auth/too-many-requests": "Demasiados intentos seguidos. Espera unos minutos y prueba otra vez.", "auth/quota-exceeded": "El envío de correos ha llegado al límite de hoy. Prueba mañana.",
  "auth/network-request-failed": "Sin conexión a internet. Compruébala y prueba otra vez.", unavailable: "Sin conexión a internet. Compruébala y prueba otra vez.",
  "auth/user-disabled": "Esta cuenta está desactivada.",
};
export const explain = (e) => TEXT[e?.code] || TEXT[String(e?.code || "").replace("firestore/", "")] || "Ahora no ha funcionado. Prueba otra vez en unos minutos.";
const within = (ms, p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error("tempo"), { code: "unavailable" })), ms))]);

export const AccountContext = createContext({ enabled: false, user: null });
export const useAccount = () => useContext(AccountContext);

export function useAccountStore(store) {
  const [user, setUser] = useState(() => (CLOUD ? get(WHO) : null));
  const [status, setStatus] = useState("idle"); // idle · syncing · ok · offline · full
  const uid = useRef(user?.uid || null);
  const meta = useRef(null);
  const api = useRef(null);
  const busy = useRef(null);
  const entering = useRef(false);
  const timer = useRef(0);
  const turn = useRef(0);
  const s = useRef(store); s.current = store;

  const saveMeta = () => uid.current && set(META + uid.current, meta.current);
  const remember = (u) => { set(WHO, u); setUser(u); };

  /** Una sincronización: lee la nube, une lo necesario y guarda en una sola transacción. */
  const run = useCallback(async (token) => {
    const id = uid.current, m = meta.current;
    const fire = (api.current ??= await load());
    const mine = s.current.peek(), draftsMine = readDrafts(), dirty = m.dirty || draftsText(draftsMine) !== m.drafts;
    let out, outDrafts, rev;
    await fire.transact(id, (doc) => {
      const remote = doc && migrate(parseDrafts(doc.progress)), dr = doc ? parseDrafts(doc.drafts) : {};
      // Un guardado anterior pudo llegar sin que volviera la respuesta: no sumar otra vez.
      const landed = !!m.pending && !!remote?.writes?.includes(m.pending.id);
      if (!doc) [out, outDrafts, rev] = [mine, draftsMine, 1];
      else if (doc.rev === m.rev) [out, outDrafts, rev] = [mine, draftsMine, doc.rev + (dirty ? 1 : 0)];
      else if (!dirty && m.rev) [out, outDrafts, rev] = [remote, dr, doc.rev];
      else [out, outDrafts, rev] = [merge(remote, mine, landed ? m.pending.base : m.base, { adopt: !m.rev && !landed }), mergeDrafts(dr, draftsMine), doc.rev + 1];
      if (doc && rev === doc.rev) return null;
      const write = Math.random().toString(36).slice(2, 12);
      m.pending = { id: write, base: countersOf(mine) }; saveMeta();
      return { rev, progress: JSON.stringify({ ...out, writes: [...(remote?.writes || []), write].slice(-6) }), drafts: draftsText(outDrafts) };
    });
    if (uid.current !== id || turn.current !== token) return;
    // Lo respondido mientras trabajaba la red se añade encima del resultado.
    const now = s.current.peek(), changed = now !== mine;
    const typed = draftsText(readDrafts()) !== draftsText(draftsMine);
    meta.current = { rev, dirty: changed, base: countersOf(out), drafts: draftsText(outDrafts) };
    if (out !== mine) s.current.replace(changed ? merge(out, now, countersOf(mine)) : out);
    if (!typed && draftsText(outDrafts) !== draftsText(draftsMine)) writeDrafts(outDrafts);
    saveMeta();
  }, []);

  const sync = useCallback(() => {
    if (!uid.current || entering.current) return Promise.resolve();
    if (busy.current) return busy.current.then(() => (meta.current?.dirty ? sync() : undefined));
    setStatus("syncing");
    clearTimeout(timer.current); timer.current = 0;
    busy.current = within(20000, run(++turn.current)).then(() => setStatus("ok"), (e) => { turn.current++; setStatus(/resource-exhausted/.test(e?.code) ? "full" : "offline"); throw e; }).finally(() => { busy.current = null; });
    return busy.current;
  }, [run]);
  const quiet = useCallback(() => sync().catch(() => {}), [sync]);
  /** Junta varias respuestas en un solo guardado: ahorra red y cuota gratuita. */
  const soon = useCallback(() => { timer.current ||= setTimeout(() => { timer.current = 0; quiet(); }, 8000); }, [quiet]);

  const open = useCallback((id) => {
    const from = uid.current;
    if (from === id) return;
    clearTimeout(timer.current); timer.current = 0;
    swapDrafts(from, id);
    uid.current = id;
    meta.current = id ? get(META + id) || { rev: 0, dirty: false, base: null, drafts: "{}" } : null;
    s.current.swap(id);
    setStatus("idle");
  }, []);
  const forget = useCallback((id) => { s.current.discard(id); set(META + id, null); dropDrafts(id); }, []);

  useEffect(() => {
    if (!CLOUD) return undefined;
    if (uid.current) meta.current = get(META + uid.current) || { rev: 0, dirty: true, base: null, drafts: "{}" };
    s.current.onChange(() => { if (uid.current) { if (!meta.current.dirty) { meta.current.dirty = true; saveMeta(); } soon(); } });
    let stop = () => {};
    load().then((fire) => {
      api.current = fire;
      stop = fire.watch((u) => {
        if (entering.current) return;
        if (!u) { const id = uid.current; if (id) { const gone = !get(META + id); open(null); remember(null); if (gone) forget(id); } return; }
        open(u.uid); remember(u); quiet();
      });
    }).catch(() => setStatus("offline"));
    const wake = () => { if (document.visibilityState === "visible") quiet(); else if (meta.current?.dirty) quiet(); };
    const online = () => quiet();
    // Los borradores los guardan las pantallas: basta con mirar de vez en cuando.
    const look = setInterval(() => { if (uid.current && document.visibilityState === "visible" && draftsText(readDrafts()) !== meta.current.drafts) soon(); }, 6000);
    document.addEventListener("visibilitychange", wake); window.addEventListener("online", online);
    return () => { stop(); clearInterval(look); document.removeEventListener("visibilitychange", wake); window.removeEventListener("online", online); };
  }, [open, quiet, soon, forget]);

  /** Entrar o crear cuenta. Primero lee la nube; solo después toca este aparato.
   *  Lo estudiado sin cuenta pasa a ella. */
  const enter = async (how) => {
    const fire = (api.current ??= await load());
    entering.current = true;
    let u;
    try {
      u = await how(fire);
      const known = !!get(META + u.uid);
      let doc = null;
      if (!known) {
        try { await within(20000, fire.transact(u.uid, (d) => { doc = d; return null; })); }
        catch (e) { await fire.logout().catch(() => {}); throw e; }
      }
      const guest = s.current.peek(), text = readDrafts();
      open(u.uid);
      if (!known) {
        const remote = doc ? migrate(parseDrafts(doc.progress)) : emptyProgress(), drafts = doc ? parseDrafts(doc.drafts) : {};
        meta.current = { rev: doc?.rev || 0, dirty: !doc, base: countersOf(remote), drafts: draftsText(drafts) };
        s.current.replace(remote); writeDrafts(drafts);
      }
      if (hasStudy(guest)) { s.current.replace(merge(s.current.peek(), guest, null, { adopt: true })); meta.current.dirty = true; }
      writeDrafts(mergeDrafts(text, readDrafts()));
      saveMeta();
      // Ya está guardado en la cuenta de este aparato: la copia sin dueño puede irse.
      s.current.discard(null); dropDrafts(null);
      remember(u);
    } finally { entering.current = false; }
    quiet();
    return u;
  };
  const leave = async () => {
    const id = uid.current;
    await within(8000, sync().then(() => (meta.current?.dirty ? sync() : undefined))).catch(() => {});
    const clean = !meta.current.dirty && draftsText(readDrafts()) === meta.current.drafts;
    entering.current = true;
    try { await api.current.logout(); open(null); remember(null); if (clean) forget(id); } finally { entering.current = false; }
    return clean;
  };
  const remove = async (password) => {
    const id = uid.current;
    entering.current = true;
    try { await busy.current?.catch(() => {}); await api.current.remove(password); open(null); remember(null); forget(id); } finally { entering.current = false; }
  };
  return {
    enabled: CLOUD, user, status, sync: quiet, leave, remove,
    register: (name, email, password) => enter((f) => f.register(name, email, password)),
    login: (email, password) => enter((f) => f.login(email, password)),
    recover: async (email) => (api.current ??= await load()).recover(email),
    verify: () => api.current.verify(),
    refresh: async () => { const u = await api.current.refresh(); if (u) remember(u); return u; },
    rename: async (name) => remember(await api.current.rename(name)),
    changePassword: (a, b) => api.current.changePassword(a, b),
    changeEmail: (p, e) => api.current.changeEmail(p, e),
  };
}
