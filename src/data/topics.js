import { MODULES } from "../ruta/modulos.js";
import { SKILL_TAXONOMY } from "./skills.js";
/** La biblioteca de gramática: la explicación de cada módulo, agrupada por habilidad en lugar de por nivel. */
const groupOf = (skill) => Object.keys(SKILL_TAXONOMY).find((g) => SKILL_TAXONOMY[g].skills.some((s) => s.id === skill));
export const TOPIC_GROUPS = Object.entries(SKILL_TAXONOMY).map(([id, g]) => ({ id, title: g.label }));
export const TOPICS = MODULES.map((m) => ({ id: m.id, group: groupOf(m.skill), title: m.title, level: m.level, skill: m.skill, hint: m.goal, m }));
export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
export const topicForSkill = (skill) => TOPICS.find((t) => t.skill === skill);
