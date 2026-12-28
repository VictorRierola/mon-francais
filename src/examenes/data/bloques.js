// Atajos para escribir preguntas. En mc y en los huecos con opciones, la primera respuesta es la correcta.
export const mc = (q, x, ...o) => ({ t: "mc", q, o, x });
export const tf = (q, a, x) => ({ t: "tf", q, a, x });
export const short = (q, x, ...a) => ({ t: "short", q, a, x });
export const match = (ins, pairs, extra) => ({ t: "match", ins, pairs: pairs.map(([a, b]) => [a, b]), x: pairs.map((p) => p[2]), extra });
export const cloze = (ins, text, ...gaps) => ({ t: "cloze", ins, text, gaps: gaps.map(([x, ...o]) => ({ x, o })) });
export const fill = (ins, text, ...gaps) => ({ t: "fill", ins, text, gaps: gaps.map(([x, ...a]) => ({ x, a })) });
export const order = (ins, x, ...items) => ({ t: "order", ins, x, items });
