import React, { useEffect, useRef, useState } from "react";
import { missedWords, similarity } from "../logic/text.js";
import { stopSpeaking } from "../logic/speech.js";
import { Mic } from "./icons.jsx";

/** Graba la voz para escucharse. La grabación no sale del aparato. */
export function Recorder() {
  const [state, setState] = useState("idle");
  const [url, setUrl] = useState(null);
  const [secs, setSecs] = useState(0);
  const rec = useRef(null);
  useEffect(() => { if (state !== "on") return; const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t); }, [state]);
  useEffect(() => () => { rec.current?.stream.getTracks().forEach((t) => t.stop()); }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  if (!navigator.mediaDevices || !window.MediaRecorder) return <p className="soft">Este navegador no graba audio aquí. Habla en voz alta o usa la grabadora del móvil.</p>;
  async function start() {
    try {
      stopSpeaking();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream), data = [];
      r.ondataavailable = (e) => data.push(e.data);
      r.onstop = () => { stream.getTracks().forEach((t) => t.stop()); setUrl(URL.createObjectURL(new Blob(data, { type: r.mimeType }))); setState("done"); };
      rec.current = r; r.start(); setSecs(0); setState("on");
    } catch { setState("denied"); }
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        {state === "on" ? <button type="button" className="btn danger" onClick={() => rec.current.stop()}>Parar ({secs} s)</button> : <button type="button" className="btn" onClick={start}><Mic size={18} aria-hidden="true" />{state === "done" ? "Grabar otra vez" : "Grabar"}</button>}
        {url && state === "done" && <audio controls src={url} aria-label="Tu grabación" />}
      </div>
      <p className="soft mt-2" role="status">{state === "denied" ? "El micrófono está bloqueado. Permite el acceso en el candado de la barra de direcciones y prueba otra vez." : "La grabación se queda en este aparato y desaparece al salir de la página."}</p>
    </div>
  );
}

const Recognition = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
export const canRecognize = !!Recognition;
/** Decir una frase y ver qué ha entendido el navegador. Orienta; no mide el acento. */
export function SayIt({ text, onResult }) {
  const [state, setState] = useState("idle"); // idle | on | done | denied | none
  const [heard, setHeard] = useState("");
  const rec = useRef(null);
  useEffect(() => { setState("idle"); return () => rec.current?.abort(); }, [text]);
  if (!Recognition) return null;
  function start() {
    stopSpeaking();
    const r = new Recognition();
    r.lang = "fr-FR"; r.interimResults = false; r.maxAlternatives = 3;
    r.onresult = (e) => {
      const best = [...e.results[0]].map((a) => a.transcript).sort((a, b) => similarity(b, text) - similarity(a, text))[0];
      setHeard(best); setState("done"); onResult?.(similarity(best, text));
    };
    r.onerror = (e) => setState(e.error === "not-allowed" || e.error === "service-not-allowed" ? "denied" : "none");
    r.onend = () => setState((s) => (s === "on" ? "none" : s));
    rec.current = r; r.start(); setState("on");
  }
  const score = state === "done" ? similarity(heard, text) : 0, miss = state === "done" ? missedWords(text, heard) : [];
  return (
    <div>
      <button type="button" className="btn line" onClick={state === "on" ? () => rec.current.stop() : start}><Mic size={18} aria-hidden="true" />{state === "on" ? "Te escucho, toca para parar" : state === "idle" ? "Decirlo yo" : "Decirlo otra vez"}</button>
      <div role="status" className="mt-2">
        {state === "denied" && <p className="soft">El micrófono está bloqueado. Permite el acceso en la barra de direcciones y prueba otra vez.</p>}
        {state === "none" && <p className="soft">No se ha oído nada claro. Acércate al micrófono y habla sin prisa.</p>}
        {state === "done" && <><p><b style={{ color: score >= 0.85 ? "var(--ok)" : "var(--no)" }}>{score >= 0.95 ? "Se ha entendido todo." : score >= 0.85 ? "Se entiende casi todo." : "Todavía no se entiende bien."}</b> El navegador ha oído: <span lang="fr">{heard}</span></p>
          {miss.length > 0 && score < 0.95 && <p className="soft">Repite con cuidado: <b lang="fr">{miss.slice(0, 6).join(", ")}</b></p>}</>}
      </div>
    </div>
  );
}
export const RecognitionNote = () => <p className="soft max-w-[60ch]">{canRecognize ? "«Decirlo yo» usa el reconocimiento de voz del navegador, que en Chrome y Edge envía el audio a sus servidores para transcribirlo. Dice si se te entiende; no es una nota de acento." : "Este navegador no reconoce la voz. Graba y compara con el modelo; en Chrome o Edge también puedes ver qué se entiende."}</p>;
