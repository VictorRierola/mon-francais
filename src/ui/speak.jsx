import React, { createContext, useContext } from "react";
import { speak } from "../logic/speech.js";
import { spoken } from "../logic/text.js";
import { Volume2 } from "./icons.jsx";

export const VoiceContext = createContext(true);
/** No aparece si no hay ni grabaciones ni voz francesa; Ajustes explica cómo instalar una. */
export function SpeakButton({ text, size = 18, slow = false }) {
  const ok = useContext(VoiceContext);
  if (!ok) return null;
  return (
    <button type="button" className="say" aria-label={`Escuchar: ${text.slice(0, 60)}`} onClick={(e) => { e.stopPropagation(); e.preventDefault(); speak(spoken(text), { slow }); }}>
      <Volume2 size={size} aria-hidden="true" />
    </button>
  );
}
