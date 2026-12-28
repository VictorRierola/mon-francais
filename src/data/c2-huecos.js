/** Textos con huecos C2, escritos para esta app. Primera opción: la correcta. */
const g = (x, ...options) => ({ options, explanation: x });
const h = (id, title, tema, text, ...gaps) => ({ id: "c2h-" + id, level: "C2", title, tema, text, gaps });
export const C2_HUECOS = [
  h("modos", "Une promesse", "Modos y tiempos literarios", "Il avait juré qu'il reviendrait, {0} traverser la mer à la nage. Personne ne l'avait cru, bien que sa mère {1} toujours une assiette de plus. Le jour où il poussa la porte, elle ne dit rien. À peine {2} les yeux de sa soupe. Il eût fallu qu'il {3} pour qu'elle lui pardonnât tout à fait.",
    g("Dût-il: aunque tuviera que. Imperfecto de subjuntivo invertido con valor concesivo.", "dût-il", "dut-il", "devait-il", "doit-il"),
    g("Bien que pide subjuntivo; en registro literario, imperfecto: mît.", "mît", "mit", "mettrait", "mettait"),
    g("Tras à peine, inversión; passé simple para el hecho.", "leva-t-elle", "elle leva", "levait-elle que", "eût-elle levé"),
    g("Il eût fallu que pide subjuntivo: s'excusât.", "s'excusât", "s'excusa", "s'excuserait", "s'excuse-t-il")),
  h("matices", "Portrait d'un ministre", "Palabras exactas", "On le dit autoritaire ; il est tout au plus {0}. Il ne ment pas, il {1} : tel détail gênant attendra la fin de l'entretien. Ses collaborateurs louent sa mémoire, qu'ils {2} tout bas, car il n'oublie aucun affront. Quant à ses adversaires, ils lui reconnaissent un talent rare, celui de {3} une défaite en stratégie.",
    g("Cassant: tajante en el trato. Es menos que autoritaire, como pide tout au plus.", "cassant", "tyrannique", "despotique", "cassé"),
    g("Éluder: esquivar. Contrasta con mentir.", "élude", "illude", "invente", "calomnie"),
    g("Redouter: temer. Tout bas contrasta con louer.", "redoutent", "redoublent", "admirent", "ignorent"),
    g("Travestir en: disfrazar de.", "travestir", "traverser", "traduire", "investir")),
  h("conectores", "La ville et l'arbre", "Conectores y lógica fina", "Planter des arbres en ville ne se discute plus. {0} faut-il savoir lesquels. {1} l'on choisisse des espèces trop gourmandes en eau, et le remède devient un mal. Les services techniques le savent, {2} ils préfèrent souvent l'effet immédiat. {3} de penser à vingt ans, on inaugure à vingt jours.",
    g("Encore + inversión: ahora bien, hace falta.", "Encore", "Toujours", "Même", "Pourtant"),
    g("Que + subjuntivo al principio: basta con que.", "Que", "Si", "Quand", "Dès"),
    g("Ante una frase completa en indicativo, mais. Malgré pide un nombre y bien que, subjuntivo.", "mais", "malgré", "or que", "bien que"),
    g("Au lieu de: en vez de.", "Au lieu", "Faute", "Afin", "À moins")),
  h("expresiones", "Fin de réunion", "Expresiones fijas", "La directrice n'y est pas allée par quatre {0} : le projet est abandonné. Paul, qui avait mis tout son {1} dans la présentation, est tombé des {2}. Les autres ont fait contre mauvaise fortune bon {3}. Personne, en tout cas, n'a voulu porter le {4}.",
    g("Ne pas y aller par quatre chemins: no andarse con rodeos.", "chemins", "routes", "rues", "coins"),
    g("Mettre tout son cœur dans quelque chose: poner todo el empeño.", "cœur", "corps", "courage", "sang"),
    g("Tomber des nues: quedarse atónito. Nues son nubes, en francés antiguo.", "nues", "nuages", "lunes", "nuées"),
    g("Faire contre mauvaise fortune bon cœur: poner al mal tiempo buena cara.", "cœur", "visage", "temps", "accueil"),
    g("Porter le chapeau: cargar con la culpa.", "chapeau", "manteau", "drapeau", "bonnet")),
];
