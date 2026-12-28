import GEN from "./gen/listening.json";
import { C2_ESCUCHAS } from "./c2-escuchas.js";
/** lines: [quién habla, francés, español]. La voz recorre las líneas; quién habla decide cuál de las dos voces suena. */
export const LISTENING_BANK = [...GEN, ...C2_ESCUCHAS].map((l) => ({ ...l, questions: l.questions.map((q) => ({ skill: "informacion", ...q })) }));
