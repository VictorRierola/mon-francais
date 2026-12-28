/** Verbos añadidos a los de la app de origen, solo con lo imprescindible: el conjugador calcula el resto.
 *  infinitivo | español | nivel | auxiliar | participio | presente (6 formas; ~ = regular en -er; ^ = regular en -ir) | frase = traducción */
const LIST = `
s'appeler | llamarse | A1 | être | appelé | m'appelle, t'appelles, s'appelle, nous appelons, vous appelez, s'appellent | Je m'appelle Julien. = Me llamo Julien.
se lever | levantarse | A1 | être | levé | me lève, te lèves, se lève, nous levons, vous levez, se lèvent | Je me lève à sept heures. = Me levanto a las siete.
se laver | lavarse | A1 | être | lavé | ~ | Je me lave les mains avant de manger. = Me lavo las manos antes de comer.
se coucher | acostarse | A1 | être | couché | ~ | Je me couche vers minuit. = Me acuesto hacia medianoche.
se réveiller | despertarse | A1 | être | réveillé | ~ | Je me réveille tôt le lundi. = Me despierto temprano los lunes.
s'habiller | vestirse | A1 | être | habillé | ~ | Elle s'habille toujours en noir. = Siempre se viste de negro.
étudier | estudiar | A1 | avoir | étudié | ~ | J'étudie le français le soir. = Estudio francés por la noche.
falloir | hacer falta, haber que | A1 | avoir | fallu | , , faut, , , | Il faut prendre le métro. = Hay que coger el metro.
pleuvoir | llover | A1 | avoir | plu | , , pleut, , , | Il pleut depuis ce matin. = Llueve desde esta mañana.
coûter | costar | A1 | avoir | coûté | ~ | Ce livre coûte dix euros. = Este libro cuesta diez euros.
cuisiner | cocinar | A1 | avoir | cuisiné | ~ | Mon père cuisine très bien. = Mi padre cocina muy bien.
fumer | fumar | A1 | avoir | fumé | ~ | Il ne fume plus. = Ya no fuma.
détester | odiar, detestar | A1 | avoir | détesté | ~ | Je déteste le bruit. = Odio el ruido.
préférer | preferir | A1 | avoir | préféré | préfère, préfères, préfère, préférons, préférez, préfèrent | Je préfère le thé. = Prefiero el té.
inviter | invitar | A2 | avoir | invité | ~ | Ils nous invitent samedi. = Nos invitan el sábado.
louer | alquilar | A2 | avoir | loué | ~ | Nous louons un petit studio. = Alquilamos un estudio pequeño.
offrir | regalar, ofrecer | A2 | avoir | offert | offre, offres, offre, offrons, offrez, offrent | Elle m'offre des fleurs. = Me regala flores.
réserver | reservar | A2 | avoir | réservé | ~ | Je voudrais réserver une table. = Quisiera reservar una mesa.
neiger | nevar | A2 | avoir | neigé | , , neige, , , | Il neige en montagne. = Nieva en la montaña.
suivre un cours | hacer un curso | A2 | avoir | suivi un cours | suis un cours, suis un cours, suit un cours, suivons un cours, suivez un cours, suivent un cours | Je suis un cours de cuisine. = Hago un curso de cocina.
s'ennuyer | aburrirse | A2 | être | ennuyé | m'ennuie, t'ennuies, s'ennuie, nous ennuyons, vous ennuyez, s'ennuient | On s'ennuie le dimanche. = Nos aburrimos los domingos.
se sentir | sentirse | A2 | être | senti | me sens, te sens, se sent, nous sentons, vous sentez, se sentent | Je me sens mieux aujourd'hui. = Hoy me siento mejor.
se trouver | encontrarse, estar | A2 | être | trouvé | ~ | La gare se trouve au nord. = La estación está al norte.
s'arrêter | pararse | A2 | être | arrêté | ~ | Le bus s'arrête ici. = El autobús para aquí.
se brosser | cepillarse | A2 | être | brossé | ~ | Il se brosse les dents. = Se cepilla los dientes.
vérifier | comprobar | A2 | avoir | vérifié | ~ | Vérifie ton billet. = Comprueba tu billete.
interdire | prohibir | B1 | avoir | interdit | interdis, interdis, interdit, interdisons, interdisez, interdisent | La loi interdit de fumer ici. = La ley prohíbe fumar aquí.
peindre | pintar | B1 | avoir | peint | peins, peins, peint, peignons, peignez, peignent | Elle peint des paysages. = Pinta paisajes.
se plaindre | quejarse | B1 | être | plaint | me plains, te plains, se plaint, nous plaignons, vous plaignez, se plaignent | Les voisins se plaignent du bruit. = Los vecinos se quejan del ruido.
suffire | bastar | B1 | avoir | suffi | suffis, suffis, suffit, suffisons, suffisez, suffisent | Un café me suffit. = Un café me basta.
valoir | valer | B1 | avoir | valu | vaux, vaux, vaut, valons, valez, valent | Il vaut mieux attendre. = Más vale esperar.
produire | producir | B1 | avoir | produit | produis, produis, produit, produisons, produisez, produisent | La région produit du vin. = La región produce vino.
réduire | reducir | B1 | avoir | réduit | réduis, réduis, réduit, réduisons, réduisez, réduisent | Il faut réduire les déchets. = Hay que reducir los residuos.
remplacer | sustituir | B1 | avoir | remplacé | remplace, remplaces, remplace, remplaçons, remplacez, remplacent | Le train remplace le bus. = El tren sustituye al autobús.
ranger | ordenar, guardar | B1 | avoir | rangé | range, ranges, range, rangeons, rangez, rangent | Range ta chambre. = Ordena tu cuarto.
gérer | gestionar | B1 | avoir | géré | gère, gères, gère, gérons, gérez, gèrent | Elle gère une petite équipe. = Dirige un equipo pequeño.
s'habituer | acostumbrarse | B1 | être | habitué | ~ | On s'habitue à tout. = Uno se acostumbra a todo.
se débrouiller | apañarse | B1 | être | débrouillé | ~ | Je me débrouille en français. = Me defiendo en francés.
s'installer | instalarse | B1 | être | installé | ~ | Ils s'installent à Lyon. = Se instalan en Lyon.
se moquer | burlarse | B1 | être | moqué | ~ | Ne te moque pas de moi. = No te burles de mí.
bâtir | edificar | B1 | avoir | bâti | ^ | On bâtit une école ici. = Aquí edifican una escuela.
remplir | llenar, rellenar | B1 | avoir | rempli | ^ | Remplissez ce formulaire. = Rellene este formulario.
fuir | huir | B2 | avoir | fui | fuis, fuis, fuit, fuyons, fuyez, fuient | Il fuit les conflits. = Huye de los conflictos.
vaincre | vencer | B2 | avoir | vaincu | vaincs, vaincs, vainc, vainquons, vainquez, vainquent | Elle a vaincu sa peur. = Ha vencido su miedo.
rompre | romper | B2 | avoir | rompu | romps, romps, rompt, rompons, rompez, rompent | Ils ont rompu en mai. = Rompieron en mayo.
interrompre | interrumpir | B2 | avoir | interrompu | interromps, interromps, interrompt, interrompons, interrompez, interrompent | Ne l'interromps pas. = No le interrumpas.
introduire | introducir | B2 | avoir | introduit | introduis, introduis, introduit, introduisons, introduisez, introduisent | La loi introduit un nouveau droit. = La ley introduce un nuevo derecho.
accueillir | acoger, recibir | B2 | avoir | accueilli | accueille, accueilles, accueille, accueillons, accueillez, accueillent | La ville accueille le festival. = La ciudad acoge el festival.
acquérir | adquirir | B2 | avoir | acquis | acquiers, acquiers, acquiert, acquérons, acquérez, acquièrent | Il acquiert de l'expérience. = Adquiere experiencia.
haïr | odiar | B2 | avoir | haï | hais, hais, hait, haïssons, haïssez, haïssent | Elle hait l'injustice. = Odia la injusticia.
nuire | perjudicar | B2 | avoir | nui | nuis, nuis, nuit, nuisons, nuisez, nuisent | Le tabac nuit à la santé. = El tabaco perjudica la salud.
convenir | convenir, ir bien | B2 | avoir | convenu | conviens, conviens, convient, convenons, convenez, conviennent | Cette date me convient. = Esa fecha me va bien.
intervenir | intervenir | B2 | être | intervenu | interviens, interviens, intervient, intervenons, intervenez, interviennent | La police est intervenue. = La policía intervino.
maintenir | mantener | B2 | avoir | maintenu | maintiens, maintiens, maintient, maintenons, maintenez, maintiennent | Il maintient sa position. = Mantiene su postura.
se plaire | estar a gusto | B2 | être | plu | me plais, te plais, se plaît, nous plaisons, vous plaisez, se plaisent | Je me plais dans ce quartier. = Estoy a gusto en este barrio.
s'apercevoir | darse cuenta | B2 | être | aperçu | m'aperçois, t'aperçois, s'aperçoit, nous apercevons, vous apercevez, s'aperçoivent | Il s'aperçoit de son erreur. = Se da cuenta de su error.
se rendre compte | darse cuenta | B2 | être | rendu compte | me rends compte, te rends compte, se rend compte, nous rendons compte, vous rendez compte, se rendent compte | Je me rends compte du problème. = Me doy cuenta del problema.
privilégier | dar prioridad | B2 | avoir | privilégié | ~ | Je privilégie la qualité. = Doy prioridad a la calidad.
remettre en question | cuestionar | B2 | avoir | remis en question | remets en question, remets en question, remet en question, remettons en question, remettez en question, remettent en question | Elle remet en question ce choix. = Cuestiona esa decisión.
contraindre | obligar | C1 | avoir | contraint | contrains, contrains, contraint, contraignons, contraignez, contraignent | Rien ne vous contraint à signer. = Nada le obliga a firmar.
déduire | deducir | C1 | avoir | déduit | déduis, déduis, déduit, déduisons, déduisez, déduisent | On en déduit une règle. = De ahí se deduce una regla.
exclure | excluir | C1 | avoir | exclu | exclus, exclus, exclut, excluons, excluez, excluent | Cela n'exclut pas le doute. = Eso no excluye la duda.
conclure | concluir | C1 | avoir | conclu | conclus, conclus, conclut, concluons, concluez, concluent | L'auteur conclut par une question. = El autor concluye con una pregunta.
résulter | resultar | C1 | avoir | résulté | ~ | Il en résulte un malentendu. = De ello resulta un malentendido.
nuancer | matizar | C1 | avoir | nuancé | nuance, nuances, nuance, nuançons, nuancez, nuancent | Il faut nuancer ce propos. = Hay que matizar esa afirmación.
entraver | obstaculizar | C1 | avoir | entravé | ~ | La dette entrave la croissance. = La deuda frena el crecimiento.
corroborer | corroborar | C2 | avoir | corroboré | ~ | Les faits corroborent son récit. = Los hechos corroboran su relato.
occulter | ocultar, silenciar | C2 | avoir | occulté | ~ | Le rapport occulte l'essentiel. = El informe silencia lo esencial.
éluder | eludir | C2 | avoir | éludé | ~ | Le ministre élude la question. = El ministro elude la pregunta.
sous-tendre | subyacer en, sustentar | C2 | avoir | sous-tendu | sous-tends, sous-tends, sous-tend, sous-tendons, sous-tendez, sous-tendent | Une idée simple sous-tend l'ouvrage. = Una idea sencilla sustenta la obra.
s'ériger | erigirse | C2 | être | érigé | m'érige, t'ériges, s'érige, nous érigeons, vous érigez, s'érigent | Il s'érige en juge. = Se erige en juez.
pallier | paliar | C2 | avoir | pallié | ~ | Il faut pallier ce manque. = Hay que paliar esta carencia.
enfreindre | infringir | C2 | avoir | enfreint | enfreins, enfreins, enfreint, enfreignons, enfreignez, enfreignent | Il a enfreint la règle. = Ha infringido la norma.
absoudre | absolver | C2 | avoir | absous | absous, absous, absout, absolvons, absolvez, absolvent | Le temps n'absout personne. = El tiempo no absuelve a nadie.
`;
const EN = [["er", ["e", "es", "e", "ons", "ez", "ent"]], ["ir", ["is", "is", "it", "issons", "issez", "issent"]]];
function regular(inf, kind) {
  const [end, forms] = EN[kind === "~" ? 0 : 1], b = inf.replace(/^s(e |')/, ""), s = b.slice(0, -end.length), pron = b !== inf, v = /^[aeiouhéè]/.test(b);
  return forms.map((e, i) => (pron ? (["me", "te", "se", "nous", "vous", "se"][i] + " ").replace(/e $/, v ? "'" : "e ") : "") + s + e);
}
export const VERBOS_EXTRA = LIST.trim().split("\n").map((line) => {
  const [inf, es, level, aux, pp, pres, frase] = line.split("|").map((x) => x.trim());
  const pr = pres === "~" || pres === "^" ? regular(inf, pres) : pres.split(",").map((x) => x.trim());
  if (pr.length !== 6) throw new Error("presente incompleto: " + inf);
  const [fr, tr] = frase.split(" = ");
  return { inf, es, level, aux, pp, pr, ...(pr[0] ? {} : { only3: true, imp: { falloir: "fall", pleuvoir: "pleuv", neiger: "neige" }[inf] }), ex: {}, frase: [fr, tr], extra: true };
});
