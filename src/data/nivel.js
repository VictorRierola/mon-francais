/** Prueba de nivel: comprensión y uso. La primera opción es la correcta. */
export const NIVEL = {
  A1: [
    { kind: "leer", text: "Le magasin est ouvert du lundi au samedi, de neuf heures à dix-neuf heures.", q: "¿Qué día está cerrada la tienda?", o: ["El domingo", "El lunes", "El sábado", "Ningún día"] },
    { kind: "oir", text: "Bonjour, je voudrais deux croissants et un café, s'il vous plaît.", q: "¿Qué pide?", o: ["Dos cruasanes y un café", "Doce cruasanes", "Dos cafés y un cruasán", "Un té y dos cruasanes"] },
    { kind: "uso", q: "Entras en una panadería. ¿Qué dices primero?", o: ["Bonjour !", "Bonne nuit !", "Au revoir !", "De rien !"] },
  ],
  A2: [
    { kind: "leer", text: "Salut Léa ! Désolé, je ne peux pas venir samedi parce que je travaille. On peut se voir dimanche ? Marc", q: "¿Qué propone Marc?", o: ["Verse el domingo", "Verse el sábado", "Trabajar juntos", "Llamar a Léa el lunes"] },
    { kind: "oir", text: "Hier, j'ai raté le dernier bus, alors je suis rentré à pied sous la pluie.", q: "¿Cómo volvió a casa?", o: ["Andando", "En autobús", "En taxi", "No volvió"] },
    { kind: "uso", q: "Un amigo te cuenta que está enfermo. ¿Qué le dices?", o: ["Repose-toi bien !", "Bon appétit !", "Félicitations !", "Bienvenue !"] },
  ],
  B1: [
    { kind: "leer", text: "Beaucoup de jeunes préfèrent louer une chambre chez l'habitant : c'est moins cher et on se sent moins seul. En revanche, il faut accepter les règles de la maison.", q: "¿Qué inconveniente se menciona?", o: ["Hay que respetar normas ajenas", "Es más caro", "Te sientes solo", "Está lejos"] },
    { kind: "oir", text: "Je serais bien venue avec vous, mais il faut que je finisse ce dossier avant demain matin.", q: "¿Por qué no va?", o: ["Tiene que terminar un trabajo", "No le apetece", "Está enferma", "Sale de viaje mañana"] },
    { kind: "uso", q: "Quieres dar tu opinión con educación en una reunión. ¿Qué dices?", o: ["À mon avis, ce n'est pas la meilleure solution.", "C'est n'importe quoi !", "Je veux pas.", "Tais-toi un peu."] },
  ],
  B2: [
    { kind: "leer", text: "Si le télétravail a séduit les salariés, bon nombre d'entreprises font désormais marche arrière, invoquant la perte de cohésion des équipes.", q: "¿Qué hacen muchas empresas?", o: ["Dan marcha atrás con el teletrabajo", "Amplían el teletrabajo", "Contratan más equipos", "Se mudan de ciudad"] },
    { kind: "oir", text: "Si on m'avait prévenu plus tôt, j'aurais pu m'organiser. Maintenant, c'est trop tard.", q: "¿Qué lamenta?", o: ["Que no le avisaran antes", "Haber llegado tarde", "Haberse organizado mal otra vez", "Haber avisado tarde"] },
    { kind: "uso", q: "¿Cómo terminas una carta formal?", o: ["Je vous prie d'agréer, Madame, mes salutations distinguées.", "Gros bisous", "À plus !", "Salut Madame"] },
  ],
  C1: [
    { kind: "leer", text: "Loin de faire l'unanimité, la réforme se heurte à des réticences que le ministre feint d'ignorer.", q: "¿Qué hace el ministro?", o: ["Finge no ver las reservas", "Desconoce de verdad las reservas", "Retira la reforma", "Logra la unanimidad"] },
    { kind: "oir", text: "Je ne dis pas que son projet manque d'intérêt, mais avouez qu'il est un peu tiré par les cheveux.", q: "¿Qué opina del proyecto?", o: ["Que es algo forzado", "Que no tiene ningún interés", "Que es excelente", "Que trata de peluquería"] },
    { kind: "uso", q: "¿Cuál es la versión más cuidada de «Y a pas de problème»?", o: ["Cela ne pose aucune difficulté.", "Pas de souci.", "T'inquiète.", "Ça roule."] },
  ],
  C2: [
    { kind: "leer", text: "Il eût suffi d'un mot pour que tout s'apaisât ; il se garda bien de le prononcer.", q: "¿Qué ocurrió?", o: ["Calló a propósito la palabra que habría calmado todo", "Dijo la palabra y todo se calmó", "Olvidó la palabra", "Nadie supo qué palabra era"] },
    { kind: "oir", text: "Ah, bravo, c'est du beau travail ! Il ne manquait plus que ça.", q: "¿Qué expresa?", o: ["Enfado, con ironía", "Admiración sincera", "Indiferencia", "Sorpresa agradable"] },
    { kind: "uso", q: "¿Qué frase nombra con precisión un acuerdo secreto e ilegal entre empresas?", o: ["Elles sont accusées de collusion.", "Elles sont accusées de collision.", "Elles sont accusées de conclusion.", "Elles sont accusées de collation."] },
  ],
};
