// Junta las grabaciones (las de la app de origen y las nuevas) en paquetes de unos 15 MB y escribe el índice que lee src/logic/speech.js.
// Uso: node scripts/audio/empaquetar.mjs   →  audio/packs/{voz-NN.mp3,indice.bin,resumen.json}
import fs from "node:fs";
const SRC = "C:/dev/mi-frances-app/assets/audio/packs/", NAMES = ["A1", "A2", "B1", "B2", "C1", "C2", "extra"], MAX = 15e6, OUT = "audio/packs/";
const items = JSON.parse(fs.readFileSync("audio/frases.json", "utf8")), fds = NAMES.map((n) => fs.openSync(`${SRC}voz-${n}.mp3`, "r"));
// El índice usa 40 bits de la clave. Si dos frases coinciden, ninguna entra: mejor la voz del aparato que oír la frase equivocada.
const times = new Map(); for (const x of items) { const k = x.k.slice(0, 10); times.set(k, (times.get(k) || 0) + 1); }
let fresh = 0; const seen = new Map(), miss = {}, groups = {}, clash = [];
// Orden estable: lo ya empaquetado conserva su sitio y lo nuevo va al final. Así, al publicar solo cambia el último paquete.
const ORDER = "audio/orden.json", before = new Map((fs.existsSync(ORDER) ? JSON.parse(fs.readFileSync(ORDER, "utf8")) : []).map((k, i) => [k, i]));
const place = (x) => before.get(x.k) ?? (x.old ? 1e7 + x.old[0] * 1e9 + x.old[1] : 1e13);
items.sort((a, b) => place(a) - place(b)); const order = [];
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const packs = [[]]; let parts = [], size = 0, total = 0;
const flush = () => { fs.writeFileSync(`${OUT}voz-${String(packs.length).padStart(2, "0")}.mp3`, Buffer.concat(parts)); parts = []; total += size; size = 0; };
for (const x of items) {
  const g = (groups[x.g] ??= { total: 0, grabadas: 0 }), key = parseInt(x.k.slice(0, 10), 16); g.total++;
  if (times.get(x.k.slice(0, 10)) > 1) { clash.push(x.t); continue; }
  let data = null; const f = `audio/mp3/${x.k}.mp3`, now = `audio/voz2/${x.k}.mp3`;
  // Primero la voz nueva; lo que aún no se ha regrabado conserva la anterior.
  if (fs.existsSync(now)) { data = fs.readFileSync(now); fresh++; }
  else if (x.old) { data = Buffer.alloc(x.old[2]); fs.readSync(fds[x.old[0]], data, 0, x.old[2], x.old[1]); }
  else if (fs.existsSync(f)) data = fs.readFileSync(f);
  if (!data?.length) { (miss[x.g] ??= []).push(x.t); continue; }
  if (data.length >= 1 << 24) throw new Error("clip demasiado largo: " + x.t);
  // Un MP3 empieza por ID3 o por la sincronía de trama; otra cosa es un corte mal hecho.
  if (!(data.subarray(0, 3).toString("latin1") === "ID3" || (data[0] === 0xff && (data[1] & 0xe0) === 0xe0))) throw new Error("no es MP3: " + x.t);
  if (size && size + data.length > MAX) { flush(); packs.push([]); }
  packs.at(-1).push([key, data.length]); parts.push(data); size += data.length; seen.set(key, x.t); g.grabadas++; order.push(x.k);
}
flush();
fs.writeFileSync(ORDER, JSON.stringify(order));
const n = packs.reduce((s, p) => s + p.length, 0), buf = Buffer.alloc(4 + packs.length * 4 + n * 8); let at = 4 + packs.length * 4;
buf.writeUInt32BE(packs.length, 0); packs.forEach((p, i) => buf.writeUInt32BE(p.length, 4 + i * 4));
for (const p of packs) for (const [k, l] of p) { buf.writeUIntBE(k, at, 5); buf.writeUIntBE(l, at + 5, 3); at += 8; }
fs.writeFileSync(OUT + "indice.bin", buf);
fs.writeFileSync(OUT + "resumen.json", JSON.stringify({ frases: items.length, grabadas: n, grupos: groups }, null, 1));
console.table(groups); console.log(`${n} de ${items.length} frases (${fresh} con la voz nueva), ${packs.length} paquetes, ${(total / 1e6).toFixed(0)} MB, índice ${(buf.length / 1024).toFixed(0)} KB; sin índice por coincidir la clave: ${clash.join(" | ") || "ninguna"}`);
for (const g in miss) console.log(`sin grabar en ${g}: ${miss[g].length}`);
