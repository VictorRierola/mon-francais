import * as c from "./conjugation.js";

/** Todos los tiempos en un solo sitio: nombre, formas y módulo que los explica. */
const T = (id, label, skill, topic, level) => ({ id, label, skill, topic, level, forms: c.FORMS[id] });
export const TENSES = [
  T("present", "Présent", "presente", "a1-verbos-er", "A1"),
  T("compose", "Passé composé", "passe-compose", "a2-pc-avoir", "A2"),
  T("imparfait", "Imparfait", "imparfait", "a2-imparfait", "A2"),
  T("futur", "Futur simple", "futuro", "a2-futur", "A2"),
  T("imperatif", "Impératif", "imperativo", "a2-imperatif", "A2"),
  T("plusqueparfait", "Plus-que-parfait", "pluscuamperfecto", "b1-pqp", "B1"),
  T("conditionnel", "Conditionnel présent", "condicional", "b1-conditionnel", "B1"),
  T("subjonctif", "Subjonctif présent", "subjuntivo", "b1-subj-formas", "B1"),
  T("futuranterieur", "Futur antérieur", "futuro", "b2-futur-anterieur", "B2"),
  T("condpasse", "Conditionnel passé", "condicional", "b2-cond-passe", "B2"),
  T("subjpasse", "Subjonctif passé", "subjuntivo", "b2-subj-passe", "B2"),
  T("passesimple", "Passé simple", "tiempos-literarios", "c1-passe-simple", "C1"),
  T("subjimparfait", "Subjonctif imparfait", "tiempos-literarios", "c2-modos", "C2"),
];
export const TENSE_BY_ID = Object.fromEntries(TENSES.map((t) => [t.id, t]));
export const PERSONS = ["je", "tu", "il, elle, on", "nous", "vous", "ils, elles"];
/** En español, para situar cada tiempo. */
export const TENSE_ES = { present: "hablo", compose: "he hablado, hablé", imparfait: "hablaba", futur: "hablaré", imperatif: "habla", plusqueparfait: "había hablado", conditionnel: "hablaría", subjonctif: "que hable", futuranterieur: "habré hablado", condpasse: "habría hablado", subjpasse: "que haya hablado", passesimple: "hablé (en textos literarios)", subjimparfait: "que hablara (en textos literarios)" };
/** Las seis frases de ejemplo de un verbo en un tiempo; huecos null, [] si no hay. */
export const examplesFor = (v, tense) => (v.ex?.[tense] || []).map((e) => e && { fr: e[0], es: e[1] });
export const { FORMS, withSubject, spellings, plain, isPron, imperatif, imperatifNegatif, participePresent } = c;
