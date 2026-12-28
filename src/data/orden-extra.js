/** Frases para ordenar, además de las de la app de origen. nivel | español | francés | otra correcta */
const T = `
A1 | Me llamo Ana y soy española. | Je m'appelle Ana et je suis espagnole.
A1 | No me gusta el café. | Je n'aime pas le café.
A1 | ¿A qué hora sale el tren? | À quelle heure part le train ?
A1 | Mi hermana tiene dos hijos. | Ma sœur a deux enfants.
A1 | Hay un banco al lado del hotel. | Il y a une banque à côté de l'hôtel.
A2 | Ayer comimos en un restaurante italiano. | Hier, nous avons mangé dans un restaurant italien. | Nous avons mangé dans un restaurant italien hier.
A2 | No lo he visto esta mañana. | Je ne l'ai pas vu ce matin. | Ce matin, je ne l'ai pas vu.
A2 | Este piso es más caro que el otro. | Cet appartement est plus cher que l'autre.
A2 | Cuando era pequeño vivía en el campo. | Quand j'étais petit, j'habitais à la campagne. | J'habitais à la campagne quand j'étais petit.
A2 | Acabo de hablar con ella. | Je viens de parler avec elle.
B1 | Si tuviera tiempo, aprendería italiano. | Si j'avais le temps, j'apprendrais l'italien. | J'apprendrais l'italien si j'avais le temps.
B1 | Tienes que venir antes de las ocho. | Il faut que tu viennes avant huit heures.
B1 | Es el libro del que te hablé. | C'est le livre dont je t'ai parlé.
B1 | Ella me lo ha explicado todo. | Elle m'a tout expliqué.
B1 | Aunque está cansado, sigue trabajando. | Bien qu'il soit fatigué, il continue à travailler. | Il continue à travailler bien qu'il soit fatigué.
B2 | Si lo hubiera sabido, no habría venido. | Si j'avais su, je ne serais pas venu. | Je ne serais pas venu si j'avais su.
B2 | Es la razón por la que he dimitido. | C'est la raison pour laquelle j'ai démissionné.
B2 | Me han robado la cartera en el metro. | Je me suis fait voler mon portefeuille dans le métro. | Dans le métro, je me suis fait voler mon portefeuille.
B2 | Me dijo que llegaría al día siguiente. | Il m'a dit qu'il arriverait le lendemain.
B2 | En cuanto hayas terminado, llámame. | Dès que tu auras fini, appelle-moi. | Appelle-moi dès que tu auras fini.
C1 | Sean cuales sean sus razones, me niego. | Quelles que soient vos raisons, je refuse. | Je refuse, quelles que soient vos raisons.
C1 | Quizá haya olvidado nuestra cita. | Peut-être a-t-il oublié notre rendez-vous.
C1 | Hay que reconocer que nada ha cambiado. | Force est de constater que rien n'a changé.
C1 | Apenas había salido cuando empezó a llover. | À peine était-il sorti qu'il se mit à pleuvoir.
C2 | ¿Quién lo hubiera creído hace diez años? | Qui l'eût cru il y a dix ans ? | Il y a dix ans, qui l'eût cru ?
C2 | Venido para dos días, se quedó diez años. | Venu pour deux jours, il resta dix ans.
C2 | Lo haré, aunque tenga que pasar la noche en ello. | Je le ferai, dussé-je y passer la nuit. | Dussé-je y passer la nuit, je le ferai.
C2 | No es que sea perezoso, sino que duda. | Non qu'il soit paresseux, mais il hésite.
C2 | Mal que les pese a sus críticos, tuvo éxito. | N'en déplaise à ses critiques, il réussit. | Il réussit, n'en déplaise à ses critiques.
`;
export const ORDEN_EXTRA = T.trim().split("\n").map((l, i) => { const [level, es, a, alt] = l.split(" | "); return { id: `ord-x-${i + 1}`, level, es, a, ...(alt ? { alt: [alt] } : {}) }; });
/** Traducciones que faltaban en las frases de la app de origen. */
export const ORDEN_ES = {
  "ord-b1-01": "Me quedo en casa porque estoy cansado.", "ord-b1-02": "Creo que voy a aprobar.", "ord-b1-03": "Mi hermano me presta a menudo su coche.",
  "ord-b1-04": "Todavía no he terminado mi informe.", "ord-b1-05": "Nunca hay que mentir a los amigos.", "ord-b1-06": "A pesar de la lluvia, los niños juegan fuera.",
};

/** Por qué va cada cosa en su sitio: se lee después de responder. */
const X = `
ord-a1-01 | El momento abre la frase, y el medio de transporte lleva «en»: en bus, en train.
ord-a1-02 | «Le matin» va sin preposición: el artículo ya significa «por la mañana».
ord-a1-03 | Con ciudades se usa «à». El lugar va antes que la compañía.
ord-a1-04 | El adverbio de frecuencia (souvent) va justo detrás del verbo. «Au» es à + le.
ord-a1-05 | El tiempo se dice con «il fait», y «il» no se puede quitar.
ord-a2-01 | Para un plan cercano basta el presente. «Avec des amis» cierra la frase.
ord-a2-02 | «Ne… jamais» rodea el verbo. Tras la negación, «de la viande» pasa a «de viande».
ord-a2-03 | «Pendant» indica la duración y abre la frase, seguido de coma.
ord-a2-04 | El pronombre reflexivo (me) va pegado delante del verbo.
ord-a2-05 | «Faire du sport»: con faire y un deporte va du, de la o de l'.
ord-b1-01 | «Parce que» une la causa, y a continuación va una frase completa con su sujeto.
ord-b1-02 | «Que» es obligatorio después de «je pense», y el sujeto se repite: je pense que je…
ord-b1-03 | «Me» va delante del verbo y el adverbio «souvent», detrás.
ord-b1-04 | En passé composé la negación rodea al auxiliar; «encore» va después de «pas».
ord-b1-05 | «Il ne faut jamais» va seguido de infinitivo. Se miente «à» alguien.
ord-b1-06 | «Malgré» va seguido de un nombre, sin «de».
ord-b2-01 | «Bien que» pide subjuntivo (sois); la frase principal va en futuro.
ord-b2-02 | Con dos pronombres de tercera persona, le/la/les va antes que lui/leur: le lui.
ord-b2-03 | Si + plus-que-parfait, y la consecuencia en conditionnel passé. Nunca condicional detrás de «si».
ord-b2-04 | «Cependant» abre la frase con coma. «Beaucoup de» va sin artículo, y se elide: beaucoup d'employés.
ord-b2-05 | «Personne» va detrás del participio (vu personne), a diferencia de «rien», que va delante.
ord-c1-01 | Tras «dès que», si se habla del futuro, el francés usa futuro, no subjuntivo.
ord-c1-02 | «Il est essentiel que» pide subjuntivo; como la acción es anterior, subjonctif passé: aient confirmé.
ord-c1-03 | El conector abre la frase con coma. Se decide «de» hacer algo.
ord-c1-04 | «Quelle que soit» se escribe separado, concuerda con «décision» y lleva el verbo en subjuntivo.
ord-c1-05 | «Une fois» + nombre + participio resume una frase temporal; el participio concuerda con «analyse».
ord-x-1 | La nacionalidad va sin artículo y con minúscula: je suis espagnole.
ord-x-2 | «N'… pas» rodea el verbo. Con aimer, el artículo no cambia: le café.
ord-x-3 | La pregunta empieza por «à quelle heure», y el verbo puede ir antes que el sujeto.
ord-x-4 | El número va justo delante del nombre, sin artículo.
ord-x-5 | «Il y a» vale para singular y plural. «À côté de» va seguido del lugar.
ord-x-6 | «Manger» se conjuga con avoir. El adjetivo de nacionalidad va detrás del nombre.
ord-x-7 | El pronombre va delante del auxiliar, y la negación rodea a los dos: ne l'ai pas.
ord-x-8 | Comparación: plus + adjetivo + que. «Cet» se usa ante vocal en masculino.
ord-x-9 | Dos situaciones del pasado, las dos en imparfait. «À la campagne» es «en el campo».
ord-x-10 | «Acabar de» es «venir de» + infinitivo.
ord-x-11 | Si + imparfait, y la consecuencia en condicional.
ord-x-12 | «Il faut que» pide subjuntivo: viennes.
ord-x-13 | Se habla «de» algo, y «dont» sustituye a «de» + nombre.
ord-x-14 | «Tout» se coloca entre el auxiliar y el participio.
ord-x-15 | «Bien que» pide subjuntivo aunque el hecho sea real: soit. Se continúa «à» hacer algo.
ord-x-16 | «Venir» va con être, también en el conditionnel passé: je serais venu.
ord-x-17 | Tras una preposición, y con cosas, se usa lequel concordado: la raison pour laquelle.
ord-x-18 | «Se faire» + infinitivo cuenta algo que te hacen. «Fait» no cambia nunca aquí.
ord-x-19 | En estilo indirecto pasado, el futuro pasa a condicional y «demain» a «le lendemain».
ord-x-20 | Para una acción futura ya terminada, futur antérieur: tu auras fini.
ord-x-21 | «Quelles que soient» concuerda con «raisons» y lleva subjuntivo.
ord-x-22 | «Peut-être» al principio pide inversión; la «t» entre a e il evita el choque de vocales.
ord-x-23 | «Force est de» + infinitivo es una fórmula fija, sin artículo ni sujeto.
ord-x-24 | «À peine» al principio provoca inversión, y la segunda parte empieza con «que».
ord-x-25 | «Eût cru» es el conditionnel passé de forma literaria: vale por «aurait cru».
ord-x-26 | El participio inicial se refiere al sujeto (il). El relato sigue en passé simple.
ord-x-27 | «Dussé-je» es devoir en subjuntivo imperfecto con inversión: «aunque tenga que».
ord-x-28 | «Non que» descarta una causa y pide subjuntivo; la causa real llega con «mais».
ord-x-29 | «N'en déplaise à» es una fórmula fija: «mal que le pese a».
`;
export const ORDEN_X = Object.fromEntries(X.trim().split("\n").map((l) => l.split(" | ")));
