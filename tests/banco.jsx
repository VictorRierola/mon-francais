// Página de prueba: pasa todos los ejercicios del banco por el reproductor real, fallando y acertando. La usa tests/banco.mjs.
import React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { ProgressContext, useProgressStore } from "../src/logic/progress.js";
import { DRILLS, drillItem } from "../src/logic/engine.js";
import { Player } from "../src/ui/player.jsx";
import { VoiceContext } from "../src/ui/speak.jsx";

const bare = (x) => x.toLowerCase().replace(/[?!.,;:«»]/g, "").trim();
const tick = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
class Catch extends React.Component {
  state = {};
  static getDerivedStateFromError(e) { return { e }; }
  render() { return this.state.e ? <p id="roto">{String(this.state.e)}</p> : this.props.children; }
}
function Shell({ item }) {
  const app = useProgressStore();
  if (!app.progress) return null;
  return <ProgressContext.Provider value={app}><VoiceContext.Provider value={false}><Player items={[item]} title="Prueba" onExit={() => {}} /></VoiceContext.Provider></ProgressContext.Provider>;
}
const one = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const button = (t) => all("button").find((b) => b.textContent.trim() === t);
const says = (o, t) => [...o.querySelectorAll("span")].some((s) => s.textContent === t);

async function respond(item, right, bad) {
  if (item.kind === "choice") return flushSync(() => all(".opt").find((o) => says(o, item.answer) === right).click());
  if (!right) return flushSync(() => button("No lo sé").click());
  if (item.kind === "order") {
    for (const w of item.answer.split(/\s+/).map(bare).filter(Boolean)) {
      const t = all(".tiles:not(.slot) .tile:not([disabled])").find((x) => bare(x.textContent) === w);
      if (!t) return bad("falta la ficha " + w);
      flushSync(() => t.click());
    }
  } else {
    const f = one("#resp");
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(f, item.answer);
    flushSync(() => f.dispatchEvent(new Event("input", { bubbles: true })));
  }
  await tick();
  return flushSync(() => button("Comprobar").click());
}

window.probar = async (k, n) => {
  const out = [];
  let done = 0;
  for (const d of DRILLS.filter((_, i) => i % n === k)) for (const right of [false, true]) {
    const host = document.createElement("div");
    document.body.replaceChildren(host);
    const root = createRoot(host), item = drillItem(d), bad = (m) => out.push(`${d.id} ${right ? "bien" : "mal"}: ${m} · ${d.q || d.es}`);
    flushSync(() => root.render(<Catch><Shell item={item} /></Catch>));
    await tick();
    for (let w = 0; w < 50 && !one(".stage-body") && !one("#roto"); w++) await tick();
    await new Promise((r) => setTimeout(r, 12));
    try { await respond(item, right, bad); } catch (e) { bad(e.message); }
    await tick();
    for (let w = 0; w < 50 && !one(".verdict")?.textContent && !one("#roto"); w++) await tick();
    const v = one(".verdict"), text = v?.textContent || "";
    if (one("#roto")) bad("se cae: " + one("#roto").textContent);
    else if (!v) bad("sin respuesta");
    else {
      if (v.classList.contains("right") !== right) bad("veredicto equivocado: " + text.slice(0, 80));
      if (!right && !text.includes(item.answer)) bad("no enseña la respuesta: " + text.slice(0, 90));
      if (!right && !d.x) bad("sin explicación");
      if (/undefined|null|NaN/.test(text)) bad("texto roto");
    }
    root.unmount();
    done++;
  }
  return { done, out };
};
