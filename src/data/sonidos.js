/** Laboratorio de pronunciación. @@ id | grupo | título | subtítulo | IPA · h cómo se hace · e si hablas español · s grafías · w palabras · p parejas · t frases */
const T = `
@@ alfabeto | letras | El alfabeto | Deletrear un nombre o un correo
h Las letras se nombran casi todas como en español, salvo un puñado. Son las que más confunden al deletrear por teléfono: **g** [ye] y **j** [yi] se cruzan, **e** suena casi como la «eu» de **deux**, y la **i** francesa es [i], no [ái].
h Para el correo: **@** es *arobase*, **.** es *point*, **-** es *tiret*, **_** es *tiret du bas*.
e La trampa clásica: **g** se dice como la «j» suave de un argentino y **j** igual, pero con i. Piensa en G = gé, J = ji.
w A, B, C, D = a, bé, cé, dé; E, F, G, H = e, effe, gé, ache; I, J, K, L = i, ji, ka, elle; M, N, O, P = emme, enne, o, pé; Q, R, S, T = cu, erre, esse, té; U, V, W = u, vé, double vé; X, Y, Z = ixe, i grec, zède
t Ça s'écrit comment ? = ¿Cómo se escribe?; Mon nom s'écrit L, É, A. = Mi nombre se escribe L, É, A.; Avec deux L, comme elle. = Con dos eles, como «elle».
@@ acentos | letras | Los acentos y la cedilla | Lo que cambia el sonido y lo que solo se escribe
h **É** es una e cerrada: labios estirados. **È** y **ê** son una e abierta: la boca baja un poco. Sobre **a**, **u**, **i**, **o** el acento casi no cambia el sonido: distingue palabras (*ou*, o; *où*, donde).
h La **ç** hace que la c suene s delante de a, o, u. La diéresis separa dos vocales: *Noël* son dos sílabas.
e En español la tilde marca la fuerza. En francés, no: la fuerza va siempre al final del grupo. No subas la voz en la letra con acento.
s é = été, café; è, ê = mère, fête; ç = garçon, ça; ë, ï = Noël, maïs
w été = verano; mère = madre; fête = fiesta; garçon = chico; Noël = Navidad; maïs = maíz; où = dónde; à = a, en
p pêcher = pescar / pécher = pecar
t Ma mère a préparé une fête. = Mi madre ha preparado una fiesta.; Où est le garçon ? = ¿Dónde está el chico?
@@ i | vocales | La i de vie | Una i tensa, con los labios muy estirados | [i]
h Como la i española, pero con más tensión: sonríe. Se escribe **i**, **î** o **y**.
w vie = vida; ici = aquí; midi = mediodía; stylo = bolígrafo; île = isla; livre = libro
t Il habite ici. = Vive aquí.; Le livre est fini. = El libro está terminado.
@@ e-cerrada | vocales | É y è | Una boca casi cerrada y otra más abierta | [e] [ɛ]
h **É** cerrada: la lengua alta y los labios estirados, como la e de «peso». **È** abierta: baja la mandíbula, como la e de «perro».
h En francés esa diferencia separa palabras y tiempos: *j'ai* y *j'avais*, *parlé* y *parlait*. Muchos franceses del sur la hacen poco, así que no te bloquees.
e En español la e se abre o se cierra sola, sin cambiar el significado. Aquí tienes que decidirlo tú.
s é = été, parler, nez, les; è = mère, fête, lait, elle, avec
w été = verano; nez = nariz; parler = hablar; lait = leche; père = padre; tête = cabeza; neige = nieve
p été = verano / était = era; thé = té / taie = funda; fée = hada / fait = hecho; dé = dado / dès = desde
t J'ai bu du thé au lait. = He bebido té con leche.; Mon père a fermé la fenêtre. = Mi padre ha cerrado la ventana.
@@ u | vocales | La u de tu | El sonido que no existe en español | [y]
h Di una **i** larga. Sin mover la lengua, redondea los labios como para silbar. Eso es la **u** francesa.
h Si te sale «u» española, la lengua se ha ido hacia atrás: vuelve a la i y empieza otra vez.
e Es el error que más confusiones crea: *dessus* es encima y *dessous*, debajo.
s u, û = tu, sûr, rue; eu (del verbo avoir) = j'ai eu
w tu = tú; rue = calle; lune = luna; salut = hola; sucre = azúcar; musique = música; dessus = encima
p tu = tú / tout = todo; vu = visto / vous = vosotros, usted; rue = calle / roue = rueda; dessus = encima / dessous = debajo; pull = jersey / poule = gallina
t Tu as vu la lune ? = ¿Has visto la luna?; La rue du musée est fermée. = La calle del museo está cerrada.
@@ ou | vocales | Ou, la u española | Labios redondos y lengua atrás | [u]
h Es nuestra **u** de «luna», siempre escrita **ou**. Con un poco más de tensión en los labios.
w vous = usted, vosotros; jour = día; rouge = rojo; tout = todo; où = dónde; amour = amor; soupe = sopa
p boule = bola / bulle = burbuja; loup = lobo / lu = leído; sourd = sordo / sûr = seguro
t Bonjour, vous allez où ? = Buenos días, ¿adónde va?; J'ai couru tous les jours. = He corrido todos los días.
@@ eu | vocales | Eu y œu | Dos vocales redondas: deux y neuf | [ø] [œ]
h Cerrada, como en **deux**: pon la boca de é y redondea los labios. Abierta, como en **neuf**: pon la boca de è y redondea.
h La regla práctica: cerrada si la sílaba acaba en vocal (*peu*, *bleu*), abierta si acaba en consonante que suena (*peur*, *sœur*). Excepción: delante de [z], cerrada: *heureuse*.
e La tentación es decir «e» u «o». No es ni una ni otra: es una e con labios de o.
s [ø] = deux, bleu, œufs; [œ] = neuf, sœur, œuf, cœur
w deux = dos; bleu = azul; peu = poco; neuf = nueve, nuevo; sœur = hermana; heure = hora; cœur = corazón
p deux = dos / des = unos; peur = miedo / père = padre; seul = solo / sel = sal; ceux = esos / ces = estos
t Ma sœur a peur du feu. = A mi hermana le da miedo el fuego.; Il est neuf heures deux. = Son las nueve y dos.
@@ e-muda | vocales | La e sin acento | Suave, o directamente muda | [ə]
h En **le**, **me**, **petit** es una vocal corta, con los labios un poco redondeados. Al final de palabra no se dice: *table*, *porte*.
h Al hablar rápido desaparece también dentro: *samedi* suena [samdi]; *je te dis*, [jtə di]. Al final, eso sí, su presencia hace que suene la consonante de antes: *petit* / *petite*.
e Un hispanohablante tiende a decir **é**: «lé», «mé». Con ello *le livre* se oye como *les livres*.
w le = el; me = me; petit = pequeño; demain = mañana; samedi = sábado; table = mesa; petite = pequeña
p le = el / les = los; ce = este / ces = estos; de = de / des = unos; petit = pequeño / petite = pequeña
t Je te le donne demain. = Te lo doy mañana.; Le petit cheval mange. = El caballito come.
@@ o | vocales | O cerrada y o abierta | Eau y or | [o] [ɔ]
h Cerrada en **eau**, **au**, **ô** y al final: labios muy redondos. Abierta delante de consonante que suena: *porte*, *homme*.
s [o] = beau, chaud, hôtel, mot; [ɔ] = porte, homme, école
w eau = agua; beau = guapo; hôtel = hotel; mot = palabra; porte = puerta; homme = hombre; école = escuela
p saute = salta / sotte = tonta; paume = palma / pomme = manzana; côte = costa / cote = cotización
t L'eau est trop chaude. = El agua está demasiado caliente.; L'homme porte un beau manteau. = El hombre lleva un abrigo bonito.
@@ an | nasales | An, en | La boca abierta y el aire por la nariz | [ɑ̃]
h Di una **a** abierta y deja salir el aire también por la nariz, sin cerrar la boca al final. No hay ninguna **n**: la lengua no toca los dientes.
h Prueba: tápate la nariz al decirla. Si el sonido cambia, lo estás haciendo bien.
e En español «an» son dos sonidos. En francés es uno solo. Si al final notas la lengua detrás de los dientes, has dicho una n de más.
s an, am = blanc, chambre; en, em = vent, temps
w blanc = blanco; enfant = niño; temps = tiempo; vent = viento; chambre = habitación; France = Francia; dent = diente
p blanc = blanco / blond = rubio; vent = viento / vont = van; temps = tiempo / ton = tu; banc = banco / bain = baño
t L'enfant attend dans la chambre. = El niño espera en la habitación.; En France, il y a du vent. = En Francia hace viento.
@@ on | nasales | On | Labios de o y aire por la nariz | [ɔ̃]
h Labios muy redondeados, como en **eau**, y aire por la nariz. Como antes, sin n final.
s on = bon, maison; om (ante b, p) = nombre, pompier
w bon = bueno; maison = casa; pont = puente; nom = apellido; onze = once; garçon = chico; combien = cuánto
p bon = bueno / banc = banco; long = largo / lent = lento; son = su, sonido / sang = sangre; rond = redondo / rang = fila
t Mon oncle a onze ans. = Mi tío tiene once años.; Bonjour, combien font ces melons ? = Buenos días, ¿cuánto cuestan estos melones?
@@ in | nasales | In, ain, un | Una sonrisa por la nariz | [ɛ̃]
h Boca de **è**, labios estirados y aire por la nariz. Muchísimas grafías para el mismo sonido.
h **Un** se decía con los labios redondeados [œ̃]. En París casi todo el mundo lo dice ya como **in**; en el sur y en Bélgica se distinguen.
s in, im = vin, simple; ain, aim = pain, faim; ein = plein; en tras i = bien, chien; un, um = lundi, parfum
w vin = vino; pain = pan; main = mano; bien = bien; lundi = lunes; faim = hambre; matin = mañana (parte del día)
p vin = vino / vent = viento; pain = pan / pont = puente; main = mano / mon = mi; cinq = cinco / cent = cien
t J'ai faim, je veux du pain. = Tengo hambre, quiero pan.; Lundi matin, le train est plein. = El lunes por la mañana el tren va lleno.
@@ nasal-o-no | nasales | ¿Nasal o no? | Bon y bonne, un y une
h Es nasal si detrás de la n o la m hay consonante o nada: *bon*, *grand*. Deja de serlo si detrás hay vocal o doble n, m: *bonne*, *ami*.
h De ahí sale el femenino de muchas palabras: *bon* / *bonne*, *italien* / *italienne*, *Jean* / *Jeanne*.
e En el femenino sí hay n, clara, con la lengua en los dientes. En el masculino, ninguna.
w un, une = un, una; bon, bonne = bueno, buena; brun, brune = moreno, morena; chien, chienne = perro, perra; an, année = año
p bon = bueno / bonne = buena; Jean = Juan / Jeanne = Juana; plein = lleno / pleine = llena; italien = italiano / italienne = italiana
t Un bon vin, une bonne bière. = Un buen vino, una buena cerveza.; Jean est italien, Jeanne est italienne. = Jean es italiano, Jeanne es italiana.
@@ oi-ui | nasales | Oi, oui, ui | Las vocales que se deslizan | [wa] [ɥi]
h **Oi** se dice [ua]: *moi*, *trois*. **Ui** empieza con la u francesa y resbala rápido a la i: *nuit*, *huit*.
e No digas «oi» como en «hoy». Y en **ui** empieza con labios de silbar: *lui* no es *Louis*.
s [wa] = moi, trois, voiture; [wɛ̃] = loin, moins; [ɥi] = nuit, huit, pluie
w moi = yo, mí; trois = tres; voiture = coche; loin = lejos; nuit = noche; huit = ocho; pluie = lluvia
p lui = él, le / Louis = Luis; nuit = noche / nouille = fideo; loi = ley / loin = lejos
t Il est minuit moins trois. = Son las doce menos tres de la noche.; Moi, je suis là depuis huit mois. = Yo llevo aquí ocho meses.
@@ ill | nasales | Fille, travail, soleil | La y española escondida | [j]
h **Ill** tras consonante suena [iy]: *fille*, *famille*. **Ail**, **eil**, **euil** acaban en esa y: *travail*, *soleil*, *fauteuil*.
h Tres palabras frecuentes no siguen la regla y suenan [il]: *ville*, *mille*, *tranquille*.
w fille = chica, hija; famille = familia; travail = trabajo; soleil = sol; bouteille = botella; ville = ciudad; mille = mil
p fille = hija / file = fila; bille = canica / bile = bilis; paye = paga / paix = paz
t Ma fille travaille en ville. = Mi hija trabaja en la ciudad.; Une bouteille au soleil. = Una botella al sol.
@@ r | consonantes | La r francesa | Desde la garganta, sin vibrar la lengua | [ʁ]
h La punta de la lengua se queda quieta, detrás de los dientes de abajo. El sonido sale del fondo, donde haces la **j** española, pero mucho más suave y con voz.
h Un camino: di «ja», bájale la fuerza hasta que casi sea aire, y ponle voz: **ra**.
e Entre la jota y la erre hay que quedarse a medio camino. Al final de sílaba (*porte*, *merci*) es apenas un soplo.
w rue = calle; rouge = rojo; Paris = París; merci = gracias; porte = puerta; très = muy; regarder = mirar
p rue = calle / lue = leída; riz = arroz / lit = cama; rang = fila / lent = lento
t Merci, à mercredi ! = ¡Gracias, hasta el miércoles!; Trois gros rats gris. = Tres ratas grandes y grises.
@@ j-ch | consonantes | J y ch | El mismo gesto, con voz y sin voz | [ʒ] [ʃ]
h **Ch** es el sonido para pedir silencio: «shhh». **J** y **g** ante e, i son lo mismo, pero con vibración en la garganta: pon la mano en el cuello y nótala.
e **Ch** no es la de «chico»: no hay una t delante. Y **j** nunca es la jota española ni la y fuerte: *je*, no «ye».
s [ʒ] = je, jour, manger; [ʃ] = chat, chercher
w je = yo; jour = día; manger = comer; rouge = rojo; chat = gato; chercher = buscar; dimanche = domingo
p joue = mejilla / chou = col; jeu = juego / cheveu = pelo; cage = jaula / cache = esconde; bouge = mueve / bouche = boca
t Je cherche mon chat. = Busco a mi gato.; Dimanche, je mange chez Jules. = El domingo como en casa de Jules.
@@ s-z | consonantes | S y z | Poisson no es poison | [s] [z]
h **S** entre dos vocales, y **z**, suenan con vibración, como una abeja: *maison*, *zéro*. **SS**, **c** ante e, i, **ç** y la s inicial suenan como nuestra s.
e En español no existe la [z] con voz. Si dices *poisson* por *poison*, pides pescado; al revés, veneno.
s [s] = sac, poisson, ciel, ça, nation; [z] = maison, zéro, les amis
w maison = casa; zéro = cero; rose = rosa; chaise = silla; poisson = pescado; ça = eso; classe = clase
p poisson = pescado / poison = veneno; dessert = postre / désert = desierto; coussin = cojín / cousin = primo; ils sont = son / ils ont = tienen
t Ils ont une maison rose. = Tienen una casa rosa.; Mon cousin choisit un dessert. = Mi primo elige un postre.
@@ b-v | consonantes | B y v | En francés no suenan igual | [b] [v]
h **B**: los dos labios se cierran del todo. **V**: los dientes de arriba tocan el labio de abajo y el aire vibra.
e En español son el mismo sonido, y además se relajan entre vocales. En francés, la b es siempre firme y la v, siempre con dientes.
w vin = vino; vie = vida; livre = libro; bien = bien; bébé = bebé; vouloir = querer; arabe = árabe
p vin = vino / bain = baño; vont = van / bon = bueno; vache = vaca / bâche = lona; voire = incluso / boire = beber
t Vous voulez boire du vin ? = ¿Quieren beber vino?; Il va bien, le bébé. = Está bien, el bebé.
@@ gn-x | consonantes | Gn, ph, th, qu, x | Letras que engañan
h **Gn** es nuestra ñ: *montagne*. **Ph** es f: *photo*. **Th** es t: *thé*. **Qu** es k, sin u: *quatre*.
h La **x** es [ks] en *taxi*, [gz] en *examen*, [s] en *dix* y muda en *deux*.
w montagne = montaña; photo = foto; thé = té; quatre = cuatro; quand = cuándo; taxi = taxi; examen = examen
t Quatre photos de la montagne. = Cuatro fotos de la montaña.; Quand est l'examen ? = ¿Cuándo es el examen?
@@ finales | consonantes | Consonantes finales mudas | Lo que se escribe y no se dice
h Al final de palabra casi todas callan: *petit*, *grand*, *vous*, *nez*. Suelen sonar **c, r, f, l**: *avec*, *finir*, *neuf*, *sel*. La **r** de los infinitivos en -er, no: *parler* acaba en é.
h También es muda la terminación **-ent** de ils: *ils parlent* suena como *il parle*.
h Excepciones diarias: *porc*, *tabac*, *banc*, *blanc* no dicen la c; *six*, *dix* dicen [s] solos y se callan ante consonante; *plus* dice la s cuando suma.
e En español todo se pronuncia. En francés, ante la duda, no digas la última consonante.
w petit = pequeño; grand = grande; beaucoup = mucho; vous = usted; avec = con; neuf = nueve; hiver = invierno; tabac = tabaco
p petit = pequeño / petite = pequeña; grand = grande (él) / grande = grande (ella); vert = verde (él) / verte = verde (ella); gros = gordo / grosse = gorda
t Ils parlent beaucoup. = Hablan mucho.; Il fait très froid en hiver. = Hace mucho frío en invierno.
@@ h | consonantes | La h | Nunca suena, pero a veces manda
h No se aspira jamás. La h **muda** se comporta como si no estuviera: *l'homme*, *les hommes* con z. La h **aspirada** tampoco suena, pero impide la elisión y la liaison: *le héros*, *les / héros*.
h No hay truco para saber cuál es: el diccionario marca la aspirada con un asterisco. Casi todas las palabras parecidas al español la tienen muda: *hôpital*, *histoire*, *hiver*.
w l'homme = el hombre; l'hôpital = el hospital; l'heure = la hora; le héros = el héroe; le haricot = la alubia; la honte = la vergüenza
t Les hommes arrivent à huit heures. = Los hombres llegan a las ocho.; Les héros mangent des haricots. = Los héroes comen alubias.
@@ grupo | ritmo | El acento del grupo | Una sola sílaba fuerte, al final
h En francés las sílabas duran lo mismo, como gotas de lluvia. Solo la última del grupo se alarga un poco: *je vais au ciné-**ma***, *je vais au cinéma ce **soir***.
h Un grupo es una idea que se dice de un tirón. Entre grupos hay una mini pausa.
e Nosotros marcamos cada palabra. Prueba a decir la frase entera como si fuera una sola palabra larga.
w un café = un café; un café noir = un café solo; un petit café noir = un café solo pequeño; s'il vous plaît = por favor
t Je voudrais un café. = Quisiera un café.; Je voudrais un café et un croissant. = Quisiera un café y un cruasán.; Demain matin, je prends le train pour Lyon. = Mañana por la mañana cojo el tren a Lyon.
@@ liaison | ritmo | La liaison | La consonante muda que despierta
h Entre artículo y nombre, pronombre y verbo, adjetivo y nombre, la consonante final se une a la vocal: *les_amis* [z], *un_ami* [n], *petit_ami* [t]. **S, x, z** suenan [z]; **d, t** suenan [t].
h Nunca después de **et**, ni delante de h aspirada, ni entre un nombre singular y lo que le sigue.
w les amis = los amigos; un enfant = un niño; deux ans = dos años; ils ont = tienen; très important = muy importante; chez elle = en su casa; un grand homme = un gran hombre
p ils ont = tienen / ils sont = son; deux heures = dos horas / deux sœurs = dos hermanas; les oreilles = las orejas / l'oreille = la oreja
t Nous avons deux enfants. = Tenemos dos hijos.; Les autres arrivent en avion. = Los demás llegan en avión.
@@ enlace | ritmo | Enchaînement y elisión | Las palabras se cogen de la mano
h Si una palabra acaba en consonante que suena y la siguiente empieza por vocal, la sílaba se rehace: *avec elle* se dice [a-ve-kel]; *il arrive*, [i-la-riv].
h La **elisión** quita la vocal: *j'aime*, *l'école*, *d'accord*, *qu'il*. Se escribe con apóstrofo y no se hace pausa.
e No metas un golpe de garganta entre las palabras. Deja que resbalen.
w avec elle = con ella; il arrive = él llega; une amie = una amiga; quatre heures = cuatro horas; l'école = la escuela; d'accord = de acuerdo
t Elle habite avec une amie. = Vive con una amiga.; J'aime l'école, d'accord ? = Me gusta la escuela, ¿de acuerdo?
@@ entonacion | ritmo | La entonación | La melodía que pregunta, afirma y enumera
h Afirmas: la voz baja al final. Preguntas sin *est-ce que*: sube. Preguntas con *où*, *quand*, *comment*: baja o queda plana. Enumeras: sube en cada elemento y baja en el último.
h La misma frase, *tu viens*, es afirmación o pregunta solo por la melodía.
w Tu viens. = Vienes.; Tu viens ? = ¿Vienes?; Tu viens quand ? = ¿Cuándo vienes?; Ah bon ? = ¿Ah, sí?
t Tu as fini ? Oui, j'ai fini. = ¿Has terminado? Sí, he terminado.; J'achète du pain, du lait, des œufs et du beurre. = Compro pan, leche, huevos y mantequilla.
@@ hablado | ritmo | Escrito y hablado | Lo que oyes no es lo que lees
h Al hablar deprisa caen sonidos: *je ne sais pas* pasa a [chepá], *il y a* a [yá], *tu as* a [ta], *parce que* a [paske], *quatre euros* a [katrøró].
h La negación pierde el **ne**: *j'aime pas*. Aprende a reconocer estas formas; escríbelas siempre completas.
w je ne sais pas = no sé; il y a = hay; tu as = tienes; parce que = porque; il faut = hace falta; peut-être = quizá
t Je ne sais pas, il n'y a personne. = No sé, no hay nadie.; Tu as faim ? Il y a du pain. = ¿Tienes hambre? Hay pan.
`;
const cut = (s, by) => s.split(by).map((x) => x.trim()), many = (s) => cut(s, ";").map((x) => cut(x, " = "));
export const SOUND_GROUPS = [["letras", "Letras y acentos"], ["vocales", "Vocales"], ["nasales", "Nasales y vocales que se deslizan"], ["consonantes", "Consonantes"], ["ritmo", "Ritmo, enlaces y melodía"]];
export const SOUNDS = T.trim().split("@@ ").filter(Boolean).map((block) => {
  const [head, ...lines] = block.trim().split("\n"), [id, g, title, sub, ipa] = cut(head, "|"), s = { id, g, title, sub, how: [] };
  if (ipa) s.ipa = ipa;
  for (const l of lines) {
    const k = l[0], v = l.slice(2);
    if (k === "h") s.how.push(v.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1«$2»"));
    else if (k === "e") s.es = v.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1«$2»");
    else if (k === "s") s.spell = many(v); else if (k === "w") s.words = many(v); else if (k === "t") s.say = many(v);
    else if (k === "p") s.pairs = cut(v, ";").map((x) => cut(x, " / ").flatMap((y) => cut(y, " = ")));
    else throw new Error("sonidos: " + l);
  }
  return s;
});
