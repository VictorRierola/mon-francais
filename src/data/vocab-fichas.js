/** Fichas de las palabras más útiles: s sinónimos · a contrarios · c combinaciones · f familia · n nota (error típico o uso). */
const T = `
bonjour | a au revoir | n Se dice al entrar en cualquier tienda o ascensor. No hacerlo resulta maleducado.
bonsoir | n Para llegar, a partir de las seis de la tarde. Bonne nuit, solo antes de dormir.
bonne nuit | n Solo al irse a la cama. Al marcharte por la tarde: bonne soirée.
salut | n Vale para hola y para adiós, pero solo con quien tuteas.
excusez-moi | s pardon | n Evita je m'excuse: literalmente, te perdonas a ti mismo. Mejor je vous prie de m'excuser.
enchanté(e) | n Una mujer escribe enchantée. Suena igual.
au revoir | a bonjour | s à bientôt, à plus tard
merci / de rien | c merci beaucoup, merci pour le café, merci d'être venu | n Merci pour + nombre, merci de + verbo.
la mère | s maman | f maternel, la maternité
le père | s papa | f paternel, la paternité
la sœur | n La o y la e van pegadas. Suena [sœʁ].
le frère | f fraternel, la fraternité
les enfants | f l'enfance, enfantin | c élever un enfant, garder un enfant
les parents | n También significa «parientes»: j'ai des parents à Lyon.
célibataire | a marié(e) | n No es «célibe» por promesa: solo dice que no está casado.
ressembler à | c se ressembler comme deux gouttes d'eau | n Siempre con à: il ressemble à son père.
la tête | c avoir mal à la tête, tenir tête à
les cheveux | c se couper les cheveux, avoir les cheveux courts | n En plural casi siempre. Un cheveu es un solo pelo; el vello es les poils.
les yeux / un œil | c lever les yeux, jeter un coup d'œil | n Plural irregular: un œil, des yeux.
la main | c se serrer la main, donner un coup de main
le dos | c avoir mal au dos, tourner le dos à | n La s no suena.
le cœur | c par cœur, avoir mal au cœur | n Avoir mal au cœur es tener náuseas, no dolor de corazón.
la peau | n Plural con x: les peaux.
le cou | n No lo confundas con le coup, el golpe. Suenan igual.
la robe | n Es el vestido. La ropa se dice les vêtements.
la veste | n Es la chaqueta; el chaleco es le gilet, y la chaqueta de punto, también.
le pantalon | n En singular: un pantalon.
les chaussures | c mettre ses chaussures, une paire de chaussures | f chausser, la pointure | n La talla de zapato es la pointure; la de ropa, la taille.
les lunettes | c porter des lunettes | f le lunetier
le manteau | s le pardessus | n Plural con x: des manteaux.
blanc | a noir | f la blancheur, blanchir | n Femenino irregular: blanche.
rouge | f rougir, la rougeur
marron | n Invariable, como orange: des chaussures marron.
clair(e) | a foncé(e), sombre | n Detrás de un color es invariable: une robe bleu clair.
le pain | c du pain frais, une tranche de pain | f la boulangerie, le panier | n No lo confundas con la peine (pena).
la viande | c la viande hachée, saignante, à point, bien cuite | f le boucher
le poisson | n Con doble s. Con una sola es veneno: le poison.
l'eau | c une carafe d'eau, l'eau du robinet | n Femenino: de l'eau fraîche.
un gâteau | c un gâteau au chocolat | n Plural con x. Una galleta es un biscuit.
les légumes | n Son las verduras. Las legumbres son les légumes secs.
le petit-déjeuner | f le déjeuner, déjeuner | n En Francia: petit-déjeuner, déjeuner, dîner. En Bélgica, Suiza y Quebec: déjeuner, dîner, souper.
avoir faim | a être rassasié | c avoir une faim de loup | n Con avoir, y très: j'ai très faim.
le repas | c sauter un repas, un repas de famille
la glace | n También es hielo, y espejo.
la maison | c à la maison, une maison individuelle | n Chez moi es más natural que à ma maison.
la chambre | n Solo el dormitorio. Una habitación cualquiera es une pièce.
la salle de bain | n También salle de bains. El váter es les toilettes, en plural.
la clé | c fermer à clé, une clé USB | n También se escribe clef. Suena igual.
le salon | s le séjour, la salle de séjour
ranger la maison | s mettre de l'ordre | a mettre en désordre | n Limpiar es nettoyer, faire le ménage.
l'appartement | s l'appart (familiar) | n Con doble p. Un estudio es un studio.
la poubelle | c sortir les poubelles, jeter à la poubelle
la rue | c dans la rue, traverser la rue | n Se está dans la rue, no «en».
la ville | c en ville, le centre-ville | f urbain, le village | a la campagne | n Suena [vil], sin y.
le magasin | s la boutique | c faire les magasins | n Una revista es un magazine.
l'école | f scolaire, l'écolier | c aller à l'école
la gare | n Es la estación de tren. La de metro es une station; la de autobuses, une gare routière.
la bibliothèque | n Es la biblioteca, y también la estantería de libros. La librería es la librairie.
le feu rouge | c griller un feu rouge | n Los semáforos son les feux.
le quartier | c un quartier calme, la vie de quartier
l'immeuble | s le bâtiment | n Es el edificio de pisos. El edificio en general es le bâtiment.
la voiture | s l'auto, la bagnole (familiar) | c en voiture, garer la voiture | n Un wagon de tren también se llama voiture.
le train | c prendre le train, rater le train | n En train de + infinitivo no habla de trenes: estar haciendo algo.
le billet | c un billet de train, un billet de vingt euros | n El del metro o autobús es un ticket.
conduire | f la conduite, le conducteur | c un permis de conduire | n Guiar es guider; conducir a alguien a un sitio, conduire quelqu'un.
l'embouteillage | s le bouchon | c être pris dans les embouteillages
les transports en commun | s les transports publics
le médecin | s le docteur | f la médecine, médical | n Le médecin para hombre y mujer; también se oye la médecin. La médecine es la ciencia, no el medicamento.
l'avocat | n Es el abogado, y también el aguacate.
l'infirmier | f l'infirmerie | n Enfermo se dice malade. Infirme es persona con discapacidad y suena anticuado.
le/la chômeur/euse | f le chômage | c être au chômage, s'inscrire au chômage
grand / petit | n Delante del nombre. Un grand homme es un gran hombre; un homme grand, un hombre alto.
beau / laid | n Bel delante de vocal: un bel homme. Femenino: belle.
bon / mauvais | n Bon es adjetivo; bien, adverbio. C'est bon para la comida, c'est bien para lo demás.
chaud / froid | n Las personas, con avoir: j'ai chaud. El tiempo, con faire: il fait froid.
nouveau / vieux | n Nouvel, vieil delante de vocal: un nouvel ami, un vieil ami.
rapide / lent | f la rapidité, la lenteur | n Los adverbios: vite, rapidement, lentement.
facile / difficile | c facile à faire, difficile à comprendre | n Il est facile de + verbo, pero c'est facile à faire.
propre / sale | n Detrás es limpio: une chambre propre. Delante es propio: ma propre chambre.
cher / bon marché | n Bon marché es invariable. Más natural: ce n'est pas cher.
content / triste | c content de + infinitif, content que + subjonctif | s heureux, ravi
libre | a occupé(e) | f la liberté | n Gratis es gratuit, no libre.
gratuit(e) | a payant(e) | s offert(e)
lourd(e) | a léger, légère | f la lourdeur, alourdir
plein(e) | a vide | s rempli(e) | n De comer, di je n'ai plus faim. Je suis plein suena vulgar.
large | a étroit(e) | n Falso amigo: es ancho. Largo se dice long.
ancien(ne) | a moderne, nouveau | n Delante es «ex»: mon ancien professeur. Detrás, antiguo: un livre ancien.
célèbre | s connu(e) | a inconnu(e) | f la célébrité
silencieux/euse | a bruyant(e) | f le silence
faux / fausse | a vrai(e), juste | f la fausseté, falsifier
énorme | s immense, gigantesque | a minuscule
juste | a injuste, faux | f la justice, la justesse | n Como adverbio, «solo»: juste une minute.
frais / fraîche | a chaud(e), rassis(e) | n Para el pan: frais / rassis. Para el tiempo: il fait frais.
heureux | a malheureux | s content | f le bonheur | n Suena con [z] en femenino: heureuse.
fatigué | a en forme, reposé | s épuisé, crevé (familiar) | f la fatigue
inquiet | a tranquille, serein | f l'inquiétude, s'inquiéter | n Femenino: inquiète.
fier | a honteux | c être fier de | f la fierté | n La r final sí suena.
déçu(e) | s dépité(e) | a satisfait(e) | f la déception, décevoir | n Falso amigo: la déception es decepción, no engaño (la tromperie).
gêné(e) | s embarrassé(e) | f la gêne, gênant | n Embarrassé es incómodo, no embarazada (enceinte).
énervé | a calme | n Es enfadado o alterado, no nervioso (nerveux, stressé).
ennuyé(e) | n Es preocupado o molesto. Aburrido es je m'ennuie.
le bonheur | a le malheur | s la joie | n Porte-bonheur es un amuleto.
la colère | c être en colère contre, se mettre en colère | a le calme | s la fureur
la joie | a la tristesse | c sauter de joie | f joyeux
il pleut | f la pluie, pluvieux | c il pleut des cordes
humide | a sec, sèche | f l'humidité
la canicule | s la vague de chaleur | c un plan canicule
l'orage | s la tempête | n Orage lleva rayos y truenos; tempête, viento fuerte.
l'arbre | c un arbre fruitier | n Masculino.
la mer | c au bord de la mer, avoir le mal de mer | n No la confundas con la mère ni con le maire. Suenan casi igual.
la terre | c par terre, un tremblement de terre | f le terrain, atterrir, enterrer
le ciel | n Plural: les cieux, en literatura y religión.
la plage | c à la plage, sur la plage
le chien | f la chienne, le chiot | c un temps de chien
le cheval | c à cheval, monter à cheval | f chevaucher, la chevalerie | n Plural: les chevaux.
gagner | a perdre | c gagner sa vie, gagner du temps | f le gagnant, le gain | n También ganar dinero trabajando.
l'équipe | c une équipe de foot, travailler en équipe | f le coéquipier, l'équipement
la lecture | n Falso amigo: es la lectura. Una conferencia es une conférence.
être malade | a être en bonne santé | s être souffrant | f la maladie
la fièvre | c avoir de la fièvre, faire baisser la fièvre
le médicament | s le remède | c prendre un médicament
l'ordonnance | c sur ordonnance, délivrer une ordonnance | n Es la receta médica. La de cocina es la recette.
guérir | s se remettre | f la guérison | n Guérir de: il a guéri de sa grippe.
la santé | c être en bonne santé, à ta santé !
le rhume | f s'enrhumer, enrhumé | n Constipé no es constipado, sino estreñido.
la note | s le résultat | c prendre des notes, avoir une bonne note
l'examen | c passer un examen, réussir un examen | n Passer es presentarse; aprobar es réussir.
passer un examen | n Es presentarse a un examen. Aprobarlo: réussir un examen.
échouer | a réussir | c échouer à un examen | f l'échec
la réussite | a l'échec | s le succès | f réussir
la rentrée | c à la rentrée, la rentrée des classes | n Es septiembre: la vuelta al cole y a la vida normal.
la bourse | c obtenir une bourse | f le boursier
le diplôme | c obtenir un diplôme | n Con acento circunflejo en la o.
la matière | n También la materia física: la matière première.
l'ordinateur | f l'informatique | n Masculino.
le mot de passe | c saisir, oublier, changer son mot de passe
télécharger | f le téléchargement
allumer / éteindre | c allumer la lumière, éteindre la télé | n Ouvrir la lumière se oye, pero se considera incorrecto en Francia.
le site (web) | c sur un site | n Un sitio cualquiera es un endroit.
le lien | c cliquer sur un lien, un lien de parenté
le compte | c créer un compte, se rendre compte de | f compter | n Se rendre compte es darse cuenta.
en solde | f les soldes | c acheter en solde | n Las rebajas son les soldes, en plural.
essayer (un vêtement) | f l'essai, l'essayage | n Con otro verbo: essayer de + infinitivo.
le prix | c à tout prix, un prix élevé | n También premio: le prix Nobel. La x no suena.
le reçu | s le ticket de caisse
rendre / échanger | c se faire rembourser | n Rendre visite à es visitar a una persona.
la valise | c faire sa valise, défaire sa valise
le vol | n Significa vuelo y también robo. El contexto decide.
la réservation | c faire une réservation, annuler une réservation | f réserver
le retard | a l'avance | c être en retard, avoir du retard | f retarder
le souvenir | c garder un bon souvenir | f se souvenir de | n La capacidad es la mémoire; cada recuerdo, un souvenir.
zéro / un / deux | n Deux y trois suenan con [z] ante vocal: deux ans.
soixante-dix | n En Bélgica y Suiza: septante.
quatre-vingts | n Lleva s sola, y la pierde si sigue otro número: quatre-vingt-trois. En parte de Suiza: huitante.
quatre-vingt-dix | n En Bélgica y Suiza: nonante.
cent / mille | n Mille no lleva s nunca. Cent la lleva solo al final: deux cents, deux cent dix.
un million | n Pide de: un million d'euros.
lundi / mardi / mercredi | n Sin artículo es este lunes; le lundi, todos los lunes.
le week-end | c bon week-end, en week-end
tous les jours | s chaque jour, quotidiennement
le lendemain | a la veille | n Es «al día siguiente» en un relato. Desde hoy, demain.
le bureau | n Es la oficina, el despacho y la mesa. Plural con x.
la réunion | c être en réunion, organiser une réunion | f se réunir
le salaire | c un salaire net, une augmentation de salaire | f le salarié | n En cifras netas y brutas: net, brut.
le patron / la patronne | s le chef, l'employeur
démissionner | s quitter son poste | f la démission | a être embauché
licencier | s renvoyer, virer (familiar) | a embaucher | f le licenciement | n La licence es el grado universitario.
embaucher | s recruter, engager | a licencier | f l'embauche
la formation | c suivre une formation | f former, le formateur | n Es el curso o los estudios.
le contrat | c signer un contrat, rompre un contrat | f contractuel
les congés | s les vacances | c poser des congés, les congés payés
le stage | f le stagiaire | c faire un stage | n Son las prácticas en una empresa.
l'entreprise | s la société, la boîte (familiar) | f l'entrepreneur
la tâche | n Con acento es tarea; sin él, la tache, mancha.
l'emploi | s le travail, le poste | c être sans emploi, à la recherche d'un emploi | f employer
la date limite | s l'échéance, le délai | c respecter la date limite
avoir le cafard | s broyer du noir, avoir le blues | a avoir le moral
poser un lapin | n Dejar plantado. Familiar.
en avoir marre | s en avoir assez, en avoir ras le bol | n Familiar. Neutro: j'en ai assez.
avoir la flemme | s être paresseux | n Familiar: j'ai la flemme de sortir.
tomber dans les pommes | s s'évanouir, perdre connaissance
la recette | c suivre une recette, une recette de cuisine | n La receta del médico es l'ordonnance.
le verre | n Es vaso y vidrio. Suenan igual vert, vers, ver.
la tasse | c une tasse de thé | n Une tasse à thé es la taza; une tasse de thé, llena.
le canapé | s le divan, le sofa
la lampe | c allumer la lampe | f le lampadaire
le tapis | n Es la alfombra. La moqueta es la moquette. La s no suena.
midi / minuit | n Masculinos: midi et demi.
le matin / l'après-midi | n Sin preposición: je travaille le matin.
tôt / tard | n Plus tôt es antes; plutôt, más bien.
en retard | a en avance, à l'heure | n En retard: después de lo previsto. Tard: a una hora avanzada.
beaucoup de | a peu de | s plein de, un tas de | n Nunca beaucoup des, salvo que concretes: beaucoup des élèves de cette classe.
plusieurs | s quelques, divers | n Sin de y con la misma forma en femenino: plusieurs fois.
quelques | s plusieurs | n Quelques es «unos pocos»; plusieurs, «más de uno».
chaque | n Siempre en singular: chaque élève. Solo, chacun.
tout le monde | s chacun | a personne | n Es «todos». El verbo va en singular: tout le monde est là.
environ | s à peu près, autour de | a exactement
le pays | n Se dice [pe-i]. No es paisaje (le paysage).
la langue | c la langue maternelle, avoir la langue bien pendue | f linguistique | n También es la lengua de la boca.
la frontière | c passer la frontière | f frontalier
ça dépend | c ça dépend de | n Con de: ça dépend du prix.
d'accord | c être d'accord avec | a pas d'accord | n Con être, nunca con avoir.
bien sûr | s évidemment, bien entendu
en fait | n Introduce la realidad: «en realidad». Au fait, en cambio, es «por cierto».
au fait | s à propos | n Suena la t: [ofɛt]. Sirve para cambiar de tema.
c'est dommage | s quel dommage | c dommage que + subjonctif
de toute façon | s de toute manière, en tout cas
tant pis | a tant mieux | n Es «qué se le va a hacer». Tant pis pour toi: peor para ti.
ça m'est égal | s peu m'importe
se marier | a divorcer | c se marier avec | f le mariage, le marié | n Con avec. Marier quelqu'un es casar a otros.
se disputer | a se réconcilier | s se quereller | f la dispute
faire confiance | a se méfier de | c faire confiance à quelqu'un | f confier
manquer à quelqu'un | n Al revés que en español: tu me manques, te echo de menos.
rompre | s se séparer, se quitter | f la rupture
s'entendre bien avec | a se disputer | s être en bons termes avec | f l'entente
trahir | a être fidèle | f la trahison, le traître
rassurer | a inquiéter | f rassurant | c être rassuré
la carte | n Es la carta del restaurante, un mapa, una tarjeta y un naipe. Le menu es el menú cerrado.
l'addition | c demander l'addition, partager l'addition | n Solo en el restaurante. En general, la facture o la note.
le pourboire | c laisser un pourboire | n El servicio va incluido en Francia; la propina es un extra.
l'entrée | n Es el entrante, y también la entrada.
épicé(e) | s relevé(e), piquant(e) | a doux, douce | n Chaud es solo de temperatura.
gentil(le) | s aimable, sympa | a méchant(e) | f la gentillesse | n En masculino la l no suena: [ʒɑ̃ti].
sympathique | s sympa, agréable | a antipathique
drôle | s amusant(e), marrant(e) | a triste, ennuyeux | n Un drôle de bruit es un ruido raro.
timide | a sûr de soi, extraverti(e) | f la timidité
sérieux/euse | a drôle, léger | c prendre au sérieux
patient(e) | a impatient(e) | f la patience, patienter
généreux/euse | a avare, radin (familiar) | f la générosité
paresseux/euse | s fainéant(e) | a travailleur | f la paresse
têtu(e) | s obstiné(e) | a souple | c têtu comme une mule
égoïste | a altruiste, généreux | f l'égoïsme
courageux/euse | a lâche, peureux | f le courage
naïf/naïve | s crédule | a méfiant(e) | f la naïveté
déménager | a emménager | f le déménagement | n Déménager es dejar la casa; emménager, entrar en la nueva.
le loyer | c payer le loyer, un loyer élevé | f louer
le/la propriétaire | a le locataire | f la propriété
louer | n Sirve para quien alquila y para quien da en alquiler. También es alabar.
le locataire | a le propriétaire | f la location, louer
l'étage | n Le premier étage es el primero; la planta baja, le rez-de-chaussée.
la pièce | n Es habitación, moneda y obra de teatro. Un trois-pièces: salón y dos dormitorios.
la lumière | a l'obscurité | c allumer la lumière | f lumineux, illuminer
le voisin / la voisine | f le voisinage, voisin de
réviser | s revoir | f la révision | c réviser pour un examen
polluer | f la pollution, polluant, pollueur | a dépolluer
le réchauffement climatique | s le changement climatique | c lutter contre le réchauffement
le sommet | a la base, le pied | c au sommet de
le fichier | c joindre un fichier, ouvrir un fichier | n Un dossier es una carpeta.
le logiciel | s le programme | f la logique | c installer un logiciel
sauvegarder | s enregistrer | f la sauvegarde | n Guardar en el armario es ranger.
le réseau | c le réseau social, avoir du réseau | n Avoir du réseau es tener cobertura.
courir | f la course, le coureur | n Una sola r, salvo en futuro y condicional: je courrai.
l'entraînement | s la préparation | f s'entraîner, l'entraîneur
la défaite | a la victoire | s l'échec | f défaire
aller bien | n Con à: ça te va bien, te queda bien.
démodé(e) | s dépassé(e), ringard(e) (familiar) | a à la mode
la mairie | s l'hôtel de ville | f le maire
la banlieue | c en banlieue parisienne | f le banlieusard | n Son las afueras; no todas son pobres.
la place | c sur la place, prendre place, il y a de la place | n Es plaza, asiento y espacio.
l'endroit | s le lieu, le coin | a l'envers | n À l'endroit / à l'envers: del derecho, del revés.
la gauche / la droite | c à gauche, à droite, tout droit | n Tout droit es recto; à droite, a la derecha.
en face (de) | n Es enfrente de. Devant es delante de.
la fête | c faire la fête, un jour de fête | f fêter, festif
offrir un cadeau | s faire un cadeau | n Offrir es regalar, no ofrecer (proposer).
inviter | f l'invitation, l'invité | n Je t'invite: pago yo.
les vacances | c partir en vacances, bonnes vacances | n Siempre en plural. La vacance es una plaza vacante.
important(e) | a secondaire, négligeable | s essentiel, majeur | f l'importance
ouvert(e) | a fermé(e) | f l'ouverture, ouvrir
jeune | a vieux, âgé | f la jeunesse, rajeunir | n Jeûne, con acento, es ayuno.
vieux / vieille | s âgé(e) | a jeune, neuf | f la vieillesse, vieillir | n De personas, mejor âgé. Vieil ante vocal.
gros / grosse | a mince, maigre | n Gordo; también grande: un gros problème. Más amable: fort, corpulent.
long / longue | a court(e) | f la longueur, longtemps
seul(e) | s isolé(e) | a accompagné(e) | f la solitude, seulement
dernier / dernière | a premier | n La semaine dernière es la pasada; la dernière semaine, la última de una serie.
prochain(e) | a dernier | n La semaine prochaine; pero la prochaine fois, delante.
meilleur(e) | a pire | n Meilleur compara nombres; mieux, verbos: il chante mieux.
vrai(e) | a faux, fausse | f la vérité, vraiment
simple | a compliqué(e), complexe | f la simplicité, simplifier
ennuyeux/euse | s barbant(e) (familiar) | a passionnant(e) | f l'ennui, s'ennuyer
dangereux/euse | a sûr(e), inoffensif | f le danger
pareil(le) | s identique, semblable | a différent(e) | n Pareil à, o c'est pareil. «Pareil que» es familiar.
doux/douce | a rude, dur, amer | f la douceur | n Suave, dulce y templado: un hiver doux. La comida azucarada es sucrée.
profond(e) | a superficiel, peu profond | f la profondeur, approfondir
étroit(e) | a large | f étroitement
utile | a inutile | f l'utilité, utiliser
efficace | a inefficace | f l'efficacité | n Para cosas y personas. Efficient es más raro.
évident(e) | s clair(e), manifeste | a douteux | f l'évidence | n Ce n'est pas évident, familiar: no es fácil.
rare | a fréquent(e), courant(e) | n Es poco frecuente. Raro en el sentido de extraño: bizarre, étrange.
urgent(e) | s pressant(e) | f l'urgence
privé(e) | a public, publique | f la vie privée, priver
vraiment | s réellement, très
rapidement | s vite | a lentement
parfois | s quelquefois, de temps en temps | a jamais, toujours
déjà | a pas encore | n Ya, en afirmativa y pregunta. «Ya no» es ne… plus.
encore | a déjà, ne… plus | n Es todavía y otra vez: encore un café.
surtout | s en particulier | n En imperativo refuerza: surtout, ne bouge pas.
enfin | s finalement | n Marca alivio, el final o una corrección.
plutôt | s assez | n Más bien. Plus tôt, separado, es antes.
presque | s quasiment | n No pierde la e ante vocal: presque arrivé. Solo presqu'île.
quand même | s tout de même, malgré tout | n Muy oral: a pesar de todo, de todas formas.
par contre | s en revanche | n En textos cuidados, mejor en revanche.
du coup | s donc, alors | n Muletilla oral. En un texto: par conséquent, donc.
grâce à | a à cause de | n Solo para causas positivas.
partout | a nulle part | n Quelque part es en algún sitio.
exprès | a sans le vouloir | s volontairement | n La s no suena. Un café express, sí.
volontiers | s avec plaisir | a à contrecœur
probablement | s sans doute | n Ojo: sans doute es probablemente; sin duda es sans aucun doute.
heureusement | a malheureusement | s par chance
pourtant | s cependant, mais | n Es «sin embargo», no «por tanto» (donc, par conséquent).
cependant | s toutefois, pourtant | n Más formal que mais.
désormais | s dorénavant, à partir de maintenant
guère | s peu, pas beaucoup | n Con ne: il n'a guère le temps. No es la guerra.
également | s aussi | n Más cuidado que aussi, y nunca empieza la frase.
souvent | a rarement | s fréquemment | n Detrás del verbo conjugado: je vais souvent au cinéma.
toujours | a jamais | n Siempre, y también todavía: il est toujours là.
jamais | a toujours | n Con ne: je ne fume jamais. Sin ne, «alguna vez»: si jamais tu viens.
maintenant | s à présent, actuellement
aussi | a non plus | n Con negación: moi non plus. Al principio de frase culta significa «por eso».
seulement | s ne… que, uniquement
loin | a près | c loin de, au loin
près | a loin | c près de, à peu près | n Près de es cerca de; prêt à, listo para.
devant | a derrière | n De lugar. Para el tiempo, avant.
le décalage horaire | c souffrir du décalage horaire
le séjour | c un séjour linguistique | f séjourner | n También la sala de estar.
le cerveau | f cérébral | n El seso como comida es la cervelle.
la larme | c en larmes, fondre en larmes | f larmoyer
le sang | f sanglant, saigner, sanguin | c une prise de sang | n La g no suena.
divorcé(e) | f le divorce, divorcer | a marié(e)
enceinte | s attendre un enfant | n Embarrassée es incómoda.
le compte bancaire | c ouvrir un compte, clôturer un compte
épargner | s économiser, mettre de côté | a dépenser | f l'épargne | n También evitar: épargner une peine à quelqu'un.
les impôts | s les taxes | c payer des impôts, une déclaration d'impôts | f imposer, imposable
investir | f l'investissement, l'investisseur
emprunter (de l'argent) | a prêter | f l'emprunt | n Emprunter à: tomar prestado de alguien. Prêter à: prestar.
la monnaie | c rendre la monnaie, faire de la monnaie | n Es el cambio o la moneda de un país. Una pieza es une pièce.
la facture | c régler une facture | s la note
retirer de l'argent | a déposer de l'argent | s tirer de l'argent
la preuve | c faire preuve de, apporter la preuve | f prouver
remettre en question | s remettre en cause, contester | f la remise en question
nuancer | f la nuance, nuancé | c nuancer ses propos
soutenir que | s affirmer que, prétendre que | f le soutien, la soutenance | n Prétendre es sostener algo dudoso, no pretender.
changer d'avis | a camper sur ses positions | n Sin artículo: changer de voiture, changer de train.
réfuter | s contredire | a confirmer, approuver | f la réfutation
la conséquence | s l'effet, la répercussion | a la cause | f conséquent
l'avantage / l'inconvénient | c présenter des avantages, peser le pour et le contre | n Sans inconvénient: sin problema.
l'argument | c avancer un argument | f argumenter, l'argumentation | n El argumento de una novela es l'intrigue.
le débat | c ouvrir le débat, lancer un débat | f débattre de
exagérer | a minimiser | f l'exagération, exagéré
la tempête | c une tempête de neige, une tempête dans un verre d'eau
la livraison | f livrer, le livreur | c un délai de livraison
la garantie | c sous garantie | f garantir
le/la retraité(e) | f la retraite | c partir à la retraite | n Se retirer es apartarse.
la plupart de | n Verbo en plural: la plupart des gens pensent.
à peine | n Apenas. Al principio de frase, con inversión: à peine était-il entré…
laisse tomber | n Déjalo, olvídalo. Familiar.
d'ailleurs | s du reste | n Añade un argumento: «por cierto, además». Par ailleurs añade otro tema.
le trajet | c faire le trajet, un long trajet | s le parcours
l'espoir | a le désespoir | c garder espoir, nourrir un espoir | f espérer | n Espérer es tener esperanza; esperar el bus, attendre.
la honte | a la fierté | c avoir honte de | f honteux
la haine | a l'amour | f haïr, haineux
l'ennui | n Aburrimiento, y también problema: avoir des ennuis.
la confiance | a la méfiance | c faire confiance à, avoir confiance en
la peine | c avoir de la peine, ça vaut la peine, à peine | n Pena, esfuerzo y condena. Lástima: la pitié, c'est dommage.
la veille | a le lendemain | n La víspera en un relato: la veille, il avait plu.
l'homme | f l'humanité, humain | n H muda: l'homme, les hommes con [z].
la femme | n Se dice [fam]. Es mujer y esposa.
les gens | n Plural. El adjetivo delante va en femenino: les vieilles gens; detrás, en masculino.
la personne | n Femenino siempre: une personne. Sin artículo y con ne: nadie.
le copain / la copine | s l'ami, le pote (familiar) | n Mon copain suele ser mi novio; un copain, un amigo.
l'ennemi(e) | a l'ami(e), l'allié(e) | f l'inimitié
le/la bénévole | f le bénévolat | n Es voluntario, persona que ayuda sin cobrar.
la chose | s le truc (familiar) | c quelque chose, autre chose | n Quelque chose + de + adjetivo: quelque chose de bon.
le besoin | c avoir besoin de | n Siempre con de: j'ai besoin d'aide.
la raison | a le tort | c avoir raison, la raison pour laquelle
le problème | s la difficulté, le souci | c résoudre un problème, poser problème
la chance | a la malchance | c avoir de la chance, bonne chance | n Es suerte. Oportunidad es l'occasion.
la vie | a la mort | c gagner sa vie, le coût de la vie | f vivre, vivant
la fin | a le début | c à la fin, mettre fin à, en fin de compte | f finir, final
la vérité | a le mensonge | c dire la vérité, à vrai dire
le choix | c avoir le choix, faire un choix | f choisir
le moyen | c au moyen de, avoir les moyens | n Avoir les moyens es poder pagarlo.
le début | a la fin | c au début, dès le début | f débuter, le débutant
l'erreur | s la faute | c faire une erreur, par erreur | n Faute: falta contra una regla. Erreur: equivocación.
la faute | c une faute d'orthographe, c'est ma faute, faute de temps
la solution | s la réponse | c trouver une solution | f résoudre
le résultat | s la conséquence | a la cause
le silence | a le bruit | c garder le silence, passer sous silence | f silencieux
l'avis | s l'opinion | c à mon avis, changer d'avis, donner son avis
le risque | c prendre un risque, au risque de | f risquer, risqué
l'occasion | c profiter de l'occasion, à l'occasion de, une voiture d'occasion | n D'occasion es de segunda mano.
le sens | c le bon sens, à sens unique, dans le sens de | n Sentido y dirección. La s final suena.
le doute | c sans doute, sans aucun doute, mettre en doute | f douter, douteux | n Se douter de es sospechar.
l'effort | c faire un effort, fournir des efforts
l'avenir | a le passé | c à l'avenir, d'avenir | n Avenir es el porvenir; futur, más neutro o gramatical.
le hasard | c par hasard, au hasard | n H aspirada: le hasard.
la liberté | f libre, libérer | a la captivité, la contrainte
bientôt | a dans longtemps | s prochainement | c à bientôt
autrefois | s jadis | a de nos jours
actuellement | s en ce moment, à présent | n Es actualmente. «En realidad» es en fait.
absurde | s insensé(e), aberrant(e) | a logique, sensé(e) | f l'absurdité
obsolète | s dépassé(e), périmé(e) | a actuel(le) | f l'obsolescence
précaire | s instable, fragile | a stable | f la précarité | c un emploi précaire
pertinent | s judicieux | a hors de propos | f la pertinence
néanmoins | s toutefois, cependant
toutefois | s néanmoins, cependant
davantage | s plus | a moins | n No va delante de adjetivo: plus intéressant. Davantage de temps, sí.
certes | n Concede antes de oponer: certes… mais.
en revanche | s par contre, à l'inverse
par conséquent | s donc, c'est pourquoi, de ce fait
faute de | n Por falta de: faute de temps. À cause de es por culpa de.
l'angoisse | s l'anxiété | a la sérénité | f angoissé, angoissant
la déception | s la désillusion | a la satisfaction | f décevoir | n No es engaño: eso es la tromperie.
la rancune | s le ressentiment | a le pardon | c garder rancune à, sans rancune | f rancunier
le soulagement | a l'inquiétude | c pousser un soupir de soulagement | f soulager
le mensonge | a la vérité | c dire un mensonge | f mentir, menteur
la guerre | a la paix | c en guerre, faire la guerre à | f guerrier
la loi | c voter une loi, enfreindre la loi | f légal, le législateur
le pouvoir | c le pouvoir d'achat, prendre le pouvoir | f puissant, pouvoir
la grève | c faire grève, se mettre en grève, lancer un appel à la grève | f le gréviste
la manifestation | s la manif (familiar) | f manifester
l'élection | c se présenter à une élection | f élire, l'électeur
la crise | c traverser une crise, une crise de nerfs, la crise économique
la victime | n Siempre femenino, también de un hombre.
l'enquête | c mener une enquête, ouvrir une enquête | f l'enquêteur
le procès | c intenter un procès | n Es el juicio. Un proceso es un processus.
le témoignage | f le témoin, témoigner
le crime | n En francés es sobre todo el asesinato; un delito menor, un délit.
le roman | s la nouvelle (relato corto) | f le romancier, romanesque | n Una novela es un roman; une nouvelle, un relato o una noticia.
la nouvelle | n Es noticia: une bonne nouvelle. Y también relato corto.
le personnage | n De ficción. Una persona real es une personne.
l'écrivain(e) | s l'auteur, l'autrice | f écrire, l'écriture
la publicité / la pub | f publicitaire
la rumeur | s le bruit qui court | c faire courir une rumeur
la recherche | c faire des recherches, à la recherche de | f chercher, le chercheur
la découverte | f découvrir, le découvreur | c faire une découverte
le boulot | s le travail | n Familiar. Métro, boulot, dodo: la rutina.
le truc | s la chose, le machin | n Familiar. También un truco.
le mec | s le type, l'homme | n Familiar. Mon mec: mi novio.
bosser | s travailler | n Familiar.
le fric | s l'argent, le pognon | n Familiar.
moche | s laid(e) | a beau, belle | n Familiar.
marrant(e) | s drôle, rigolo | n Familiar. Se marrer: partirse de risa.
l'enjeu | c un enjeu de taille, au cœur des enjeux | n Lo que está en juego.
le défi | c relever un défi, lancer un défi | f défier
la polémique | s la controverse | c susciter la polémique | f polémiquer
discutable | s contestable | a incontestable
force est de constater que | s il faut bien reconnaître que
bienveillant(e) | a malveillant(e) | f la bienveillance
exigeant(e) | a conciliant(e), indulgent(e) | f l'exigence, exiger
susceptible | n Persona que se ofende. Susceptible de + infinitivo: que puede.
méfiant(e) | a confiant(e) | f la méfiance, se méfier de
débrouillard(e) | s dégourdi(e) | f se débrouiller
lucide | a aveugle, naïf | f la lucidité
le malentendu | s le quiproquo | c dissiper un malentendu
le chômage | a le plein emploi | c être au chômage, le taux de chômage
la croissance | a la récession | c la croissance économique, en pleine croissance | f croître
la concurrence | s la compétition | c faire concurrence à, une concurrence déloyale | f le concurrent
le bénéfice | a la perte | c réaliser des bénéfices, au bénéfice de | f bénéficier de
la hausse / la baisse | c être en hausse, une baisse des prix | f hausser, baisser
la dette | c rembourser une dette, être criblé de dettes | f endetté
la faillite | c faire faillite, déposer le bilan
rentable | a déficitaire | f la rentabilité
le concours | n Oposición o concurso: hay plazas limitadas. L'examen se aprueba con una nota.
le savoir / les connaissances | n Savoir y connaître: savoir nager, connaître une ville.
gaspiller | s dilapider | a économiser | f le gaspillage
les déchets | s les ordures | c trier ses déchets
durable | a éphémère, jetable | f la durabilité, durer
le préjugé | s l'idée reçue | c avoir des préjugés, lutter contre les préjugés
la prévention | c une campagne de prévention | f prévenir | n Prévenir es prevenir y también avisar.
les données (personnelles) | c traiter des données, une base de données
postuler | s poser sa candidature | c postuler à un poste, pour un emploi | f le postulant
les compétences | s les aptitudes, le savoir-faire | f compétent
le patrimoine | c le patrimoine mondial, léguer son patrimoine
le bilan | c dresser le bilan, un bilan de santé | n Balance.
l'atout | s l'avantage, le point fort | a le handicap, la faiblesse | n Viene de las cartas: el triunfo.
le comportement | s la conduite, l'attitude | f se comporter
l'ampleur | s l'étendue | c prendre de l'ampleur, l'ampleur des dégâts
la lacune | s le manque | c combler une lacune | f lacunaire
l'essor (m) | s l'expansion | a le déclin | c en plein essor, prendre son essor
le déclin | a l'essor | f décliner | c être en déclin, sur le déclin
l'engouement (m) | s la passion | a le désintérêt | c un engouement pour
la réticence | s la réserve | a l'empressement | f réticent | c émettre des réticences
la recrudescence | s la reprise | a l'accalmie | c une recrudescence de
le bouleversement | s le chamboulement (familiar) | f bouleverser, bouleversant
la portée | c à la portée de tous, de grande portée | n Alcance. También camada y pentagrama.
dorénavant | s désormais | n A partir de ahora.
voire | n E incluso, para subir un grado: difficile, voire impossible. No es el verbo voir.
de surcroît / qui plus est | s en outre, de plus
à l'instar de | s comme, à l'exemple de
dès lors | s par conséquent, à partir de ce moment | n Dès lors que: puesto que.
s'avérer | s se révéler | n «S'avérer vrai» es redundante; mejor se révéler exact.
préconiser | s recommander, prôner | a déconseiller | f la préconisation
pallier | s remédier à, compenser | n Es directo: pallier un manque, no «pallier à».
étayer | s appuyer | a affaiblir | c étayer une thèse, un argument
engendrer | s provoquer, causer | c engendrer des coûts
atténuer | s adoucir | a aggraver, exacerber | f l'atténuation
entraver | s freiner, gêner | a faciliter | f l'entrave
exacerber | s aviver | a apaiser | f l'exacerbation
corroborer | s confirmer | a infirmer | n Infirmer es desmentir.
élucider | s éclaircir, tirer au clair | f l'élucidation
déceler | s détecter, repérer | n Accent grave ante e muda: il décèle.
quand bien même | n Con condicional: quand bien même il viendrait.
nonobstant | s malgré, en dépit de | n Jurídico; fuera de ahí, suena a broma.
entériner | s ratifier, valider | a rejeter | c entériner une décision
incomber à | n Solo en tercera persona: il vous incombe de décider.
se targuer de | s se vanter de
se prévaloir de | s invoquer, faire valoir | c se prévaloir d'un droit
inéluctable | s inévitable, fatal | a évitable
éphémère | s passager, fugace | a durable, pérenne
pérenne | s durable, permanent | a éphémère | f la pérennité
dérisoire | s insignifiant | a considérable | c une somme dérisoire
fastidieux | s ennuyeux, rébarbatif | a plaisant | n No es fastidioso (molesto), sino pesado y monótono.
exhaustif | s complet | a partiel, sommaire | c une liste exhaustive
désuet | s suranné, démodé | a actuel | f la désuétude | c tomber en désuétude
anodin | s insignifiant | a grave, lourd de sens
néfaste | s nuisible, préjudiciable | a bénéfique
salutaire | s bienfaisant | a néfaste
onéreux | s coûteux | a bon marché | n Formal.
fallacieux | s trompeur, spécieux | a exact, loyal | c un prétexte fallacieux
insidieux | s sournois | a franc | c une question insidieuse
la gageure | s le pari, le défi | n Se pronuncia [gaʒyʁ], con u.
le tollé | c provoquer un tollé, susciter un tollé | s le scandale
le leurre | s l'illusion, le piège | f leurrer, se leurrer
la mainmise | s l'emprise | c avoir la mainmise sur
le paradoxe | f paradoxal, paradoxalement
le dénouement | s l'issue | a l'exposition | f dénouer
l'intrigue (f) | s l'histoire, la trame | n Argumento de una obra. L'argument es una razón.
la conscience | c prendre conscience de, avoir bonne conscience | f conscient | n Une prise de conscience: tomar conciencia.
le deuil | c faire son deuil, porter le deuil | f endeuillé
tirer une conclusion | s conclure, en déduire
faire preuve de | c faire preuve de patience, de courage | s montrer
porter ses fruits | s donner des résultats | a rester sans effet
voir le jour | s naître, être créé
battre son plein | n Estar en pleno apogeo: la fête bat son plein.
tomber des nues | s être stupéfait
noyer le poisson | n Marear la perdiz: embrollar para no contestar.
couper la poire en deux | s faire un compromis
faire chou blanc | s échouer | n No conseguir nada.
`;
const KEY = { s: "syn", a: "ant", c: "col", f: "fam", n: "nota" };
export const FICHAS = Object.fromEntries(T.trim().split("\n").map((l) => { const [fr, ...rest] = l.split(" | "); return [fr, Object.fromEntries(rest.map((x) => [KEY[x[0]], x.slice(2)]))]; }));
