"""Segunda ronda para las grabaciones dudosas de audio/voz2.jsonl (nota > 0.6): las vuelve a escuchar y, si siguen mal, prueba otras formas de escribirlas.

Uso:  C:\\dev\\voces-frances\\venv\\Scripts\\python -X utf8 scripts/audio/reparar.py [--tomas N]
Solo cambia un archivo si la toma nueva es claramente mejor. Lo que siga dudoso queda en work/dudosas.json para revisarlo a mano.
"""
import argparse, io, json, re, sys
from pathlib import Path
import soundfile as sf, torch
import fonemas as F
from decir import decir
from motores import LEXICO, como_suena, voz
from sonar import sonar
from sonido import acabar, guardar, tramo
ROOT = Path(__file__).resolve().parents[2]; OUT = ROOT / "audio" / "voz2"; LOG = ROOT / "audio" / "voz2.jsonl"
sys.stdout.reconfigure(encoding="utf-8"); ap = argparse.ArgumentParser(); ap.add_argument("--tomas", type=int, default=20); a = ap.parse_args()
# Palabras de una sílaba o con trampa: otras ortografías francesas que suenan exactamente igual.
IGUALES = {"son": ["sont", "sons"], "mon": ["mont", "monts"], "ton": ["thon", "tons"], "blond": ["blon", "blonds"], "vont": ["vons", "vonts"], "long": ["lon", "longs"], "mot": ["mau", "maux", "mots"], "vu": ["vue", "vus"],
           "jour": ["jours", "joure"], "qui": ["ki", "quis"], "fou": ["fous", "foux"], "ouais": ["ouè", "wè"], "maman": ["mamans", "mament"], "bouge": ["bouges", "boujent"], "juste": ["justes"], "jumeau": ["jumeaux", "jumo"], "bille": ["billes", "bi-ye"],
           "dorment": ["dorme"], "durent": ["dure"], "eurent": ["ure"], "dirent": ["dire"], "dix minutes": ["di minutes"], "six personnes": ["si personnes"], "dix-huit": ["dizuit", "diz-huit"], "dix-neuf": ["dizneuf"], "où": ["ou"], "gentil": ["genti"],
           "actuel": ["actu-el"], "pot": ["peau"], "chat": ["cha"], "honte": ["onte"], "hibou": ["ibou"], "oignon": ["ognon"], "symptôme": ["sinptome"], "train": ["trin"], "vingt": ["vin"]}
def cambiar(t, n):
    """El texto con sus palabras difíciles escritas de la n-ésima manera."""
    for k, vs in IGUALES.items(): t = re.sub(rf"(?<![\w'-]){k}(?![\w-])", lambda m: vs[n % len(vs)] if m[0][0].islower() else vs[n % len(vs)].capitalize(), t, flags=re.I)
    return t
frases = {x["k"]: x for x in json.loads((ROOT / "audio" / "frases.json").read_text(encoding="utf-8"))}; ultima = {}
for l in LOG.read_text(encoding="utf-8").splitlines():
    try: y = json.loads(l); ultima[y["k"]] = y
    except ValueError: pass
malas = [y for y in ultima.values() if y["nota"] > .6 and y["k"] in frases and not y.get("rondas")]
torch.set_num_threads(2); F.load(); quedan, falsas, bien = [], 0, 0
with open(LOG, "a", encoding="utf-8") as log:
    for y in malas:
        texto = decir(y["t"]); ipa = F.expect([texto])[0]; largo = len(F.fonos(ipa)); n0, o0 = F.nota(*sf.read(OUT / f"{y['k']}.mp3"), ipa); best = None; cerca = n0
        if n0 > .45:
            base = como_suena(texto, LEXICO); suena = sonar(ipa); fin = base[-1]
            formas = [cambiar(base, 0), F.afrancesar(base), cambiar(base, 1), suena.capitalize() + fin if suena else base, base.rstrip(".") + " !" if fin == "." else base, cambiar(F.afrancesar(base), 2)]
            formas = list(dict.fromkeys(formas))
            for toma in range(a.tomas if largo < 25 else 10):
                forma = formas[toma % len(formas)]; sr, w = voz(y["v"], forma, 50 + toma); n, o = F.nota(w, sr, ipa); i, f, _ = tramo(w, sr); n += max(0, (f - i) / sr - (1.0 + largo * .11)) * .5
                if n < cerca - .15 and (best is None or n < best[0]): best = (n, o, w, sr, forma, toma)
                if best and best[0] <= .2: break
        else: falsas += 1
        n, o, como = (n0, o0, y.get("como")) if best is None else (best[0], best[1], best[4])
        if best: guardar(OUT / f"{y['k']}.mp3", acabar(best[2], best[3], len(y["t"].split()) > 3), best[3])
        y = {**y, "esp": ipa, "oido": o, "nota": round(float(n), 3), "rondas": 2, **({"como": como} if como else {})}; log.write(json.dumps(y, ensure_ascii=False) + "\n"); log.flush(); bien += n <= .6
        if n > .6: quedan.append(y)
        print(f"{y['t'][:50]} | {n0:.2f} → {n:.2f} | {ipa[:40]} | {o[:40]} | {como or ''}"[:200], flush=True)
(ROOT / "work" / "dudosas.json").write_text(json.dumps(quedan, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"{len(malas)} dudosas: {falsas} eran falsas alarmas, {bien} quedan bien, {len(quedan)} siguen dudosas", flush=True)
