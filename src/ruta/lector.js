/** Lee los módulos escritos en ./data/*.js. Una línea, un dato:
 *  @@ id              empieza un módulo          t título · g objetivo
 *  s habilidad        que recibe las respuestas  c categorías; de vocabulario   v verbos;   p palabra = traducción; …
 *  # subtítulo        después: texto, |= cabecera | de la tabla, | fila | de la tabla, > francés = español
 *  ! mal -> bien : por qué
 *  == practica, == prueba  (práctica y evaluación) y, dentro:
 *  ? pregunta :: correcta | falsa | falsa :: explicación
 *  ~ frase con ___ :: respuesta | otra aceptada :: explicación      (~! exige el acento)
 *  Una pregunta con ¿ o que empieza por "Traduce" está en español; las demás, en francés. */
const cut = (s, by) => s.split(by).map((x) => x.trim());
export const inSpanish = (q) => /¿|^(Traduce|Corrige|Escribe|Pasa|Une|Responde|Transforma)\b/.test(q);
export function leer(text, level) {
  const out = [];
  let m, part, where;
  text.split("\n").forEach((raw, n) => {
    const line = raw.trim();
    if (!line) return;
    const bad = (why) => { throw new Error(`${level}, línea ${n + 1}: ${why}: ${line.slice(0, 70)}`); };
    if (line.startsWith("@@ ")) { m = { id: line.slice(3), level, cats: [], verbs: [], words: [], parts: [], mistakes: [], practica: [], prueba: [] }; out.push(m); part = where = null; return; }
    if (line.startsWith("== ")) { where = line.slice(3); if (where !== "practica" && where !== "prueba") bad("parte desconocida"); return; }
    if (where) {
      const [head, ans, x] = cut(line.replace(/^(\?|~!|~) /, ""), " :: ");
      if (!x) bad("faltan campos");
      const list = cut(ans, " | ");
      if (line.startsWith("? ")) m[where].push({ t: "mc", q: head, o: list, x });
      else if (line.startsWith("~")) m[where].push({ t: "short", q: head, a: list, strict: line.startsWith("~!"), x });
      else bad("ejercicio desconocido");
      return;
    }
    if (line.startsWith("# ")) { part = { h: line.slice(2) }; m.parts.push(part); return; }
    if (line.startsWith("! ")) { const [, a, b, c] = line.match(/^! (.+?) -> (.+?) : (.+)$/) || bad("error mal escrito"); m.mistakes.push([a, b, c]); return; }
    if (!part) {
      const k = line[0], v = line.slice(2).trim(), many = () => cut(v, ";");
      if (line[1] !== " ") bad("cabecera");
      if (k === "t") m.title = v; else if (k === "g") m.goal = v; else if (k === "s") m.skill = v;
      else if (k === "c") m.cats = many(); else if (k === "v") m.verbs = many();
      else if (k === "p") m.words = many().map((w) => { const [fr, es] = cut(w, " = "); if (!es) bad("palabra sin traducción"); return { fr, es }; });
      else bad("cabecera");
      return;
    }
    if (line.startsWith("|=")) { if (part.table) part = m.parts[m.parts.push({}) - 1]; part.head = cut(line.slice(2), " | "); part.table = []; return; }
    if (line.startsWith("|")) { (part.table ??= []).push(cut(line.slice(1), " | ")); return; }
    if (line.startsWith("> ")) { const [a, b] = cut(line.slice(2), " = "); if (!b) bad("ejemplo sin traducción"); (part.ex ??= []).push([a, b]); return; }
    (part.p ??= []).push(line);
  });
  return out;
}
