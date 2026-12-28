import { cleanForSpeech, sentences, speechKey } from "./speech-key.js";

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
/** Índice binario: por frase, 4 bytes de clave y 3 de longitud; antes, cuántas hay en cada paquete. */
function loadIndex() {
  if (!AUDIO) return Promise.resolve(null);
  return (index ??= fetch(AUDIO.index).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((buf) => {
    const d = new DataView(buf), packs = d.getUint32(0), map = new Map();
    let at = 4 + packs * 4;
    for (let p = 0; p < packs; p++) { let off = 0; for (let n = d.getUint32(4 + p * 4); n > 0; n--, at += 7) { const len = (d.getUint16(at + 4) << 8) | d.getUint8(at + 6); map.set(d.getUint32(at), [p, off, len]); off += len; } }
    return map;
  }).catch(() => { index = null; return null; /* sin conexión: queda la voz del aparato */ }));
}
const cache = new Map();
async function clip(text) {
  const map = await loadIndex(), hit = map?.get(parseInt(speechKey(text).slice(0, 8), 16));
  if (!hit) return null;
  const [p, off, len] = hit, k = `${p}:${off}`;
  if (!cache.has(k)) cache.set(k, fetch(AUDIO.packs[p], { headers: { Range: `bytes=${off}-${off + len - 1}` } }).then(async (r) => {
    if (!r.ok) throw new Error(r.status);
    const b = await r.arrayBuffer(); // un servidor sin rangos devuelve el paquete entero
    return URL.createObjectURL(new Blob([r.status === 206 ? b : b.slice(off, off + len)], { type: "audio/mpeg" }));
  }).catch(() => { cache.delete(k); return null; }));
  if (cache.size > 80) { const old = cache.keys().next().value; cache.get(old).then((u) => u && URL.revokeObjectURL(u)); cache.delete(old); }
  return cache.get(k);
}
let audio = null;
function playClip(url, second, slow) {
  audio ??= new Audio();
  return new Promise((done) => {
    // Segunda voz de un diálogo: la misma grabación, más grave.
    audio.src = url; audio.preservesPitch = !second;
    audio.playbackRate = (prefs.rate / 0.9) * (slow ? 0.72 : 1) * (second ? 0.86 : 1);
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
    u.rate = slow ? Math.max(0.5, prefs.rate - 0.3) : prefs.rate; u.pitch = second && !other ? 0.8 : 1;
    u.onend = done; u.onerror = done; synth.speak(u);
  });
}
export function stopSpeaking() { run++; synth?.cancel(); if (audio && !audio.paused) audio.pause(); }

/** Lee en francés. Texto suelto, texto con " — " entre voces, o líneas [quién, francés]. false si no ha sonado nada. */
export async function speak(what, { slow = false } = {}) {
  stopSpeaking();
  const mine = run, who = [];
  const turns = Array.isArray(what) ? what.map(([n, t]) => { if (n && !who.includes(n)) who.push(n); return [t, who.indexOf(n) % 2 === 1]; })
    : String(what).replace(/^—\s*/, "").split(/\s—\s?/).map((t, i) => [t, i % 2 === 1]);
  let sounded = false, list = null;
  for (const [turn, second] of turns) for (const piece of turn.split(" / ")) {
    const whole = cleanForSpeech(piece), all = whole && (await clip(whole)) ? [whole] : sentences(piece);
    for (const s of all) {
      if (mine !== run) return true;
      const url = await clip(s);
      if (mine !== run) return true;
      if (url && await playClip(url, second, slow)) { sounded = true; continue; }
      list ??= synth ? await frenchVoices() : [];
      if (!list.length || mine !== run) continue;
      await say(s, list, second, slow); sounded = true;
    }
  }
  return sounded;
}
