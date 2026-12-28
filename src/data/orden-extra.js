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
