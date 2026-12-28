import { G_ER, G_MAS } from "../data/glosario.js";
import { VERBS } from "../data/verbs.js";
import { VOCAB } from "../data/vocab.js";
import { FORMS, bare, participePresent, spellings } from "./conjugation.js";
import { pluralWord } from "./nombres.js";
import { PERSONS, TENSE_BY_ID } from "./tenses.js";
import { clean, vocabAnswers } from "./text.js";

/** Diccionario al toque: forma → traducción. Se crea cuando se toca la primera palabra. */
let dict = null;
const SMALL = `le:el, lo (delante de verbo)|la:la|les:los, las|l:el, la, lo|un:un|une:una|des:unos, unas; de los|du:del; algo de|de:de|d:de|au:al, en el|aux:a los, en los|à:a, en|et:y|ou:o|où:dónde, donde|que:que|qu:que|qui:quien, que|quoi:qué|dont:del que, cuyo|je:yo|j:yo|tu:tú|il:él|elle:ella|on:uno, nosotros|nous:nosotros, nos|vous:usted, vosotros, os|ils:ellos|elles:ellas|me:me|m:me|te:te|t:te|se:se|s:se; si|lui:le, a él; él|leur:les, a ellos; su|leurs:sus|y:allí, en ello|en:en; de ello|moi:yo, mí|toi:tú, ti|eux:ellos|soi:sí mismo|ce:este, ese; lo|c:esto, eso|ça:eso|cela:eso|ceci:esto|cet:este, ese|cette:esta, esa|ces:estos, esos|mon:mi|ma:mi|mes:mis|ton:tu|ta:tu|tes:tus|son:su|sa:su|ses:sus|notre:nuestro|nos:nuestros|votre:su, vuestro|vos:sus, vuestros|ne:no (con pas)|n:no (con pas)|pas:no|plus:más; ya no|moins:menos|rien:nada|personne:nadie; persona|jamais:nunca|aucun:ningún|aucune:ninguna|avec:con|sans:sin|pour:para, por|par:por|dans:en, dentro de|sur:sobre, en|sous:bajo|chez:en casa de|entre:entre|vers:hacia|depuis:desde, desde hace|pendant:durante|avant:antes|après:después|contre:contra|jusqu:hasta|mais:pero|donc:así que|car:porque, pues|si:si; tan; sí|comme:como|quand:cuando|lorsque:cuando|parce:porque (parce que)|puisque:ya que|afin:para, a fin de|quel:qué, cuál|quelle:qué, cuál|quels:qué, cuáles|quelles:qué, cuáles|tout:todo|toute:toda|tous:todos|toutes:todas|autre:otro|autres:otros|même:mismo; incluso|chaque:cada|bien:bien|mieux:mejor|oui:sí|non:no|voici:aquí está|voilà:ahí está|celui:el (que)|celle:la (que)|ceux:los (que)|celles:las (que)|notamment:en particular|cependant:sin embargo|afin:para`;
function build() {
  dict = new Map();
  const put = (k, v) => { k = clean(k); if (!k) return; const have = dict.get(k); if (!have) dict.set(k, [v]); else if (have.length < 2 && have.every((h) => h.es !== v.es)) have.push(v); };
  SMALL.split("|").forEach((x) => { const [k, es] = x.split(/:(.*)/); put(k, { fr: k, es }); });
  const SIMPLE = ["present", "imparfait", "futur", "conditionnel", "subjonctif", "passesimple"];
  for (const v of VERBS) {
    const word = bare(v.inf).split(" ")[0], e = { fr: v.inf, es: v.es };
    put(word, e);
    for (const f of spellings(`${v.pp}(e)`)) put(f.split(" ")[0], { ...e, form: "participio" });
    put(participePresent(v).replace(/^se |^s'/, "").split(" ")[0], { ...e, form: "participio presente" });
    for (const t of SIMPLE) FORMS[t](v).forEach((f, i) => { if (f) put(f.replace(/^(me|te|se|nous|vous) |^[mts]'/, "").split(" ")[0], { ...e, form: `${TENSE_BY_ID[t].label.toLowerCase()}, ${PERSONS[i]}` }); });
  }
  for (const v of VOCAB) for (const a of vocabAnswers(v.fr)) {
    if (/[ ']/.test(a)) continue;
    const e = { fr: v.fr, es: v.es };
    put(a, e); put(pluralWord(a), e);
  }
  // El glosario solo rellena lo que falta: nunca tapa una entrada del vocabulario.
  const fill = (k, v) => { k = clean(k); if (!dict.has(k)) dict.set(k, [v]); };
  for (const x of G_MAS.split("|")) { const [fr, es] = x.split(/:(.*)/); fill(fr, { fr, es }); fill(pluralWord(fr), { fr, es }); }
  for (const x of G_ER.split("|")) { const [fr, es] = x.split(/:(.*)/), st = fr.slice(0, -2), soft = st.replace(/c$/, "ç").replace(/g$/, "ge"), open = st.replace(/[éè](?=[^éèaeiou]+$)/, "è").replace(/e(?=[^aeiou]$)/, "è");
    if (!fr.endsWith("er")) { fill(fr, { fr, es }); continue; }
    for (const e of ["er", "e", "es", "ez", "ent", "é", "ée", "és", "ées", "èrent", "era", "eront", "erait", "erez", "erais", "erons"]) { fill(st + e, { fr, es }); fill(open + e, { fr, es }); }
    for (const e of ["ait", "aient", "a", "ant", "ons", "ais"]) fill(soft + e, { fr, es }); }
}
const ELIDED = /^(?:d|l|c|j|m|n|s|t|qu|jusqu|lorsqu|puisqu|quoiqu)['’](?=.)/;
/** Formas de las que puede salir una palabra: masculino singular, sin elisión. */
const roots = (w) => [w.replace(/aux$/, "al"), w.replace(/[sx]$/, ""), ...[w, w.replace(/s$/, "")].flatMap((x) => [x.replace(/e$/, ""), x.replace(/(.)\1e$/, "$1"), x.replace(/euse$/, "eux"), x.replace(/euse$/, "eur"), x.replace(/trice$/, "teur"), x.replace(/ive$/, "if"), x.replace(/ère$/, "er"), x.replace(/ète$/, "et")])];
export function lookup(word) {
  if (!dict) build();
  const w = clean(word), bare = w.replace(ELIDED, "");
  for (const x of new Set([w, bare, ...roots(bare)])) if (x.length > 1 || x === w) { const hit = dict.get(x); if (hit) return hit; }
  return [];
}
