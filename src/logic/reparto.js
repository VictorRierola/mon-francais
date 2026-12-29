/* Qué voz dice cada cosa. "a": la profesora, voz de toda la app. "h": hombre. "b" y "g": otra mujer y otro hombre, para que en un diálogo no hablen dos personas con la misma voz. */
const HOMBRES = /^(M\.|Monsieur|Karim|Hugo|Tom|Paul|Nicolas|Lucas|Yanis|Olivier|Maxime|Pierre|Marc|Romain|Mehdi|Théo|Julien|Sami|Bertrand|Auditeur|Orateur|Animateur|Modérateur|Chroniqueur|Conseiller$|Policier|Client$|Patient$|Candidat$|Passant|Pharmacien|Vendeur|Serveur|Employé$|Voyageur|Historien|Salarié|Éditeur|Développeur|Hôtelier|Éleveur|Promoteur|Enseignant|Médecin|Syndicaliste|Propriétaire|Garagiste|Agent$|Acheteur|Restaurant|Chercheur|Professeur$|Élu$|Maire|Parent|Responsable|Graphiste|Camarero|Un vecino|Vendedor|Asesor|Agente$)/;
/** Reparte las voces de una conversación: a cada nombre, la suya. */
export function cast(names) {
  const men = ["h", "g"], women = ["a", "b"], out = {};
  for (const n of names) if (!(n in out)) { const own = HOMBRES.test(n) ? men : women; out[n] = own.length > 1 ? own.shift() : own[0]; }
  return out;
}
export const voiceOf = (name) => (HOMBRES.test(name || "") ? "h" : "a");
/** Diálogos escritos seguidos (— … — …): se alternan dos voces, salvo los que piden otro reparto. */
export const turnsOf = (text, voices = "ah") => String(text).replace(/^—\s*/, "").split(/\s—\s?/).map((t, i) => [t, voices[i % voices.length]]);

/* Las respuestas de los ejercicios mezclan español y francés: la voz francesa solo lee lo francés. */
const ESPANOL = /[ñ¿¡áíóú[\]]|^(dos|no|z|t)$|(?<![\p{L}'’])(el|los|las|con|del|sin|para|necesito|viendo|gire|solo bebo|incluidos|cuelgue|espero|primera|quien|negaron|situar|argumento|estoy|poco|reformular|literario|masculino|probablemente|temo|vio|probabilidad|tengo|dar|hay|cuestionar|indirecto|acercar|peso|enfado|elogio|dilema|ataque|torpe|hacerlo|quieres|palabras|novio|gasolinera|comer|este caso|esperaba|sellado|vuelta)(?!\p{L})/iu;
export const isSpanish = (text) => ESPANOL.test(text);
/** Lo que se puede oír de un ejercicio: la frase completa, la respuesta si es francesa o lo francés que cita la pregunta. */
export function frenchOf(item) {
  if (item.full?.fr) return item.full.fr;
  if (item.optLang !== "es" && !isSpanish(item.answer)) return item.answer;
  return [...String(item.q || "").matchAll(/«\s*([^»]+?)\s*»/g)].map((m) => m[1]).find((t) => !t.includes("___") && !isSpanish(t)) || null;
}

/** Lo que suena al tocar una palabra de una lectura: en minúscula, y un "l'" o un "qu'" con la palabra a la que va pegado. */
export function tappedSound(word, rest = "") {
  const low = word.slice(1) === word.slice(1).toLowerCase() ? word.toLowerCase() : word, glued = rest.match(/^['’](\p{L}+)/u);
  return glued && /^(?:[cdjlmnst]|qu|(?:jus|lors|puis|quoi)qu)$/.test(low) ? `${low}'${glued[1]}` : low;
}
