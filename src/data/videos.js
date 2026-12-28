import GEN from "./gen/videos.json";
/** Vídeo → módulos de la ruta con el mismo tema. */
const TO = { "v-present": "a1-verbos-er", "v-passe-imparfait": "b1-pc-imparfait", "v-plus-que-parfait": "b1-pqp", "v-futur": "a2-futur", "v-conditionnel": "b1-conditionnel", "v-subjonctif": "b1-subj-formas", "v-imperatif": "a2-imperatif", "v-genre": "a1-articulos", "v-articles": "a1-articulos", "v-connecteurs": "b1-opinion", "v-prepositions": "a1-casa", "v-pronoms-relatifs": "b1-relativos", "v-questions": "a2-preguntas", "v-voix-passive": "b1-pasiva", "v-tu-vous": "a1-saludos", "v-comparatifs": "a2-comparativos", "v-negation": "a1-negacion", "v-nasales": "a1-sonidos", "v-r-francais": "a1-sonidos", "v-liaison": "a2-liaison", "v-falsos-amigos": "a2-trabajo", "v-colocaciones": "c1-expresiones", "v-registre-familier-soutenu": "c1-registro" };
export const VIDEOS = GEN.map((v) => ({ ...v, module: TO[v.id] }));
export const VIDEO_CATEGORIES = [...new Set(VIDEOS.map((v) => v.category))];
export const getVideosForTopic = (id) => VIDEOS.filter((v) => v.module === id);
