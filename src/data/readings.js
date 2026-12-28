import GEN from "./gen/readings.json";
import { PREGUNTAS_EXTRA } from "./lecturas-extra.js";
import { C2_LECTURAS } from "./c2-lecturas.js";
const KIND = { corta: "Texto corto", historia: "Historia", articulo: "Artículo", mensaje: "Mensaje", anuncio: "Anuncio", ensayo: "Ensayo" };
export const READINGS = [...GEN, ...C2_LECTURAS].map((r) => ({ ...r, tipo: KIND[r.kind] || "Texto", questions: [...r.questions, ...(PREGUNTAS_EXTRA[r.id] || [])].map((q) => ({ skill: "informacion", ...q })) }));
