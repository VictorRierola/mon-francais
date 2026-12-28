import GEN from "./gen/vocab.json";
import EN from "./gen/ingles.json";
import { VOCAB_BASE } from "./vocab-base.js";
import { FICHAS } from "./vocab-fichas.js";
import { genderOf, pluralOf } from "../logic/nombres.js";

/** Más de 2.500 palabras: francés, español, inglés, género y plural calculados, hasta cuatro frases y, en muchas, sinónimos y notas. */
export const VOCAB = [...VOCAB_BASE, ...GEN].map((v) => ({
  ...v, en: v.en || EN[`${v.cat}|${v.fr}`], gender: genderOf(v), plural: pluralOf(v), ex: v.ex?.[0]?.[0], exEs: v.ex?.[0]?.[1],
  examples: (v.ex || []).map(([fr, es]) => ({ fr, es })), ...(FICHAS[v.fr] || {}),
}));
export const CATEGORY_ORDER = ["Saludos y expresiones", "Conversación cotidiana", "Números", "Días y meses", "La hora", "Tiempo y calendario", "Familia", "Personas", "Relaciones y sentimientos", "Emociones", "Personalidad", "Cuerpo", "Salud", "Ropa", "Colores", "Comida", "Cocina", "Restaurante", "Compras", "Cantidades", "Casa", "Muebles", "Ciudad", "Transporte", "Viajes", "Geografía", "Clima", "Naturaleza", "Animales", "Medio ambiente", "Profesiones", "Oficina y trabajo", "Banca y finanzas", "Economía y empresa", "Estudios", "Tecnología", "Ciencia y universo", "Deportes y ocio", "Fiestas y celebraciones", "Arte y cultura", "Medios y comunicación", "Sociedad y política", "Justicia y crimen", "Emergencias y seguridad", "Migración y diversidad", "Adjetivos", "Adverbios y conectores", "Conceptos esenciales", "Opinión y argumentación", "Colocaciones", "Expresiones idiomáticas", "Lenguaje coloquial", "Registro culto", "Pensamiento y humanidades"];
