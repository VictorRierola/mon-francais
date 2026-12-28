/* Datos de los exámenes. Consultados el 28 de diciembre de 2026 en las páginas indicadas en SOURCE.
   DELF/DALF: el reglamento detallado está en los manuales del candidato de FEI; las duraciones se contrastaron además con centros y guías de 2026. */
export const CHECKED = "28 de diciembre de 2026";
const FEI = "France Éducation international", CCI = "Le français des affaires (CCI Paris Île-de-France)", T = "https://www.lefrancaisdesaffaires.fr/candidat/test-evaluation-francais/";
export const SOURCE = {
  delf: { org: FEI, title: "DELF tout public", url: "https://www.france-education-international.fr/diplome/delf-tout-public" },
  delfb2: { org: FEI, title: "DELF B2, épreuves et notes", url: "https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b2" },
  dalf: { org: FEI, title: "DALF", url: "https://www.france-education-international.fr/diplome/dalf" },
  tcf: { org: FEI, title: "TCF tout public", url: "https://www.france-education-international.fr/test/tcf-tout-public" },
  tef: { org: CCI, title: "Le TEF", url: T },
  tefca: { org: CCI, title: "TEF Canada", url: `${T}tef-canada/presentation/` },
  tefet: { org: CCI, title: "TEF Études", url: `${T}tef-etudes/presentation/` },
  tefirn: { org: CCI, title: "TEF IRN", url: `${T}tef-irn/presentation/` },
  tefqc: { org: CCI, title: "TEF Québec", url: `${T}tef-quebec/presentation/` },
  cecr: { org: "Consejo de Europa", title: "Marco Común Europeo de Referencia", url: "https://www.coe.int/fr/web/common-european-framework-reference-languages" },
};
/** Fuentes para estudiar y consultar dudas de lengua. */
export const STUDY = [
  ["TV5MONDE, Apprendre le français", "Vídeos con ejercicios, de A1 a B2", "https://apprendre.tv5monde.com/fr"],
  ["RFI, Français facile", "Noticias lentas con transcripción", "https://francaisfacile.rfi.fr/fr/"],
  ["Le Robert, Dico en ligne", "Diccionario de definiciones y sinónimos", "https://dictionnaire.lerobert.com/"],
  ["Larousse", "Diccionario francés y francés-español", "https://www.larousse.fr/dictionnaires/francais-espagnol"],
  ["Académie française, Dire, ne pas dire", "Notas sobre usos discutidos", "https://www.academie-francaise.fr/dire-ne-pas-dire"],
];
/** DELF y DALF: parte, duración, qué se hace. */
export const DIPLOMAS = {
  A1: { total: "1 h 20", oral: "De 5 a 7 min, más 10 de preparación", parts: [["Comprensión oral", "Unos 20 min", "Documentos muy cortos de la vida diaria"], ["Comprensión escrita", "30 min", "Mensajes, carteles y anuncios sencillos"], ["Producción escrita", "30 min", "Un formulario y un mensaje corto, de unas 40 palabras"], ["Producción oral", "De 5 a 7 min", "Entrevista, intercambio de información y diálogo simulado"]] },
  A2: { total: "1 h 40", oral: "De 6 a 8 min, más 10 de preparación", parts: [["Comprensión oral", "Unos 25 min", "Cuatro ejercicios con grabaciones cortas"], ["Comprensión escrita", "30 min", "Cuatro ejercicios: carteles, correo, instrucciones y artículo breve"], ["Producción escrita", "45 min", "Dos textos cortos de 60 palabras como mínimo"], ["Producción oral", "De 6 a 8 min", "Entrevista, monólogo y ejercicio de interacción"]] },
  B1: { total: "1 h 55", oral: "Unos 15 min, más 10 de preparación", parts: [["Comprensión oral", "Unos 25 min", "Conversación, programa y reportaje"], ["Comprensión escrita", "45 min", "Buscar información y analizar un texto"], ["Producción escrita", "45 min", "Una opinión sobre un tema general, de 160 palabras como mínimo"], ["Producción oral", "Unos 15 min", "Entrevista, interacción y opinión a partir de un documento"]] },
  B2: { total: "2 h 30", oral: "Unos 20 min, más 30 de preparación", parts: [["Comprensión oral", "Unos 30 min", "Entrevistas, noticias y exposiciones"], ["Comprensión escrita", "1 h", "Un texto informativo y uno argumentativo"], ["Producción escrita", "1 h", "Un texto argumentado de 250 palabras como mínimo"], ["Producción oral", "Unos 20 min", "Defender un punto de vista y debatir"]] },
  C1: { total: "4 h", oral: "Unos 30 min, más 1 h de preparación", parts: [["Comprensión oral", "Unos 40 min", "Un documento largo, dos veces, y varios cortos, una vez"], ["Comprensión escrita", "50 min", "Un texto de ideas de unas 1.000 palabras"], ["Producción escrita", "2 h 30", "Síntesis de unas 220 palabras y ensayo de 250 como mínimo"], ["Producción oral", "Unos 30 min", "Exposición a partir de documentos y debate"]] },
  C2: { total: "3 h 30", oral: "Unos 30 min, más 1 h de preparación", parts: [["Comprensión y producción orales", "Unos 30 min", "Resumir un documento de unos 15 minutos, desarrollar un problema y debatir"], ["Comprensión y producción escritas", "3 h 30", "Un texto estructurado de 700 palabras como mínimo a partir de un dosier de unas 2.000"]] },
};
export const DIPLOMA_OF = (l) => (l === "C1" || l === "C2" ? "DALF" : "DELF");
export const RULE = { four: "Cada una de las cuatro partes vale 25 puntos. Se aprueba con 50 de 100 y un mínimo de 5 de 25 en cada parte.", two: "Hay dos partes de 50 puntos. Se aprueba con 50 de 100 y un mínimo de 10 de 50 en cada una." };
export const TCF = [["Comprensión oral", "25 min", "29 preguntas. Cada grabación suena una sola vez"], ["Estructuras de la lengua", "15 min", "18 preguntas de gramática y léxico"], ["Comprensión escrita", "45 min", "29 preguntas"], ["Expresión escrita, opcional", "60 min", "Mensaje (60 a 120 palabras), artículo o carta (120 a 150) y comparación de dos opiniones (120 a 180)"], ["Expresión oral, opcional", "12 min", "Entrevista, pedir información con 2 min de preparación y opinión"]];
export const TEF_TYPES = [
  ["TEF Canada", "Inmigración y ciudadanía en Canadá", "Lectura 40 preguntas en 1 h, escucha 40 en 40 min, escritura 1 h, oral 15 min", ["tefca"]],
  ["TEF Études", "Estudiar en Francia u otro país francófono", "Hasta cinco partes, según lo que pida el centro", ["tefet"]],
  ["TEF IRN", "Residencia y nacionalidad francesa, hasta B2", "Lectura 20 preguntas en 30 min, escucha 20 en 20 min, escritura 30 min, oral 10 min", ["tefirn"]],
  ["TEF Québec", "Inmigración en Quebec", "De una a cuatro partes, según el programa", ["tefqc"]],
];
export const TEF_TASKS = [["Escritura A", "25 min", "Continuar un artículo, 80 palabras como mínimo"], ["Escritura B", "35 min", "Argumentar una opinión en una carta, 200 palabras como mínimo"], ["Oral A", "5 min", "Conseguir información por teléfono"], ["Oral B", "10 min", "Convencer a un amigo"]];
export const COMPARE = [
  ["Qué certifica", "Un nivel concreto que eliges tú", "El nivel que tienes el día del test"],
  ["Resultado", "Aprobado o suspenso", "Puntuación y nivel de A1 a C2"],
  ["Validez", "Para toda la vida", "2 años"],
  ["Cuándo conviene", "Quieres un título para siempre y conoces tu nivel", "Necesitas demostrar un nivel pronto, para un trámite"],
];
/** Criterios de autoevaluación, con palabras nuestras, cercanos a los que publican los exámenes. */
export const CRITERIA = {
  escrita: [["Cumplo la tarea", "He respondido a todos los puntos, con el tipo de texto y la extensión pedidos."], ["Se sigue bien", "Los párrafos tienen un orden y los conectores unen las ideas."], ["Vocabulario", "Uso palabras precisas y no repito siempre las mismas."], ["Gramática", "He revisado concordancias, tiempos y pronombres."], ["Registro y ortografía", "El trato (tu o vous) no cambia y los acentos están puestos."]],
  oral: [["Cumplo la tarea", "He tratado todos los puntos y he usado bien el tiempo."], ["Fluidez", "Hablo sin pausas largas y sé reformular cuando me falta una palabra."], ["Vocabulario", "Uso palabras del tema, no solo palabras generales."], ["Gramática", "Los tiempos y las concordancias son casi siempre correctos."], ["Pronunciación", "Se distinguen las nasales, la u de la ou, y hago los enlaces básicos."]],
};
export const STRATEGY = {
  lectura: ["Lectura", ["Lee las preguntas antes que el texto y subraya la palabra clave de cada una.", "Las preguntas suelen seguir el orden del texto.", "Desconfía de la opción que repite palabras exactas: a menudo es la trampa. La correcta suele decirlo de otra manera.", "En B2 y C1, separa lo que piensa el autor de lo que cita de otros."]],
  escucha: ["Escucha", ["Aprovecha la pausa inicial para leer las preguntas y prever el vocabulario.", "Primera escucha: quién habla, dónde y para qué. Segunda: cifras, horas y razones.", "Si te pierdes, salta a la pregunta siguiente. Quedarte atrás cuesta dos respuestas.", "En el TCF cada grabación suena una vez: acostúmbrate a responder a la primera."]],
  escritura: ["Escritura", ["Reserva cinco minutos para el plan y cinco para revisar.", "Cuenta las palabras: si no llegas al mínimo, pierdes puntos.", "Marca los párrafos con tout d'abord, ensuite, enfin u otros más variados.", "Repasa en este orden: verbos, concordancias, acentos."]],
  habla: ["Habla", ["Anota ideas, no frases enteras: leer en voz alta se nota.", "Empieza por el plan: Je parlerai d'abord de…, puis de…", "Si no entiendes, pídelo: Pourriez-vous répéter, s'il vous plaît ?", "En el debate, reconoce el argumento contrario antes de responder: Certes…, mais…"]],
};
