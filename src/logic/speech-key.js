/** Clave estable de una frase: da nombre a su grabación. Igual que en la app de origen; no debe cambiar. */
export function speechKey(text) {
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x9e3779b9;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x01000193) ^ (b >>> 15); }
  return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
}
/** Cada voz tiene sus grabaciones: la principal ("a") usa la clave de la frase; las demás, la suya. */
export const voiceKey = (text, voice = "a") => speechKey(voice === "a" ? text : `${voice}|${text}`);
// Aclaraciones para leer, no para oír: "personne (nadie)", "le poste (travail)", "en 1998 (mille neuf cent…)".
const NOTE = /\s*\((?:fruit|organe|nadie|chica|travail|hace|robo|condamnation|\+ ?subjuntivo|économie|finance|salaire minimum|élection|information|contexte|mille neuf[^)]*)\)/gi;
/** Quita las marcas que se ven pero no se leen: "(m)", "certes… mais", "gentil(le)". */
export const cleanForSpeech = (text) => String(text || "").split(" / ")[0]
  .replace(NOTE, "").replace(/\((?:-|–)[a-zà-ÿ]+\)/gi, "").replace(/\s*\(((?:l'|les )[A-ZÉ]{2,})\)/g, ", $1").replace(/(\d+) km\/h/g, "$1 kilomètres-heure")
  .replace(/\s*\((?:m|f|m pl|f pl|pl|m\/f|inv|fam|formel|familiar|formal)\)/gi, "")
  .replace(/\((?:e|s|es|x|ne|le|se|te|ve|euse|rice|trice|ère|ienne)\)/gi, "")
  .replace(/([a-zà-ÿœ]+)\/([a-zà-ÿœ]+)/gi, "$1").replace(/(\s*)\(([^)]*)\)/g, (m, gap, x) => (gap && / /.test(x) && /[.!?](\s|$)/.test(text) ? `, ${x},` : gap + x))
  .replace(/…|\.\.\./g, ", ").replace(/\s*·\s*/g, ", ").replace(/,\s*([.,;:!?])/g, "$1").replace(/\s+/g, " ").trim();
/** Un texto largo se graba por frases: el mismo corte sirve para grabar y para buscar la grabación. */
export function sentences(text, max = 220) {
  const t = cleanForSpeech(text);
  if (t.length <= max) return t ? [t] : [];
  const out = []; let cur = "";
  for (const raw of t.match(/[^.!?]+[.!?»"]*(\s+|$)/g) || [t]) { const s = raw.trim(); if (!s) continue; const next = cur ? `${cur} ${s}` : s; if (next.length > max && cur) { out.push(cur); cur = s; } else cur = next; }
  if (cur) out.push(cur);
  return out;
}
