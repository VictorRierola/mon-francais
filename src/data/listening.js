import GEN from "./gen/listening.json";
import { PREGUNTAS_EXTRA } from "./lecturas-extra.js";
import { C2_ESCUCHAS } from "./c2-escuchas.js";
/** lines: [quién habla, francés, español]. La voz recorre las líneas; quién habla decide cuál de las dos voces suena. */
export const LISTENING_BANK = [...GEN, ...C2_ESCUCHAS].map((l) => ({ ...l, questions: [...l.questions, ...(PREGUNTAS_EXTRA[l.id] || [])].map((q) => ({ skill: "informacion", ...q })) }));
