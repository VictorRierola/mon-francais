/** Género y plural de los nombres del vocabulario. Solo cuando la entrada es un nombre suelto. */
// Con l' o les el artículo no dice el género: lista cerrada, revisada a mano.
const F = new Set(`oreille épaule écharpe huile eau alimentation étiquette électricité ampoule agence avenue église école usine aire autoroute heure essence île étoile falaise abeille équipe escalade ordonnance urgence anesthésie épidémie opération anxiété addiction insomnie obésité espérance hanche université matière inscription orientation alternance échange intelligence application appli imprimante automatisation offre auberge excursion assurance Espagne Italie Allemagne addition entrée allergie entrecôte invitation alarme ambulance erreur occasion importance origine expérience âme impression évolution espèce idée envie histoire affaire année élection armée arme abstention opinion Union arrestation amende enquête œuvre exposition actrice autrice émission interview invention énergie économie inflation industrie action exportation éolienne empreinte inondation immigration intégration identité égalité exclusion ONG aide éthique utopie idéologie intrigue empathie échéance étagère armoire assiette adolescence éducation amitié indifférence angoisse estime invitée allumette humidité immobilière ardoise architecture université`.split(/\s+/));
const M_L = new Set(`oncle os estomac orteil escalier ascenseur appartement étage objet appareil intérieur hôpital aéroport endroit immeuble urbanisme espace avion embouteillage excès avocat ingénieur infirmier agriculteur architecte arbre orage éclair écosystème incendie oiseau écureuil aigle ours arbitre entraînement entraîneur effet examen emploi enseignement échec apprentissage amphithéâtre illettrisme ordinateur écran internaute abonné influenceur algorithme objet échantillon hôtel embarquement itinéraire office hébergement employeur ouvrier horaire arrêt entretien ordre open évier oreiller an instant hémisphère océan engagement apéritif anniversaire extincteur agent accident enjeu impact avantage argument homme enfant adulte ado ami ennemi être âge exemple effort avenir air esprit honneur appel enfer aspect objectif atout obstacle ensemble aléa écueil essor avènement apanage engouement éventail aboutissement empire État assassin art artiste acteur instrument écrivain auteur article abonnement éditorial univers investissement entrepreneur actionnaire environnement emballage écologiste humanisme altruisme existentialisme absurde inconscient étudiant élève enseignant exode éclairage enthousiasme espoir ennui`.split(/\s+/));
export function genderOf(v) {
  const w = v.fr;
  if (/ \/ |^le\/la|\bl'\p{L}+\(e\)/u.test(w)) return null;
  const tag = w.match(/\((m|f)( pl)?\)/); if (tag) return tag[1];
  if (/^(le|un) /.test(w)) return "m";
  if (/^(la|une) /.test(w)) return "f";
  const m = w.match(/^l'(\p{L}+)/u); if (m) return F.has(m[1]) ? "f" : M_L.has(m[1]) ? "m" : null;
  return null;
}
const AIL = { travail: "travaux", bail: "baux", vitrail: "vitraux" }, OU = new Set(["genou", "caillou", "bijou", "chou", "hibou", "joujou", "pou"]), AL_S = new Set(["bal", "carnaval", "festival", "récital", "régal"]), AU_S = new Set(["pneu", "bleu"]);
export function pluralWord(w) {
  if (AIL[w]) return AIL[w];
  if (w === "œil") return "yeux"; if (w === "ciel") return "cieux"; if (w === "monsieur") return "messieurs"; if (w === "madame") return "mesdames"; if (w === "mademoiselle") return "mesdemoiselles";
  if (/[sxz]$/.test(w)) return w;
  if (/(au|eu)$/.test(w) && !AU_S.has(w)) return w + "x";
  if (OU.has(w)) return w + "x";
  if (/al$/.test(w) && !AL_S.has(w)) return w.slice(0, -2) + "aux";
  return w + "s";
}
const NO_PLURAL = new Set(["sang", "miel", "sucre", "soleil", "lait", "sel", "nord", "chômage", "racisme", "nucléaire", "numérique", "bien-être", "PACS", "TGV", "SMIC", "TVA", "Portugal", "Royaume-Uni", "France", "Espagne", "Italie", "Allemagne", "Noël"]);
/** "le cheval" → "les chevaux". Solo nombres de una palabra con artículo. */
export function pluralOf(v) {
  const m = v.fr.match(/^(le |la |l'|un |une )([\p{L}-]+)( \((?:m|f)\))?$/u);
  if (!m || NO_PLURAL.has(m[2]) || /[A-ZÉ]/.test(m[2][0]) || m[2].includes("-") || /isme$/.test(m[2]) || v.cat === "Colores") return null;
  return `${/^un/.test(m[1]) ? "des" : "les"} ${pluralWord(m[2])}`;
}
