// Versión para publicar en la web: HTML, JS, CSS, fuentes y grabaciones en archivos separados, con caché larga.
// Uso: node scripts/build-web.mjs --paginas    dist-pages/: sin cuentas y con rutas relativas, para GitHub Pages
//      node scripts/build-web.mjs              dist-web/: con cuentas; lee FIREBASE_* del entorno o de .env
//      node scripts/build-web.mjs --emulador   cuentas en el emulador local, para pruebas
import esbuild from "esbuild"; import postcss from "postcss"; import tailwind from "tailwindcss";
import crypto from "node:crypto"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), p = (...x) => path.join(root, ...x);
const local = process.argv.includes("--emulador"), pages = process.argv.includes("--paginas"), out = p(pages ? "dist-pages" : local ? "dist-web-prueba" : "dist-web");
// GitHub Pages sirve el proyecto en /mon-francais/: ahí toda ruta tiene que ser relativa.
const base = pages ? "./" : "/";
if (!local && !pages && fs.existsSync(p(".env"))) process.loadEnvFile(p(".env"));
const need = { apiKey: "FIREBASE_API_KEY", authDomain: "FIREBASE_AUTH_DOMAIN", projectId: "FIREBASE_PROJECT_ID", appId: "FIREBASE_APP_ID" };
const cloud = pages ? null : local ? { apiKey: "demo", authDomain: "localhost", projectId: "demo-mon-francais", appId: "demo", emulator: true } : Object.fromEntries(Object.entries(need).map(([k, v]) => [k, process.env[v]?.trim()]));
const missing = pages ? [] : Object.keys(need).filter((k) => !cloud[k]).map((k) => need[k]);
// Publicar sin cuentas por descuido sería peor que no publicar.
if (missing.length) { console.error(`Faltan variables de entorno: ${missing.join(", ")}. Mira .env.example.`); process.exit(1); }

fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, "assets"), { recursive: true });
const asset = (name, data) => { const ext = path.extname(name), file = `assets/${path.basename(name, ext)}-${crypto.createHash("sha256").update(data).digest("hex").slice(0, 10)}${ext}`; fs.writeFileSync(path.join(out, file), data); return base + file; };
const font = (pkg, file) => asset(file, fs.readFileSync(p("node_modules/@fontsource-variable", pkg, "files", file)));
// Las grabaciones se preparan aparte (scripts/audio). Sin ellas la app usaría solo la voz del aparato: se avisa.
const dir = p("audio/packs"), sound = fs.existsSync(path.join(dir, "indice.bin"))
  ? { index: asset("voz.bin", fs.readFileSync(path.join(dir, "indice.bin"))), packs: fs.readdirSync(dir).filter((f) => f.endsWith(".mp3")).sort().map((f) => asset(f, fs.readFileSync(path.join(dir, f)))) } : null;
if (!sound) console.warn("AVISO: no hay audio/packs; la web sale sin grabaciones.");
const [js, css] = await Promise.all([
  esbuild.build({ entryPoints: { app: p("src/main.jsx") }, bundle: true, splitting: true, format: "esm", outdir: path.join(out, "assets"), entryNames: "[name]-[hash]", chunkNames: "parte-[hash]", minify: true, charset: "utf8", jsx: "automatic", target: ["chrome100", "safari15", "firefox100"], define: { "process.env.NODE_ENV": '"production"', __CLOUD__: JSON.stringify(cloud), __AUDIO__: JSON.stringify(sound) }, metafile: true, legalComments: "none", logLevel: "warning" }),
  postcss([tailwind({ config: p("tailwind.config.cjs") })]).process(fs.readFileSync(p("src/styles.css"), "utf8"), { from: p("src/styles.css") }),
]);
const title = font("bricolage-grotesque", "bricolage-grotesque-latin-wght-normal.woff2"), text = font("literata", "literata-latin-wght-normal.woff2");
// Una ruta relativa dentro del CSS parte de assets/, no de la página.
const inCss = (u) => (pages ? "./" + path.basename(u) : u);
const sheet = asset("estilo.css", (await esbuild.transform(css.css, { loader: "css", minify: true, charset: "utf8" })).code.replaceAll("__TITULO__", inCss(title)).replaceAll("__TEXTO__", inCss(text)));
const [entry, info] = Object.entries(js.metafile.outputs).find(([, o]) => o.entryPoint?.endsWith("main.jsx"));
const main = base + "assets/" + path.basename(entry), parts = info.imports.filter((i) => i.kind === "import-statement").map((i) => base + "assets/" + path.basename(i.path));
const icon = fs.readFileSync(p("src/index.html"), "utf8").match(/data:image\/svg\+xml,([^"]+)"/)[1];
fs.writeFileSync(path.join(out, "icono.svg"), decodeURIComponent(icon));
fs.writeFileSync(path.join(out, "robots.txt"), "User-agent: *\nAllow: /\n");
fs.writeFileSync(path.join(out, "manifest.webmanifest"), JSON.stringify({ name: "Mon Français", short_name: "Mon Français", lang: "es", start_url: base, display: "standalone", background_color: "#f6f5fb", theme_color: "#2A1C4D", icons: [{ src: base + "icono.svg", sizes: "any", type: "image/svg+xml" }] }));
// El punto y coma final importa: antivirus como Kaspersky añaden reglas al final de la política.
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://i.ytimg.com; font-src 'self'; connect-src 'self'; frame-src https://www.youtube-nocookie.com; media-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self';";
let html = fs.readFileSync(p("src/index.html"), "utf8")
  .replace(/<link rel="icon"[^>]*>/, () => `<link rel="icon" href="${base}icono.svg" type="image/svg+xml" />\n<link rel="manifest" href="${base}manifest.webmanifest" />\n<meta property="og:title" content="Mon Français" />\n<meta property="og:description" content="Curso de francés para hispanohablantes, del A1 al C2, con preparación para DELF, DALF, TCF y TEF." />\n<meta property="og:type" content="website" />\n<link rel="preload" href="${title}" as="font" type="font/woff2" crossorigin />`)
  .replace("<style>/*__CSS__*/</style>", () => `<link rel="stylesheet" href="${sheet}" />\n${parts.map((x) => `<link rel="modulepreload" href="${x}" />`).join("\n")}`)
  .replace("<script>/*__JS__*/</script>", () => `<script type="module" src="${main}"></script>`);
// GitHub Pages no deja poner cabeceras: la política de seguridad va en la página.
if (pages) html = html.replace(/<meta charset[^>]*>/i, (m) => `${m}\n<meta http-equiv="Content-Security-Policy" content="${CSP}" />`);
if (pages && !html.includes(CSP)) throw new Error("index.html ha cambiado: no encuentro la meta charset");
if (/__(CSS|JS)__/.test(html)) throw new Error("index.html ha cambiado: no encuentro la marca");
fs.writeFileSync(path.join(out, "index.html"), html);
const files = fs.readdirSync(path.join(out, "assets")).map((f) => [f, fs.statSync(path.join(out, "assets", f)).size]), mp3 = files.filter(([f]) => f.endsWith(".mp3"));
console.log(`${path.basename(out)}/ listo: ${files.filter(([f]) => !f.endsWith(".mp3")).map(([f, k]) => `${f} ${Math.round(k / 1024)} KB`).join(", ")}; ${mp3.length} paquetes de voz, ${Math.round(mp3.reduce((s, x) => s + x[1], 0) / 1e6)} MB`);
