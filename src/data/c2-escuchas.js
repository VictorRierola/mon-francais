/** Escuchas C2, escritas para esta app. l: [quién, francés, español]; q: [pregunta, correcta, mal, mal, mal, por qué] */
const E = (id, type, title, context, lines, q) => ({ id: "c2e-" + id, level: "C2", type, title, context, lines, questions: q.map(([q, a, b, c, d, x]) => ({ q, o: [a, b, c, d], x })) });
export const C2_ESCUCHAS = [
  E("critique", "Debate", "Deux critiques et un film", "Dos críticos comentan en la radio la última película de un director consagrado.", [
    ["Journaliste", "Alors, Hélène, ce film : chef-d'œuvre ou pétard mouillé ?", "Entonces, Hélène, esta película: ¿obra maestra o fiasco?"],
    ["Hélène", "Ni l'un ni l'autre. C'est un film qui se regarde filmer. Tout y est beau, et rien n'y respire.", "Ni una cosa ni la otra. Es una película que se mira a sí misma. Todo es hermoso y nada respira."],
    ["Bertrand", "Vous avez la dent dure ! On lui reproche de soigner ses plans, maintenant ?", "¡Qué dura es usted! ¿Ahora le reprochamos que cuide los planos?"],
    ["Hélène", "Je lui reproche de ne soigner que cela. Au bout d'une heure, je connaissais le papier peint mieux que les personnages.", "Le reprocho que cuide solo eso. Al cabo de una hora conocía mejor el papel pintado que a los personajes."],
    ["Bertrand", "C'est justement le sujet : des gens qui disparaissent dans leur décor. Vous prenez pour un défaut ce qui est un parti pris.", "Ese es precisamente el tema: gente que desaparece en su decorado. Usted toma por un defecto lo que es una decisión deliberada."],
    ["Hélène", "Admettons. Mais un parti pris qui ennuie reste ennuyeux.", "Admitámoslo. Pero una decisión deliberada que aburre sigue siendo aburrida."],
    ["Bertrand", "Là, je vous l'accorde, il aurait gagné à couper vingt minutes.", "Ahí se lo concedo: habría ganado con veinte minutos menos."],
  ], [
    ["¿Qué quiere decir Hélène con «un film qui se regarde filmer»?", "Que es pretenciosa, pendiente de su propia belleza", "Que trata de un rodaje", "Que se ve muy bien", "Que se filmó dos veces", "Calca s'écouter parler: escucharse al hablar."],
    ["«Avoir la dent dure» es…", "ser severo en la crítica", "tener buen apetito", "estar enfadado", "hablar mal francés", "Es una expresión fija."],
    ["¿Cómo defiende Bertrand la película?", "Diciendo que la frialdad es intencionada", "Diciendo que es divertida", "Alabando a los actores", "Criticando a Hélène por no haberla visto", "Un parti pris es una elección asumida."],
    ["¿En qué coinciden al final?", "En que es demasiado larga", "En que es una obra maestra", "En que los decorados fallan", "En nada", "«Il aurait gagné à couper vingt minutes»."],
  ]),
  E("tribunal", "Entrevista", "Une avocate raconte", "Una abogada penalista habla de su oficio en un pódcast.", [
    ["Journaliste", "On vous demande souvent comment vous pouvez défendre un coupable.", "Le preguntan a menudo cómo puede defender a un culpable."],
    ["Avocate", "Presque à chaque dîner. Je réponds que je ne défends pas un acte, je défends quelqu'un. La nuance paraît mince ; toute la justice tient dedans.", "En casi todas las cenas. Contesto que no defiendo un acto, defiendo a alguien. El matiz parece pequeño; toda la justicia cabe dentro."],
    ["Journaliste", "Et quand vous savez que votre client ment ?", "¿Y cuando sabe que su cliente miente?"],
    ["Avocate", "Savoir, c'est un grand mot. Je doute, et c'est mon métier de faire en sorte que ce doute soit entendu. Le procureur, lui, est payé pour n'en avoir aucun.", "Saber es mucho decir. Dudo, y mi oficio es conseguir que se escuche esa duda. Al fiscal, en cambio, le pagan por no tener ninguna."],
    ["Journaliste", "Vous est-il arrivé de gagner et de le regretter ?", "¿Le ha ocurrido ganar y lamentarlo?"],
    ["Avocate", "Une fois. J'ai obtenu l'acquittement, et la mère de la victime m'a remerciée d'avoir été polie. Je n'ai pas dormi de la semaine. Mais j'aurais plaidé de même.", "Una vez. Conseguí la absolución, y la madre de la víctima me dio las gracias por haber sido educada. No dormí en toda la semana. Pero habría defendido el caso igual."],
  ], [
    ["¿Qué distinción establece la abogada?", "Entre el acto y la persona", "Entre jueces y fiscales", "Entre culpables ricos y pobres", "Entre mentir y callar", "«Je ne défends pas un acte, je défends quelqu'un»."],
    ["«Savoir, c'est un grand mot» indica que…", "no puede afirmar tanto", "sabe muchísimo", "saber es una palabra larga", "no quiere contestar", "C'est un grand mot: es mucho decir."],
    ["¿Cómo habla del fiscal?", "Con ironía", "Con miedo", "Con admiración sincera", "Con indiferencia", "«Payé pour n'en avoir aucun»."],
    ["¿Qué siente por aquel caso?", "Malestar, pero sin renegar de su trabajo", "Orgullo sin sombras", "Arrepentimiento total", "Ganas de dejar el oficio", "«J'aurais plaidé de même»: haría lo mismo."],
  ]),
  E("diner", "Diálogo", "Un dîner qui dérape", "Cena familiar. Lo que se dice y lo que se quiere decir no coinciden.", [
    ["Belle-mère", "Ton gratin est très… original, ma chérie.", "Tu gratinado es muy… original, querida."],
    ["Camille", "Merci, c'est votre recette. Je l'ai suivie à la lettre.", "Gracias, es su receta. La he seguido al pie de la letra."],
    ["Belle-mère", "Ah ? Alors ce doit être le four. Le mien a toujours été parfait.", "¿Ah, sí? Entonces debe de ser el horno. El mío siempre ha sido perfecto."],
    ["Julien", "Bon, qui veut encore du vin ? Personne ? Moi, si.", "Bueno, ¿quién quiere más vino? ¿Nadie? Yo sí."],
    ["Belle-mère", "Julien, tu as maigri. On te nourrit, au moins ?", "Julien, has adelgazado. ¿Te dan de comer, al menos?"],
    ["Camille", "Il se nourrit tout seul, figurez-vous. Il a même appris à se servir d'une casserole.", "Se alimenta solo, fíjese. Hasta ha aprendido a usar una cacerola."],
    ["Belle-mère", "Comme quoi, tout arrive. Je reprendrais bien un peu de gratin, tiens.", "Hay que ver, todo llega. Pues repetiría un poco de gratinado, mira."],
  ], [
    ["«Original», dicho por la suegra, significa…", "que no le gusta", "que es muy creativo", "que es el plato auténtico", "que está caliente", "La pausa delata el eufemismo."],
    ["¿Cómo contraataca Camille?", "Recordando que la receta es de la suegra", "Pidiendo perdón", "Retirando el plato", "Culpando a Julien", "«C'est votre recette»: el defecto sería suyo."],
    ["¿Qué intenta Julien con el vino?", "Desviar la tensión", "Emborrachar a su madre", "Celebrar algo", "Criticar la cena", "Cambia de tema en el momento justo."],
    ["¿Qué expresa la última frase de la suegra?", "Una tregua sin admitirlo", "Una nueva burla", "Que se marcha", "Que tiene prisa", "Repetir plato equivale a una disculpa indirecta."],
  ]),
  E("chronique", "Monólogo", "La minute de mauvaise foi", "Columna de humor de una emisora: el cronista defiende lo indefendible.", [
    ["Chroniqueur", "Mesdames, messieurs, je voudrais ce matin prendre la défense d'une minorité opprimée : les gens en retard.", "Señoras y señores, esta mañana quisiera salir en defensa de una minoría oprimida: la gente que llega tarde."],
    ["Chroniqueur", "On nous dit égoïstes. C'est tout le contraire ! Par qui les ponctuels se sentiraient-ils supérieurs, si nous n'étions pas là ?", "Nos llaman egoístas. ¡Todo lo contrario! ¿Ante quién se sentirían superiores los puntuales si no existiéramos?"],
    ["Chroniqueur", "Le ponctuel arrive à l'heure, et que fait-il ? Il attend. Avouez que ce n'est pas une vie.", "El puntual llega a la hora, ¿y qué hace? Espera. Reconozcan que eso no es vida."],
    ["Chroniqueur", "Nous, en revanche, nous offrons à nos amis vingt minutes de liberté. Ils lisent, ils rêvent, ils nous maudissent : bref, ils vivent.", "Nosotros, en cambio, regalamos a nuestros amigos veinte minutos de libertad. Leen, sueñan, nos maldicen: en una palabra, viven."],
    ["Chroniqueur", "Je conclurais bien, mais on me fait signe que j'ai dépassé mon temps. Vous m'en voyez ravi.", "Me gustaría concluir, pero me hacen señas de que me he pasado de tiempo. No saben cuánto me alegro."],
  ], [
    ["¿Qué es «la mauvaise foi» aquí?", "Defender a sabiendas un argumento falso, por humor", "Una creencia religiosa", "La falta de fe en la gente", "Una mentira grave", "El título avisa del juego."],
    ["¿Cuál es el argumento sobre los puntuales?", "Que necesitan a los impuntuales para sentirse superiores", "Que son más felices", "Que mienten", "Que llegan siempre los últimos", "Pregunta retórica del segundo turno."],
    ["¿Por qué termina diciendo «vous m'en voyez ravi»?", "Porque pasarse de tiempo confirma su tesis", "Porque está cansado", "Porque odia la radio", "Porque ha llegado un invitado", "Él mismo ha sido impuntual."],
    ["¿Qué registro usa?", "Cuidado, con solemnidad fingida", "Vulgar", "Administrativo", "Infantil", "La solemnidad aplicada a un tema mínimo crea el humor."],
  ]),
  E("negociation", "Diálogo", "Entre les lignes d'un contrat", "Una autora y su editor negocian el título y el plazo de un libro.", [
    ["Éditeur", "Votre manuscrit est remarquable. Il ne lui manque presque rien.", "Su manuscrito es extraordinario. No le falta casi nada."],
    ["Autrice", "« Presque » : je vous écoute.", "«Casi»: lo escucho."],
    ["Éditeur", "Le titre, peut-être. « Considérations sur la poussière », ce n'est pas très vendeur.", "El título, quizá. «Consideraciones sobre el polvo» no es muy comercial."],
    ["Autrice", "Il n'a pas vocation à l'être. Mais je ne suis pas butée : que proposez-vous ?", "No tiene por qué serlo. Pero no soy terca: ¿qué propone?"],
    ["Éditeur", "« Ce que la poussière sait de nous ». Même idée, un peu plus d'air.", "«Lo que el polvo sabe de nosotros». La misma idea, con un poco más de aire."],
    ["Autrice", "J'avoue que c'est mieux, et que cela m'agace. En contrepartie, je garde le dernier chapitre tel quel.", "Reconozco que es mejor, y que me fastidia. A cambio, conservo el último capítulo tal cual."],
    ["Éditeur", "Marché conclu. À une virgule près, si vous le permettez.", "Trato hecho. Salvo una coma, si me lo permite."],
  ], [
    ["¿Por qué la autora repite «presque»?", "Ha percibido la reserva tras el elogio", "No ha oído bien", "No conoce la palabra", "Quiere corregir su francés", "El elogio anunciaba una crítica."],
    ["«Je ne suis pas butée» quiere decir…", "no soy terca", "no soy tonta", "no estoy acabada", "no tengo prisa", "Buté: obstinado."],
    ["¿Qué obtiene la autora a cambio?", "Que no se toque el final", "Más dinero", "Más tiempo", "Cambiar de editor", "«Je garde le dernier chapitre tel quel»."],
    ["¿Cómo cierra el editor?", "Con una broma: aún quiere tocar una coma", "Anulando el acuerdo", "Exigiendo reescribir el libro", "Con una amenaza", "À une virgule près: salvo por una coma."],
  ]),
  E("conference", "Conferencia", "Ce que disent les ruines", "Fragmento de una conferencia de una historiadora.", [
    ["Conférencière", "Nous visitons les ruines comme on lit une lettre ouverte par erreur : avec curiosité, et un peu de gêne.", "Visitamos las ruinas como quien lee una carta abierta por error: con curiosidad y algo de pudor."],
    ["Conférencière", "Nous croyons y voir le passé. Or ce que nous voyons, c'est le résultat d'un tri : ce que le feu, les guerres et surtout les restaurateurs ont bien voulu laisser.", "Creemos ver en ellas el pasado. Pero lo que vemos es el resultado de una selección: lo que el fuego, las guerras y sobre todo los restauradores han tenido a bien dejar."],
    ["Conférencière", "Tel château que l'on dit médiéval doit ses tours au dix-neuvième siècle, lequel rêvait d'un Moyen Âge plus médiéval que nature.", "Ese castillo que llaman medieval debe sus torres al siglo XIX, que soñaba con una Edad Media más medieval que la real."],
    ["Conférencière", "Faut-il crier à l'imposture ? Je ne le crois pas. Une restauration est aussi un document : elle nous renseigne, non sur l'époque qu'elle prétend montrer, mais sur celle qui l'a faite.", "¿Hay que clamar contra la impostura? No lo creo. Una restauración es también un documento: nos informa, no sobre la época que pretende mostrar, sino sobre la que la hizo."],
    ["Conférencière", "Et je me demande, en regardant nos vitrines, ce que l'on y lira de nous dans deux siècles.", "Y me pregunto, al mirar nuestras vitrinas, qué se leerá en ellas de nosotros dentro de dos siglos."],
  ], [
    ["¿Qué vemos realmente en unas ruinas, según ella?", "Lo que otros han seleccionado y dejado", "El pasado intacto", "Falsificaciones sin valor", "Solo piedras", "«Le résultat d'un tri»."],
    ["«Plus médiéval que nature» sugiere…", "una Edad Media idealizada y exagerada", "una Edad Media fiel", "una naturaleza salvaje", "una época anterior", "Calca plus vrai que nature."],
    ["¿Qué valor da a las restauraciones?", "Son testimonio de la época que las hizo", "Ninguno: engañan", "Solo económico", "El de copias exactas", "«Elle nous renseigne… sur celle qui l'a faite»."],
    ["¿Con qué efecto termina?", "Aplica la reflexión al presente", "Resume los datos", "Critica al público", "Anuncia otra conferencia", "Pregunta qué se leerá de nosotros."],
  ]),
];
