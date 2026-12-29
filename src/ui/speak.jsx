import React, { createContext, useContext, useState } from "react";
import { speak, warm } from "../logic/speech.js";
import { spoken } from "../logic/text.js";
import { Volume2 } from "./icons.jsx";

export const VoiceContext = createContext(true);
/** No aparece si no hay ni grabaciones ni voz francesa; Ajustes explica cómo instalar una. */
export function SpeakButton({ text, size = 18, slow = false, voice }) {
  const ok = useContext(VoiceContext);
  const [mute, setMute] = useState(false);
  if (!ok) return null;
  // Frase sin grabación en un aparato sin voz francesa: se dice, en vez de quedarse en silencio.
  if (mute) return <a className="link shrink-0 text-base" href="#/ajustes" role="status">Sin voz aquí</a>;
  return (
    <button type="button" className="say" onPointerEnter={() => warm(spoken(text), voice)} aria-label={`Escuchar: ${text.slice(0, 60)}`} onClick={(e) => { e.stopPropagation(); e.preventDefault(); speak(spoken(text), { slow, voice }).then((sounded) => { if (!sounded) setMute(true); }); }}>
      <Volume2 size={size} aria-hidden="true" />
    </button>
  );
}
