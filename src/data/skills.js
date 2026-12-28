/** Habilidades que la app mide. Cada módulo de la ruta apunta a una de ellas. */
const S = (id, label, levels) => ({ id, label, levels: levels.split(" ") });
export const SKILL_TAXONOMY = {
  frase: { label: "Artículos, nombres y adjetivos", skills: [
    S("articulos", "Artículos", "A1"), S("genero-numero", "Género y plural", "A1"), S("posesivos-demostrativos", "Posesivos y demostrativos", "A1 A2"),
    S("adjetivos", "Adjetivos", "A1 A2"), S("comparativos", "Comparativos y superlativos", "A2"), S("cantidades", "Números y cantidades", "A1 A2"), S("indefinidos", "Indefinidos", "B1")] },
  verbos: { label: "Verbos", skills: [
    S("etre-avoir", "Être y avoir", "A1"), S("presente", "Presente", "A1"), S("reflexivos", "Verbos pronominales", "A1"), S("passe-compose", "Passé composé", "A2 B1"),
    S("imparfait", "Imparfait", "A2 B1"), S("futuro", "Futuro", "A1 A2 B2"), S("imperativo", "Imperativo", "A2 B1"), S("pluscuamperfecto", "Plus-que-parfait", "B1"),
    S("condicional", "Condicional e hipótesis", "B1 B2"), S("subjuntivo", "Subjuntivo", "B1 B2"), S("participios", "Gérondif y participios", "B1 B2"), S("tiempos-literarios", "Tiempos literarios", "C1 C2")] },
  sintaxis: { label: "Construir la frase", skills: [
    S("negacion", "Negación", "A1 A2"), S("preguntas", "Preguntas", "A1 A2"), S("preposiciones", "Preposiciones", "A1 A2 B2"), S("pronombres-objeto", "Pronombres de objeto", "A2 B1 B2"),
    S("y-en", "Los pronombres y, en", "A2 B1"), S("relativos", "Pronombres relativos", "A2 B1 B2"), S("tiempo-frecuencia", "Tiempo y frecuencia", "A2"), S("conectores", "Conectores", "A2 B1 B2 C1"),
    S("estilo-indirecto", "Estilo indirecto", "B1 B2"), S("pasiva", "Voz pasiva", "B1 B2"), S("enfasis", "Poner el énfasis", "B2 C1"), S("sintaxis", "Sintaxis avanzada", "C1 C2")] },
  lexico: { label: "Palabras y registro", skills: [
    S("lexico-tematico", "Vocabulario por temas", "A1 A2 B1 B2 C1 C2"), S("falsos-amigos", "Falsos amigos", "A2 B1"), S("expresiones", "Expresiones idiomáticas", "B2 C1 C2"), S("colocaciones", "Colocaciones", "B2 C1"),
    S("registro", "Registro formal y familiar", "A1 B2 C1"), S("matices", "Matices de significado", "C1 C2"), S("nominalizacion", "Nominalización", "B2 C1")] },
  sonido: { label: "Pronunciación y ortografía", skills: [
    S("sonidos", "Sonidos del francés", "A1"), S("enlace", "Liaison, enlace y ritmo", "A2 B1"), S("ortografia", "Ortografía y acentos", "A1 A2")] },
  uso: { label: "Comprender y expresarse", skills: [
    S("informacion", "Encontrar información", "A1 A2 B1 B2 C1 C2"), S("interaccion", "Conversar", "A1 A2 B1 B2"), S("escritura", "Escribir textos", "A2 B1 B2 C1 C2"), S("argumentacion", "Argumentar", "B1 B2 C1 C2"),
    S("expresion-oral", "Hablar en público", "B1 B2 C1 C2"), S("lectura-critica", "Leer entre líneas", "C1 C2")] },
};
export const ALL_SKILLS = Object.values(SKILL_TAXONOMY).flatMap((g) => g.skills);
export const SKILL_BY_ID = Object.fromEntries(ALL_SKILLS.map((s) => [s.id, s]));
export const TEMA_TO_SKILL = {
  "Artículos definidos e indefinidos": "articulos", "Artículos partitivos": "articulos", "Passé composé": "passe-compose", "Passé composé vs imparfait": "imparfait", "Subjonctif présent": "subjuntivo",
  "Pronombres COD / COI": "pronombres-objeto", "Pronombres y / en": "y-en", "Comparativos y superlativos": "comparativos", "Negación": "negacion", "Preposiciones à / en + países y ciudades": "preposiciones",
  "Pronombres relativos": "relativos", "Futuro simple y condicional": "futuro", "Frases condicionales con si": "condicional", "Accord du participe passé": "passe-compose", "Registro formal y conectores": "registro",
  "Adjetivos: posición simple": "adjetivos", "Depuis / pendant / il y a": "tiempo-frecuencia", "Imperativo": "imperativo", "Gérondif": "participios", "Adjetivos: posición y significado": "adjetivos",
  "Conectores lógicos": "conectores", "Plus-que-parfait": "pluscuamperfecto", "Voz pasiva": "pasiva", "Subjuntivo pasado": "subjuntivo", "Estilo indirecto": "estilo-indirecto", "Futuro anterior": "futuro",
  "Nominalización y registro académico": "nominalizacion", "Matices de vocabulario": "matices", "Conectores de alto nivel": "conectores",
};
