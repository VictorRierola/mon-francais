import GEN from "./gen/verbs.json";
import { VERBOS_EXTRA } from "./verbos-extra.js";
import { TRANSITIONS } from "./verbos-notas.js";
/** El nivel de la app de origen seguía el orden de los temas; aquí, el momento en que hace falta el verbo. */
const LEVEL = {};
const put = (l, s) => s.split(", ").forEach((v) => { LEVEL[v] = l; });
put("A1", "manger, boire, dormir, travailler, jouer, regarder, écouter, écrire, lire, comprendre, finir, partir, sortir, arriver, acheter, payer, demander, donner, trouver, rester, chercher, ouvrir, fermer, vivre, apprendre, préparer, marcher, téléphoner, monter, descendre, rentrer");
put("A2", "suivre, croire, répondre, envoyer, recevoir, appeler, choisir, tenir, réussir, naître, mourir, devenir, emprunter, prêter, réparer, déménager, quitter, garder, servir, promettre, permettre, plaire, se souvenir, s'occuper, se tromper, s'inquiéter, répéter, manquer, conseiller");
export const VERBS = [...GEN, ...VERBOS_EXTRA].map((v) => ({ ...v, level: LEVEL[v.inf] || v.level, ...(TRANSITIONS[v.inf] ? { prep: TRANSITIONS[v.inf] } : {}) }));
export const VERB = Object.fromEntries(VERBS.map((v) => [v.inf, v]));
