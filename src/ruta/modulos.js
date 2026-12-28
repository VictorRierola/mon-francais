import a1 from "./data/a1.js";
import a2 from "./data/a2.js";
import b1 from "./data/b1.js";
import b2 from "./data/b2.js";
import c1 from "./data/c1.js";
import c2 from "./data/c2.js";
import { leer } from "./lector.js";
/** Todos los módulos de la ruta, en orden. No depende del progreso: lo usan el motor, la teoría y la ruta. */
export const MODULES = [[a1, "A1"], [a2, "A2"], [b1, "B1"], [b2, "B2"], [c1, "C1"], [c2, "C2"]].flatMap(([t, l]) => leer(t, l));
export const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]));
export const modulesOf = (level) => MODULES.filter((m) => m.level === level);
export const nextModule = (m) => MODULES[MODULES.indexOf(m) + 1];
