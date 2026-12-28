/** Conjugador del francés. Parte de lo que guarda cada verbo: presente (pr), participio (pp), auxiliar (aux)
 *  y, si es irregular, raíz de futuro (fut). Todo lo demás se calcula. Lo verifica scripts/validar-verbos.mjs. */
export const isPron = (v) => /^s(e |')/.test(v.inf);
export const bare = (inf) => inf.replace(/^s(e |')/, "");
const VOWEL = /^[aeiouhyéèêàâîïôûùœæ]/i;
/** Verbos con h aspirada: no hay elisión ni enlace (je hais). */
const H_ASPIRE = /^h(a[iïî]|âcher|arcel|asard|eurt|iss|ors|urle|âte)/i;
const vowel = (s) => VOWEL.test(s) && !H_ASPIRE.test(s);
const REFL = ["me", "te", "se", "nous", "vous", "se"];
export const PRONOUNS = ["je", "tu", "il", "nous", "vous", "ils"];
export const PERSONS = ["je", "tu", "il, elle, on", "nous", "vous", "ils, elles"];
export const elide = (w, next) => (w.endsWith("e") && w.length <= 3 && vowel(next) ? w.slice(0, -1) + "'" + next : `${w} ${next}`);
const refl = (v, i, form) => (form && isPron(v) ? elide(REFL[i], form) : form);
/** "je" + forma, con elisión: j'aime. "que" para el subjuntivo: qu'il soit. */
export const withSubject = (i, form, que = false) => { if (!form) return ""; const s = elide(PRONOUNS[i], form); return que ? (i === 2 || i === 5 ? "qu'" + s : "que " + s) : s; };

const strip = (f, i) => f.replace(i === 3 ? /^nous / : i === 4 ? /^vous / : /^(me|te|se) |^[mts]'/, "");
/** Presente sin pronombre reflexivo. */
const pr = (v) => v.pr.map((f, i) => (isPron(v) ? strip(f, i) : f).replace(tail(v), ""));
/** Solo el verbo: "se rendre compte" → rendre. Lo que le sigue es la cola, que se vuelve a poner al final. */
const inf = (v) => bare(v.inf).split(" ")[0];
const tail = (v) => bare(v.inf).slice(inf(v).length);
const ppb = (v) => v.pp.replace(tail(v), "");

const AVOIR = { pr: ["ai", "as", "a", "avons", "avez", "ont"], stem: "av", fut: "aur", subj: ["aie", "aies", "ait", "ayons", "ayez", "aient"] };
const ETRE = { pr: ["suis", "es", "est", "sommes", "êtes", "sont"], stem: "ét", fut: "ser", subj: ["sois", "sois", "soit", "soyons", "soyez", "soient"] };
const IMP = ["ais", "ais", "ait", "ions", "iez", "aient"], FUT = ["ai", "as", "a", "ons", "ez", "ont"];

function impStem(v) {
  if (v.inf === "être") return "ét";
  if (v.imp) return v.imp;
  return pr(v)[3].replace(/ons$/, "");
}
const soften = (stem, i) => (i === 3 || i === 4 ? stem.replace(/ç$/, "c").replace(/ge$/, "g") : stem);
const imparfait = (v) => (v.only3 && !v.imp && !pr(v)[3] ? null : IMP.map((e, i) => soften(impStem(v), i) + e));

/** Raíces de futuro irregulares; se aplican también a los derivados (devenir, obtenir…). */
const FUT_END = [[/^être$/, "ser"], [/^avoir$/, "aur"], [/^aller$/, "ir"], [/^faire$/, "fer"], [/(re|sur)faire$/, (s) => s.replace(/faire$/, "fer")], [/^savoir$/, "saur"], [/^falloir$/, "faudr"], [/^valoir$/, "vaudr"], [/^vouloir$/, "voudr"], [/^pouvoir$/, "pourr"], [/^pleuvoir$/, "pleuvr"], [/^prévoir$/, "prévoir"], [/voir$/, "·"], [/tenir$/, "tiendr"], [/venir$/, "viendr"], [/courir$/, "courr"], [/mourir$/, "mourr"], [/quérir$/, "querr"], [/cueillir$/, "cueiller"], [/envoyer$/, "enverr"]];
export function futurStem(v) {
  const n = inf(v);
  if (v.fut) return v.fut;
  for (const [re, to] of FUT_END) if (re.test(n)) {
    if (typeof to === "function") return to(n);
    if (to === "·") return /^(re|entre)?voir$/.test(n) ? n.replace(/voir$/, "verr") : /cevoir$|devoir$|mouvoir$/.test(n) ? n.replace(/voir$/, "vr") : n;
    return n.replace(re, to);
  }
  if (/asseoir$/.test(n)) return "assiér";
  if (/er$/.test(n)) {
    const je = pr(v)[2]; // achète → achèter-, appelle → appeller-, nettoie → nettoier-; espère → espérer-
    if (/(oyer|uyer)$/.test(n) || /ayer$/.test(n)) return n.replace(/yer$/, "ier");
    if (/é[^aeiou]+er$/.test(n)) return n;
    return je.replace(/e$/, "er");
  }
  return n.replace(/e$/, "");
}
const futur = (v) => FUT.map((e) => futurStem(v) + e);
const conditionnel = (v) => IMP.map((e) => futurStem(v) + e);

const SUBJ = {
  "être": ETRE.subj, avoir: AVOIR.subj, aller: ["aille", "ailles", "aille", "allions", "alliez", "aillent"], faire: ["fasse", "fasses", "fasse", "fassions", "fassiez", "fassent"],
  pouvoir: ["puisse", "puisses", "puisse", "puissions", "puissiez", "puissent"], savoir: ["sache", "saches", "sache", "sachions", "sachiez", "sachent"], vouloir: ["veuille", "veuilles", "veuille", "voulions", "vouliez", "veuillent"],
  valoir: ["vaille", "vailles", "vaille", "valions", "valiez", "vaillent"], falloir: [null, null, "faille", null, null, null], pleuvoir: [null, null, "pleuve", null, null, null],
};
function subjonctif(v) {
  const n = inf(v);
  if (SUBJ[n]) return SUBJ[n];
  if (/^(re|satis)?faire$/.test(n)) return SUBJ.faire.map((f) => n.replace(/faire$/, "") + f);
  const p = pr(v), stem = v.only3 ? p[2].replace(/e$/, "") : p[5].replace(/ent$/, ""), im = imparfait(v);
  return [stem + "e", stem + "es", stem + "e", im[3], im[4], p[5]];
}

/* Passé simple: tres familias. Las raíces en -i y -u salen del participio salvo las de la tabla. */
const PS = {
  "être": "fu", avoir: "eu", faire: "fi", voir: "vi", prévoir: "prévi", naître: "naqui", mourir: "mouru", vivre: "vécu", courir: "couru", écrire: "écrivi", décrire: "décrivi", ouvrir: "ouvri", couvrir: "couvri", découvrir: "découvri", offrir: "offri", souffrir: "souffri", vaincre: "vainqui", convaincre: "convainqui", battre: "batti", rompre: "rompi", interrompre: "interrompi", résoudre: "résolu", coudre: "cousi", tenir: "·tin", venir: "·vin", falloir: "fallu", pleuvoir: "plu", valoir: "valu", asseoir: "assi", vêtir: "vêti", dire: "di", rire: "ri", sourire: "souri", suffire: "suffi", acquérir: "acqui", conquérir: "conqui", mettre: "mi",
};
function psStem(v) {
  const n = inf(v);
  if (/er$/.test(n)) return null;
  if (PS[n]) return PS[n];
  if (/uire$/.test(n)) return n.replace(/re$/, "si"); // conduire → conduisi-
  if (/indre$/.test(n)) return n.replace(/ndre$/, "gni"); // peindre → peigni-
  if (/prendre$/.test(n)) return n.replace(/endre$/, "i");
  if (/(tenir|venir)$/.test(n)) return "·" + n.replace(/enir$/, "in");
  if (/(vêtir)$/.test(n)) return n.replace(/r$/, "");
  if (/(a|e|o)ndre$|rdre$|rompre$|battre$/.test(n)) return n.replace(/re$/, "i"); // vendre → vendi-
  return ppb(v).replace(/s$|t$/, "").replace(/û$/, "u");
}
export function passeSimple(v) {
  if (inf(v) === "absoudre") return Array(6).fill(null); // no existe
  const n = inf(v), s = psStem(v);
  if (s === null) { const st = impStem(v), b = st.replace(/ç$/, "c").replace(/ge$/, "g"); return [st + "ai", st + "as", st + "a", st + "âmes", st + "âtes", b + "èrent"]; }
  if (s[0] === "·") { const b = s.slice(1); return [b + "s", b + "s", b + "t", b.replace(/in$/, "în") + "mes", b.replace(/in$/, "în") + "tes", b + "rent"]; }
  const last = { i: "î", u: "û", "ï": "ï" }[s.at(-1)];
  return [s + "s", s + "s", s + "t", s.slice(0, -1) + last + "mes", s.slice(0, -1) + last + "tes", s + "rent"];
}
/** Subjonctif imparfait: solo para reconocerlo en textos literarios. */
export function subjImparfait(v) {
  if (inf(v) === "absoudre") return Array(6).fill(null);
  const s = passeSimple(v)[1].replace(/s$/, ""), third = { a: "â", i: "î", u: "û", "ï": "ï", n: "în" }[s.at(-1)];
  return [s + "sse", s + "sses", (s.endsWith("n") ? s.slice(0, -2) : s.slice(0, -1)) + third + "t", s + "ssions", s + "ssiez", s + "ssent"];
}

const IMPV = { "être": ["sois", "soyons", "soyez"], avoir: ["aie", "ayons", "ayez"], savoir: ["sache", "sachons", "sachez"], vouloir: ["veuille", "veuillons", "veuillez"], aller: ["va", "allons", "allez"] };
/** Verbos que no se usan para dar órdenes. */
export const NO_IMPERATIVE = new Set(["pouvoir", "devoir", "falloir", "pleuvoir", "valoir", "plaire", "naître", "sembler", "manquer", "suffire", "concerner", "appartenir", "disparaître", "mourir", "susciter", "tenter de", "neiger"]);
/** tu, nous, vous. Con pronombre: lève-toi, levons-nous, levez-vous. */
export function imperatif(v) {
  if (NO_IMPERATIVE.has(v.inf) || v.only3) return null;
  const p = pr(v), f = IMPV[inf(v)] || [p[1].replace(/([ea])s$/, (m, x) => (x === "e" ? "e" : m)), p[3], p[4]];
  return (isPron(v) ? [f[0] + "-toi", f[1] + "-nous", f[2] + "-vous"] : f).map((x) => x + tail(v));
}
export function imperatifNegatif(v) {
  if (NO_IMPERATIVE.has(v.inf) || v.only3) return null;
  const f = isPron(v) ? imperatif(v).map((x, i) => elide(["te", "nous", "vous"][i], x.replace(/-(toi|nous|vous)(?= |$)/, ""))) : imperatif(v);
  return f.map((x) => `${elide("ne", x.replace(tail(v), ""))} pas${tail(v)}`);
}
export const participePresent = (v) => { const n = inf(v), s = n === "être" ? "étant" : n === "avoir" ? "ayant" : n === "savoir" ? "sachant" : v.only3 ? "" : pr(v)[3].replace(/ons$/, "ant"); return s ? (isPron(v) ? elide("se", s) : s) + tail(v) : ""; };

/* ---------- compuestos ---------- */
const auxOf = (v) => (v.aux === "être" ? ETRE : AVOIR);
/** Con être el participio concuerda: allé(e), allé(e)s. En los pronominales de complemento indirecto, no. */
const NO_AGREE = new Set(["se rappeler", "se plaire", "se parler", "se succéder", "s'imaginer"]);
const pp = (v, i) => (v.aux !== "être" || NO_AGREE.has(v.inf) || tail(v) ? v.pp : v.pp + (i < 3 ? "(e)" : /s$/.test(v.pp) ? "(es)" : i === 4 ? "(e)(s)" : "(e)s"));
const compound = (v, forms) => forms.map((a, i) => (v.only3 && i !== 2 ? null : `${refl(v, i, a)} ${pp(v, i)}`));
const auxImp = (v) => IMP.map((e) => auxOf(v).stem + e), auxFut = (v) => FUT.map((e) => auxOf(v).fut + e), auxCond = (v) => IMP.map((e) => auxOf(v).fut + e);

const simple = (fn) => (v) => { const f = fn(v); return f ? f.map((x, i) => (v.only3 && i !== 2 ? null : x && refl(v, i, x + tail(v)))) : [null, null, null, null, null, null]; };
/** Todos los tiempos: id → seis formas (null si no existe). */
export const FORMS = {
  present: (v) => v.pr.map((f) => f || null),
  compose: (v) => compound(v, auxOf(v).pr),
  imparfait: simple(imparfait),
  plusqueparfait: (v) => compound(v, auxImp(v)),
  futur: simple(futur),
  futuranterieur: (v) => compound(v, auxFut(v)),
  conditionnel: simple(conditionnel),
  condpasse: (v) => compound(v, auxCond(v)),
  subjonctif: simple(subjonctif),
  subjpasse: (v) => compound(v, auxOf(v).subj),
  passesimple: simple(passeSimple),
  subjimparfait: simple(subjImparfait),
};
/** Formas que pueden aparecer escritas en una frase: "est allé(e)" → allé, allée, allés, allées. */
export function spellings(form) {
  if (!form) return [];
  const base = form.replace(/\(e\)|\(s\)/g, "").replace(/(\(e\))s$/, "$1");
  if (!form.includes("(e)")) return [form];
  const root = form.slice(0, form.indexOf("(e)"));
  return [...new Set([base, root, root + "e", root + "s", root + "es"])];
}
/** Lo que se lee o se muestra en limpio: masculino. */
export const plain = (form) => (form || "").replace(/\(e\)\(s\)|\(e\)/g, "");
