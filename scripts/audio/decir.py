"""Cómo se dice lo que se escribe: números, horas, siglas y símbolos, en palabras. El motor de voz solo recibe palabras."""
import re
from num2words import num2words
LETRAS = dict(zip("ABCDEFGHIJKLMNOPQRSTUVWXYZ", "a,bé,cé,dé,eu,effe,gé,hache,i,ji,ka,elle,emme,enne,o,pé,ku,erre,esse,té,u,vé,double vé,ixe,i grec,zède".split(",")), É="é")
# Siglas que se leen como una palabra; las demás se deletrean.
PALABRA = {"SMIC": "smic", "PACS": "pacs", "EHPAD": "épade", "UNESCO": "unesco", "DELF": "delf", "DALF": "dalf", "LIVRES": "livres"}
ROMANOS = {"XIV": "quatorze", "XV": "quinze", "XVI": "seize"}
SIGLOS = {"XVIIe": "dix-septième", "XVIIIe": "dix-huitième", "XIXe": "dix-neuvième", "XXe": "vingtième", "XXIe": "vingt et unième"}
def num(n): return num2words(int(n), lang="fr")
def letras(s): return " ".join(LETRAS[c] if c in LETRAS else num(c) for c in s)
def decir(t):
    t = t.replace("’", "'")
    if t in ("y", "t"): return {"y": "I.", "t": "Té."}[t]  # el pronombre "y" suena [i], no "i grec"
    t = re.sub(r"\b0\d(?: \d\d){2,4}\b", lambda m: ", ".join(("zéro " + num(p[1])) if p[0] == "0" else num(p) for p in m[0].split()), t)
    t = re.sub(r"\b(\d{1,2}) ?h(?: ?(\d\d))?\b", lambda m: f"{'une' if m[1] == '1' else num(m[1])} heure{'' if m[1] == '1' else 's'}" + (f" {num(m[2])}" if m[2] else ""), t)
    t = re.sub(r"(\d+)-(\d{4})", r"\1 à \2", t)
    t = t.replace("€ CC", "€ charges comprises").replace("CO2", "cé o deux")
    t = re.sub(r"\bX[VXI]*e\b", lambda m: SIGLOS[m[0]], t).replace("4G", "quatre gé")
    t = re.sub(r" ?€", " euros", t); t = re.sub(r" ?%", " pour cent", t); t = t.replace("&", "et").replace("+", "plus")
    t = re.sub(r"\bMme\b\.?", "madame", t); t = re.sub(r"\bM\. (?=[A-ZÉ])", "monsieur ", t); t = re.sub(r"\bDr\b\.?", "docteur", t)
    t = re.sub(r"\b[A-Z](?:-[A-Z]){2,}\b", lambda m: ", ".join(LETRAS[c] for c in m[0].split("-")), t)
    t = re.sub(r"\b[A-Z]{2,}\d?\b|\b[A-C][12]\b", lambda m: PALABRA.get(m[0]) or ROMANOS.get(m[0]) or letras(m[0]), t)
    # Letra suelta: "A, B, C", "La bonne réponse est B", "Je fais du M". "À", "Y a-t-il" y "l'A" no lo son.
    t = re.sub(r"(?<![\w'])([B-XZÉ])(?=[,.\s]|$)(?!\. [A-ZÉ])|(?<=, )([AIEOUY])(?=[,.]|$)|^([AEIOUXY])(?=, [A-Z]\b)|(?<=réponse est )A\b", lambda m: LETRAS[m[0]], t)
    t = re.sub(r"\d+", lambda m: num(m[0]), t)
    t = re.sub(r"\s*[«»\"“”]\s*", " ", t); t = re.sub(r"\s+([,.])", r"\1", re.sub(r"\s+", " ", t)).strip(" ,;:")
    if not t: return t
    # Con mayúscula y punto, una palabra suelta se dice con entonación completa, sin quedar en el aire.
    t = t[0].upper() + t[1:]
    return t if t[-1] in ".?!…" else t + "."
if __name__ == "__main__":
    import json, sys
    sys.stdout.reconfigure(encoding="utf-8")
    for x in json.load(open("audio/frases.json", encoding="utf8")):
        if re.search(r"\d|\b[A-Z]\b(?!')|[A-Z]{2}|[%€+]|\bMme|\bM\.", x["t"]) and not re.match(r"^[ÀAY] ", x["t"]): print(x["t"][:130], "→", decir(x["t"])[:170])
