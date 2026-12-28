// logic/clock.js

/* ============================================================
   RELOJ INTERACTIVO
   (Nueva herramienta añadida como capa adicional — no sustituye
   el vocabulario de "La hora" ni ningún otro contenido existente)
   ============================================================ */

export const FR_HOUR_WORDS = ["", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze"];

export const FR_HOUR_PHON_LIAISON = ["", "ün", "dez", "truaz", "katr", "sank", "siz", "set", "üit", "nœv", "diz", "onz", "duz"];

export const FR_UNITS = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf"];

export const FR_UNITS_PHON = ["", "un", "de", "trua", "katr", "sank", "si", "set", "üit", "nœf"];

export const FR_TEENS = ["dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];

export const FR_TEENS_PHON = ["di", "onz", "duz", "trez", "katorz", "kanz", "sez", "diset", "dizüit", "diznœf"];

export const FR_TENS = { 2: "vingt", 3: "trente", 4: "quarante", 5: "cinquante" };

export const FR_TENS_PHON = { 2: "van", 3: "trant", 4: "karant", 5: "sankant" };

export function frMinuteWords(n) {
  if (n < 10) return { fr: FR_UNITS[n], ph: FR_UNITS_PHON[n] };
  if (n < 20) return { fr: FR_TEENS[n - 10], ph: FR_TEENS_PHON[n - 10] };
  const t = Math.floor(n / 10), u = n % 10;
  if (u === 0) return { fr: FR_TENS[t], ph: FR_TENS_PHON[t] };
  if (u === 1) return { fr: `${FR_TENS[t]} et un`, ph: `${FR_TENS_PHON[t]} e un` };
  return { fr: `${FR_TENS[t]}-${FR_UNITS[u]}`, ph: `${FR_TENS_PHON[t]}-${FR_UNITS_PHON[u]}` };
}

export function frPeriodLabel(hour24) {
  return hour24 < 12
    ? { fr: "du matin", ph: "dü matan", es: "de la mañana" }
    : hour24 < 18
    ? { fr: "de l'après-midi", ph: "de lapre-midi", es: "de la tarde" }
    : { fr: "du soir", ph: "dü suar", es: "de la noche" };
}

export function timePhrase(hour24, minute) {
  if (minute === 0 && hour24 % 12 === 0) {
    const isMidnight = hour24 === 0;
    return {
      fr: `Il est ${isMidnight ? "minuit" : "midi"}.`,
      ph: `il e ${isMidnight ? "minüi" : "midi"}.`,
      es: isMidnight ? "Es medianoche." : "Es mediodía.",
    };
  }

  if (minute === 45) {
    let nextH24 = hour24 + 1;
    if (nextH24 === 24) nextH24 = 0;
    if (nextH24 % 12 === 0) {
      const isMidnight = nextH24 === 0;
      return {
        fr: `Il est ${isMidnight ? "minuit" : "midi"} moins le quart.`,
        ph: `il e ${isMidnight ? "minüi" : "midi"} muan luh kar.`,
        es: `Son las 12 menos cuarto${isMidnight ? " de la noche" : " del mediodía"}.`,
      };
    }
    const nextH12 = nextH24 % 12;
    const nextPeriod = frPeriodLabel(nextH24);
    const label = nextH12 === 1 ? "heure" : "heures";
    const hourWord = nextH12 === 1 ? "une" : FR_HOUR_WORDS[nextH12];
    return {
      fr: `Il est ${hourWord} ${label} moins le quart ${nextPeriod.fr}.`,
      ph: `il e ${FR_HOUR_PHON_LIAISON[nextH12]} œr muan luh kar ${nextPeriod.ph}.`,
      es: `Son las ${nextH12} menos cuarto ${nextPeriod.es}.`,
    };
  }

  let h12 = hour24 % 12;
  if (h12 === 0) h12 = 12;

  // A mediodía/medianoche, un francés dice "midi et quart" / "minuit et demie",
  // nunca "douze heures et quart" — se trata como caso aparte, sin "heures".
  if (h12 === 12) {
    const isMidnight = hour24 === 0;
    const base = isMidnight ? { fr: "minuit", ph: "minüi" } : { fr: "midi", ph: "midi" };
    const momento = isMidnight ? "de la noche" : "del mediodía";
    let minFr = "", minPh = "", minEs = "";
    if (minute === 15) { minFr = " et quart"; minPh = " e kar"; minEs = " y cuarto"; }
    else if (minute === 30) { minFr = " et demie"; minPh = " e demi"; minEs = " y media"; }
    else if (minute > 0) {
      const mw = frMinuteWords(minute);
      minFr = ` ${mw.fr}`; minPh = ` ${mw.ph}`; minEs = ` y ${minute}`;
    }
    return {
      fr: `Il est ${base.fr}${minFr}.`,
      ph: `il e ${base.ph}${minPh}.`,
      es: `Son las 12${minEs} ${momento}.`,
    };
  }

  const period = frPeriodLabel(hour24);
  const label = h12 === 1 ? "heure" : "heures";
  const hourWord = h12 === 1 ? "une" : FR_HOUR_WORDS[h12];
  const hourPhon = FR_HOUR_PHON_LIAISON[h12];

  let minFr = "", minPh = "", minEs = "";
  if (minute === 15) { minFr = " et quart"; minPh = " e kar"; minEs = " y cuarto"; }
  else if (minute === 30) { minFr = " et demie"; minPh = " e demi"; minEs = " y media"; }
  else if (minute > 0) {
    const mw = frMinuteWords(minute);
    minFr = ` ${mw.fr}`; minPh = ` ${mw.ph}`; minEs = ` y ${minute}`;
  }

  return {
    fr: `Il est ${hourWord} ${label}${minFr} ${period.fr}.`,
    ph: `il e ${hourPhon} œr${minPh} ${period.ph}.`,
    es: `Son las ${h12}${minEs} ${period.es}.`,
  };
}

export function pad2(n) { return String(n).padStart(2, "0"); }

export function clockHandPoint(angleDeg, length) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: 120 + length * Math.sin(rad), y: 120 - length * Math.cos(rad) };
}
