// Sirve la versión web con las reglas de vercel.json (cabeceras y rutas) y admite rangos, como GitHub Pages. Uso: node tests/servidor.mjs [carpeta] [puerto]
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import zlib from "node:zlib"; import { fileURLToPath } from "node:url";
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".webmanifest": "application/manifest+json", ".txt": "text/plain" };
export function serve(dir, port, extraConnect = "") {
  const cfg = JSON.parse(fs.readFileSync(new URL("../vercel.json", import.meta.url), "utf8")), base = path.resolve(dir), zip = new Map();
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = path.join(base, url === "/" ? "index.html" : url);
    if (!file.startsWith(base) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      if (!cfg.rewrites.some((r) => new RegExp(`^${r.source}$`).test(url))) { res.writeHead(404); return res.end("404"); }
      file = path.join(base, "index.html");
    }
    for (const h of cfg.headers) if (new RegExp(`^${h.source}$`).test(url)) for (const { key, value } of h.headers) res.setHeader(key, key === "Content-Security-Policy" && extraConnect ? value.replace("connect-src 'self'", `connect-src 'self' ${extraConnect}`) : value);
    res.setHeader("Content-Type", TYPE[path.extname(file)] || "application/octet-stream");
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
    if (range) {
      const size = fs.statSync(file).size, a = +range[1], z = Math.min(range[2] ? +range[2] : size - 1, size - 1);
      if (a > z) { res.writeHead(416); return res.end(); }
      res.writeHead(206, { "Content-Range": `bytes ${a}-${z}/${size}`, "Content-Length": z - a + 1 }); return fs.createReadStream(file, { start: a, end: z }).pipe(res);
    }
    let body = fs.readFileSync(file);
    if (/\.(js|css|html|svg)$/.test(file)) { if (!zip.has(file)) zip.set(file, zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } })); body = zip.get(file); res.setHeader("Content-Encoding", "br"); }
    res.end(body);
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok(server)));
}
if (path.resolve(process.argv[1] || "") === fileURLToPath(import.meta.url)) { await serve(process.argv[2] || "dist-web", Number(process.argv[3]) || 4173); console.log(`http://localhost:${Number(process.argv[3]) || 4173}`); }
