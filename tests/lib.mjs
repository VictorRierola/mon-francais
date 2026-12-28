// Utilidades de las pruebas de navegador. APP_URL permite pasar las mismas pruebas por la web publicada.
import { chromium } from "playwright-core";
import path from "node:path";
import { pathToFileURL } from "node:url";
export const URL0 = process.env.APP_URL || pathToFileURL(path.resolve("dist/mon-francais.html")).href;
export const launch = () => chromium.launch({ channel: "chrome", headless: true });
export const KEY = "progreso-mon-francais-v1";
export const day = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export async function open(browser, { width = 1280, height = 860, data = null, voice = true, ...rest } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", ...rest });
  await ctx.addInitScript(({ KEY, data, voice }) => {
    if (data && !localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(data));
    if (voice) { speechSynthesis.getVoices = () => [{ name: "Google français", lang: "fr-FR" }]; window.SpeechSynthesisUtterance = function (t) { this.text = t; }; window.__said = []; { const P = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__said.push("♪" + this.src); return P.call(this); }; } speechSynthesis.speak = (u) => { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 5); }; }
  }, { KEY, data, voice });
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", (e) => errors.push("pageerror " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/net::|Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  page.__errors = errors;
  return { ctx, page, errors };
}
export const goTo = async (page, r) => { await page.goto(URL0 + "#/" + r); await page.waitForSelector("h1", { timeout: 12000 }).catch(() => { throw new Error("sin h1: " + r + " " + page.__errors?.join(" | ")); }); await page.waitForTimeout(60); };
