"""Escribe una palabra tal como suena, con ortografía francesa sin trampas: fille → fiye, automne → otone, août → oute."""
import unicodedata
VOC = {"a": "a", "ɑ": "a", "e": "é", "ɛ": "è", "i": "i", "o": "o", "ɔ": "o", "u": "ou", "y": "u", "ø": "eu", "œ": "eu", "ə": "e", "ɛ̃": "in", "œ̃": "un", "ɑ̃": "an", "ɔ̃": "on"}
CON = {"b": "b", "d": "d", "f": "f", "k": "k", "l": "l", "m": "m", "n": "n", "p": "p", "s": "s", "t": "t", "v": "v", "z": "z", "ʁ": "r", "ʃ": "ch", "ʒ": "j", "ɲ": "gn", "ɡ": "g", "j": "y", "w": "ou", "ɥ": "u", "ŋ": "ng"}
def sonar(ipa):
    out = []
    for palabra in unicodedata.normalize("NFD", ipa).replace("g", "ɡ").replace("ː", "").replace("-", "").split():
        f = []
        for c in palabra:
            if c == "̃" and f: f[-1] += c
            elif c in VOC or c in CON: f.append(c)
            else: return None  # un sonido extranjero: mejor la ortografía normal
        s = ""
        for i, c in enumerate(f):
            ant, sig = (f[i - 1] if i else ""), (f[i + 1] if i + 1 < len(f) else "")
            if c == "y" and sig == "i": s += "u"; continue
            if c in VOC:
                x = VOC[c]
                if c == "ɛ̃" and sig in ("b", "p", "m"): x = "im"
                if c in ("ɑ̃", "ɔ̃") and sig in ("b", "p"): x = x[0] + "m"
                s += x
            else:
                x = CON[c]
                if c == "s" and ant in VOC and (sig in VOC or not sig): x = "ss"
                if c == "ɡ" and sig in ("e", "ɛ", "i", "y", "ø", "œ", "ə", "ɛ̃"): x = "gu"
                if c == "w" and sig == "a": x = "o"; s += x; continue
                s += x + ("" if sig else "e")
        out.append(s.replace("oa", "oi"))
    return " ".join(out)
