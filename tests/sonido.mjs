// Grabaciones de verdad: se piden por trozos, se decodifican y suenan. Uso: node scripts/correr.mjs tests/sonido.mjs   (o APP_URL=https://…)
import { chromium } from "playwright-core"; import fs from "node:fs"; import { serve } from "./servidor.mjs"; import { speechKey } from "../src/logic/speech-key.js";
let bad = 0; const ok = (c, m) => { console.log((c ? "ok    " : "FALLO ") + m); if (!c) bad++; };
const server = process.env.APP_URL ? null : await serve("dist-pages", 4185), url = process.env.APP_URL || "http://localhost:4185/";
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--autoplay-policy=no-user-gesture-required", "--mute-audio"] }), ctx = await b.newContext(), page = await ctx.newPage(), errors = [], got = [];
page.setDefaultTimeout(20000); page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text())); page.on("response", (r) => /\.mp3/.test(r.url()) && got.push(r.status()));
await page.addInitScript(() => { localStorage.setItem("progreso-mon-francais-v1", JSON.stringify({ settings: { level: "A1", goal: 20, rate: 0.9, onboarded: true } })); window.__play = []; const P = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { const a = this; a.addEventListener("ended", () => window.__play.push([a.duration, a.currentTime])); return P.call(a); }; });
await page.goto(url + "#/biblioteca/vocabulario/Colores"); await page.getByRole("button", { name: "Escuchar: rouge", exact: true }).click(); await page.waitForFunction(() => window.__play.length > 0); const [d, t] = (await page.evaluate(() => window.__play))[0];
ok(d > 0.3 && t >= d - 0.1, `una palabra suena entera (${d.toFixed(1)} s)`); ok(got[0] === 206, "se descarga solo el trozo necesario: " + got[0]);
await page.evaluate(() => { location.hash = "#/practicar/escucha/ad-a1-gare"; }); await page.getByRole("button", { name: "Escuchar", exact: true }).click(); await page.waitForFunction(() => window.__play.length > 3, null, { timeout: 40000 }); ok(true, "una escucha encadena sus frases");
// Muestra al azar de todo el índice: cada clip tiene que ser un MP3 completo y de duración proporcional a su texto.
const phrases = JSON.parse(fs.readFileSync("audio/frases.json", "utf8")).filter((x) => x.old || ["mp3", "voz2"].some((d) => fs.existsSync(`audio/${d}/${x.k}.mp3`))), pick = [...Array(120)].map(() => phrases[Math.floor(Math.random() * phrases.length)]);
const res = await page.evaluate(async (list) => {
  const app = [...document.scripts].find((s) => /app-/.test(s.src)).src, src = await (await fetch(app)).text(), files = [...new Set(src.match(/assets\/voz-[\w-]+\.(?:mp3|bin)/g))], at = (f) => new URL(f, document.baseURI).href;
  const buf = await (await fetch(at(files.find((f) => /bin$/.test(f))))).arrayBuffer(), dv = new DataView(buf), n = dv.getUint32(0), map = new Map(), packs = files.filter((f) => /mp3$/.test(f)).sort(); let p = 4 + n * 4;
  for (let i = 0; i < n; i++) { let off = 0; for (let k = dv.getUint32(4 + i * 4); k > 0; k--, p += 8) { const len = (dv.getUint16(p + 5) << 8) | dv.getUint8(p + 7); map.set(dv.getUint32(p) * 256 + dv.getUint8(p + 4), [i, off, len]); off += len; } }
  const ac = new OfflineAudioContext(1, 1, 24000), out = [];
  for (const { k, t } of list) { const h = map.get(k); if (!h) { out.push([t, "no está"]); continue; } const r = await fetch(at(packs[h[0]]), { headers: { Range: `bytes=${h[1]}-${h[1] + h[2] - 1}` } }); try { const a = await ac.decodeAudioData(await r.arrayBuffer()); out.push([t, a.duration]); } catch { out.push([t, "no se decodifica"]); } }
  return { out, total: map.size, packs: n, files: packs.length };
}, pick.map((x) => ({ k: parseInt(x.k.slice(0, 10), 16), t: x.t })));
const wrong = res.out.filter(([t, s]) => typeof s !== "number" || s < 0.25 || s < t.length / 30 || s > 2.5 + t.length / 7);
ok(res.packs === res.files && res.total > 25000, `índice: ${res.total} grabaciones en ${res.packs} paquetes`); ok(wrong.length <= 1 && !wrong.some((x) => typeof x[1] !== "number"), `${res.out.length} clips al azar decodificados; raros: ${JSON.stringify(wrong)}`);
ok(speechKey("bonjour").length === 16, "clave de voz"); ok(!errors.length, "sin errores " + (errors[0] || ""));
await b.close(); server?.close(); process.exit(bad ? 1 : 0);
