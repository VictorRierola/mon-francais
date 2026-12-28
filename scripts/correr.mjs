// Ejecuta un archivo que importa JSON o JSX: lo empaqueta en memoria y lo lanza. Uso: node scripts/correr.mjs archivo.mjs [argumentos]
import esbuild from "esbuild"; import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const file = path.resolve(process.argv[2]), out = path.join("work", `.correr-${process.pid}.mjs`);
fs.mkdirSync("work", { recursive: true });
await esbuild.build({ entryPoints: [file], bundle: true, platform: "node", format: "esm", outfile: out, external: ["esbuild", "playwright-core", "french-verbs-lefff", "node:*"], jsx: "automatic", define: { __CLOUD__: "null" }, logLevel: "error" });
process.argv.splice(1, 1);
try { await import(pathToFileURL(path.resolve(out))); } finally { fs.rmSync(out, { force: true }); }
