import { cast, turnsOf } from "./reparto.js";
import { cleanForSpeech, sentences, voiceKey } from "./speech-key.js";

/* Dos fuentes de voz, en este orden: la grabación (voz neuronal, archivos de ./audio) y la voz francesa del aparato.
 * En la versión de un solo archivo no hay grabaciones: solo la segunda. */
const synth = typeof window !== "undefined" ? window.speechSynthesis : null;
const AUDIO = typeof __AUDIO__ === "undefined" ? null : __AUDIO__; // { index, packs: [url] } lo pone scripts/build-web.mjs
const NICE = ["Google", "Natural", "Online", "Denise", "Eloise", "Audrey", "Amélie", "Amelie", "Marie", "Julie", "Hortense"];
let prefs = { rate: 0.9 };
let run = 0;
export const setSpeechPrefs = (p) => { prefs = { ...prefs, ...p }; };

/* ---------- grabaciones ---------- */
let index = null;
/** Índice binario: por frase, 5 bytes de clave y 3 de longitud; antes, cuántas hay en cada paquete. */
function loadIndex() {
  if (!AUDIO) return Promise.resolve(null);
  return (index ??= fetch(AUDIO.index).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((buf) => {
    const d = new DataView(buf), packs = d.getUint32(0), map = new Map();
    let at = 4 + packs * 4;
    for (let p = 0; p < packs; p++) { let off = 0; for (let n = d.getUint32(4 + p * 4); n > 0; n--, at += 8) { const len = (d.getUint16(at + 5) << 8) | d.getUint8(at + 7); map.set(d.getUint32(at) * 256 + d.getUint8(at + 4), [p, off, len]); off += len; } }
    return map;
  }).catch(() => { index = null; return null; /* sin conexión: queda la voz del aparato */ }));
}
/** Lo ya escuchado queda guardado en el aparato: suena al instante, también sin conexión. Cada publicación con otras voces estrena caja. */
const BOX = AUDIO && "voz-" + AUDIO.index.split("/").pop(), KEEP = 1500;
let box = null, puts = 0;
const openBox = () => (box ??= typeof caches === "undefined" ? Promise.resolve(null) : caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith("voz-") && k !== BOX).map((k) => caches.delete(k)))).then(() => caches.open(BOX)).catch(() => null));
async function bytes([p, off, len]) {
  const b = await openBox(), id = `${AUDIO.packs[p]}?t=${off}`, kept = await b?.match(id).catch(() => null);
  if (kept) return kept.arrayBuffer();
  const get = () => fetch(AUDIO.packs[p], { headers: { Range: `bytes=${off}-${off + len - 1}` } }).then(async (r) => { if (!r.ok) throw new Error(r.status); const d = await r.arrayBuffer(); return r.status === 206 ? d : d.slice(off, off + len); }); // un servidor sin rangos devuelve el paquete entero
  const data = await get().catch(() => new Promise((ok) => setTimeout(ok, 400)).then(get)); // un corte breve de red no deja la frase muda
  if (b) { b.put(id, new Response(data.slice(0))).catch(() => {}); if (++puts % 100 === 0) b.keys().then((ks) => ks.slice(0, Math.max(0, ks.length - KEEP)).forEach((k) => b.delete(k))).catch(() => {}); }
  return data;
}
const cache = new Map();
/** Dónde está grabada una frase: con su voz o, si falta, con la principal. */
const where = (map, text, voice) => { const at = (v) => map?.get(parseInt(voiceKey(text, v).slice(0, 10), 16)); return at(voice) || at("a"); };
async function clip(text, voice = "a") {
  const hit = where(await loadIndex(), text, voice);
  if (!hit) return null;
  const k = `${hit[0]}:${hit[1]}`;
  if (!cache.has(k)) cache.set(k, bytes(hit).then((d) => URL.createObjectURL(new Blob([d], { type: "audio/mpeg" }))).catch(() => { cache.delete(k); return null; }));
  if (cache.size > 80) { const old = cache.keys().next().value; cache.get(old).then((u) => u && URL.revokeObjectURL(u)); cache.delete(old); }
  return cache.get(k);
}
/** Prepara una frase antes de que se pida (al acercar el ratón o el dedo). */
export const warm = (text, voice) => { if (AUDIO) clip(cleanForSpeech(text), voice); };
let audio = null;
/** iOS solo deja sonar lo que nace de un toque: el primer toque abre el reproductor con un silencio, y ya sirve para todo. */
if (AUDIO && typeof window !== "undefined") window.addEventListener("pointerup", () => {
  if (audio) return;
  const w = new Uint8Array(844), v = new DataView(w.buffer), put = (at, t) => [...t].forEach((c, i) => { w[at + i] = c.charCodeAt(0); });
  put(0, "RIFF"); v.setUint32(4, 836, true); put(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, "data"); v.setUint32(40, 800, true);
  audio = new Audio(URL.createObjectURL(new Blob([w], { type: "audio/wav" }))); audio.play().catch(() => {});
}, { capture: true, once: true });
/** La voz está grabada a ritmo pausado (0,9 = tal cual). Por debajo de 0,65 el navegador empieza a deformarla. */
export const playbackRate = (rate, slow) => Math.min(1.4, Math.max(0.65, (rate / 0.9) * (slow ? 0.75 : 1)));
function playClip(url, slow) {
  audio ??= new Audio();
  return new Promise((done) => {
    audio.onended = audio.onpause = audio.onerror = null;
    audio.src = url; audio.preservesPitch = audio.webkitPreservesPitch = true;
    audio.defaultPlaybackRate = audio.playbackRate = playbackRate(prefs.rate, slow);
    audio.onended = () => done(true); audio.onpause = () => { if (!audio.ended) done(true); }; audio.onerror = () => done(false);
    audio.play().catch(() => done(false));
  });
}

/* ---------- voz del aparato ---------- */
function voices() {
  if (!synth) return Promise.resolve([]);
  const now = synth.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((done) => {
    const end = () => { synth.removeEventListener("voiceschanged", end); done(synth.getVoices()); };
    synth.addEventListener("voiceschanged", end); setTimeout(end, 1500);
  });
}
async function frenchVoices() {
  const score = (v) => (/^fr[-_]fr/i.test(v.lang) ? 100 : 0) + (NICE.length - ((NICE.findIndex((n) => v.name.includes(n)) + NICE.length + 1) % (NICE.length + 1)));
  return (await voices()).filter((v) => /^fr/i.test(v.lang)).sort((a, b) => score(b) - score(a));
}
/** ¿Se puede oír francés aquí? Basta con las grabaciones o con una voz instalada. */
export const hasFrenchVoice = async () => !!(await loadIndex()) || (await frenchVoices()).length > 0;
function say(text, list, second, slow) {
  const other = list.find((v) => v.name !== list[0].name && v.lang === list[0].lang);
  return new Promise((done) => {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = second && other ? other : list[0]; u.lang = u.voice.lang;
    u.rate = slow ? Math.max(0.5, prefs.rate - 0.3) : prefs.rate; u.pitch = 1;
    u.onend = done; u.onerror = done; synth.speak(u);
  });
}
export function stopSpeaking() { run++; synth?.cancel(); if (audio && !audio.paused) audio.pause(); }

/** Lee en francés. Texto suelto, texto con " — " entre voces, o líneas [quién, francés]. false si no ha sonado nada. */
export async function speak(what, { slow = false, voice = "a", voices } = {}) {
  stopSpeaking();
  const mine = run, who = Array.isArray(what) && cast(what.map((x) => x[0]));
  const turns = who ? what.map(([n, t]) => [t, who[n]]) : /^—|\s—\s/.test(what) ? turnsOf(what, voices) : [[String(what), voice]];
  const map = await loadIndex(), queue = [];
  if (mine !== run) return true;
  for (const [turn, v] of turns) for (const piece of turn.split(" / ")) {
    const whole = cleanForSpeech(piece);
    for (const s of whole && where(map, whole, v) ? [whole] : sentences(piece)) queue.push([s, v]);
  }
  let sounded = false, list = null;
  for (const [i, [s, v]] of queue.entries()) {
    const url = await clip(s, v);
    if (mine !== run) return true;
    if (queue[i + 1]) clip(...queue[i + 1]); // la siguiente se baja mientras suena esta: sin huecos
    if (url && await playClip(url, slow)) { sounded = true; continue; }
    list ??= synth ? await frenchVoices() : [];
    if (!list.length || mine !== run) continue;
    await say(s, list, v !== "a", slow); sounded = true;
  }
  return sounded;
}
