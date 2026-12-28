// Todos los ejercicios del banco, fallados y acertados en el reproductor real. Uso: node tests/banco.mjs
import esbuild from "esbuild";
import { chromium } from "playwright-core";

const built = await esbuild.build({ entryPoints: ["tests/banco.jsx"], bundle: true, write: false, format: "iife", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"', __CLOUD__: "null", __AUDIO__: "null" } });
const js = built.outputFiles[0].text, N = 2;
const b = await chromium.launch({ channel: "chrome", headless: true });
const res = await Promise.all([...Array(N)].map(async (_, k) => {
  const ctx = await b.newContext(), p = await ctx.newPage();
  await p.route("http://prueba.test/", (r) => r.fulfill({ contentType: "text/html", body: "<!doctype html><body></body>" }));
  await p.goto("http://prueba.test/");
  await p.evaluate(js);
  return p.evaluate(([a, c]) => window.probar(a, c), [k, N]);
}));
const out = res.flatMap((r) => r.out);
await b.close();
console.log(`${res.reduce((s, r) => s + r.done, 0)} pasadas, ${out.length} fallos`);
out.filter((x) => !/sin expl/.test(x)).forEach((x) => console.log(x));
process.exit(out.length ? 1 : 0);
