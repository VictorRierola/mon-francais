"""Graba con la voz nueva las frases de audio/frases.json, comprobando cada toma.

Uso:  C:\\dev\\voces-frances\\venv\\Scripts\\python -X utf8 scripts/audio/regrabar.py [--grupos A,B] [--voces a,h] [--limite N]
Cada frase se graba, un reconocedor de fonemas la escucha y se compara con la pronunciación esperada. Si no coincide se hacen
más tomas y se queda la mejor. Se puede cortar y volver a lanzar: lo grabado está en audio/voz2/ y no se repite.
Si ninguna toma convence y la grabación anterior (Kokoro) se entiende mejor, se queda la anterior con el volumen igualado.
El registro audio/voz2.jsonl guarda, por frase, lo esperado, lo oído y la nota (0 = igual).
"""
import argparse, io, json, sys, time
from pathlib import Path
import soundfile as sf, torch
import fonemas as F
from decir import decir
from motores import LEXICO, como_suena, voz
from sonar import sonar
from sonido import acabar, guardar, tramo
ROOT = Path(__file__).resolve().parents[2]; OUT = ROOT / "audio" / "voz2"; LOG = ROOT / "audio" / "voz2.jsonl"
ORDER = ["sonidos", "palabras", "verbos", "nivel", "modulos", "conversaciones", "escuchas", "examenes", "formas:present", "ejercicios", "ejemplos", "lecturas", "palabras tocadas", "modelos", "reloj", "formas:compose",
         "formas:futur", "formas:imparfait", "formas:conditionnel", "formas:subjonctif", "formas:imperatif", "frases de verbos", "formas:plusqueparfait",
         "formas:passesimple", "formas:futuranterieur", "formas:condpasse", "formas:subjpasse", "formas:subjimparfait"]
sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(); ap.add_argument("--grupos", default=""); ap.add_argument("--voces", default=""); ap.add_argument("--limite", type=int, default=0)
ap.add_argument("--tomas", type=int, default=8); a = ap.parse_args()
OUT.mkdir(parents=True, exist_ok=True)
items = [x for x in json.loads((ROOT / "audio" / "frases.json").read_text(encoding="utf-8")) if (not a.grupos or x["g"] in a.grupos.split(",")) and (not a.voces or x.get("v", "a") in a.voces.split(","))]
items.sort(key=lambda x: ORDER.index(x["g"]))
ultima = {}
if LOG.exists():
    for l in LOG.read_text(encoding="utf-8").splitlines():
        try: y = json.loads(l); ultima[y["k"]] = y
        except ValueError: pass  # una línea a medio escribir
PACKS = ["A1", "A2", "B1", "B2", "C1", "C2", "extra"]
def anterior(x):
    """La grabación de Kokoro de esa frase, si existe."""
    f = ROOT / "audio" / "mp3" / f"{x['k']}.mp3"
    if x.get("old"):
        p, off, n = x["old"]
        with open(f"C:/dev/mi-frances-app/assets/audio/packs/voz-{PACKS[p]}.mp3", "rb") as h: h.seek(off); return sf.read(io.BytesIO(h.read(n)))
    return sf.read(f) if f.exists() else None
hecho = lambda x: (OUT / f"{x['k']}.mp3").exists()
todo = [x for x in items if not hecho(x)][: a.limite or None]
print(f"faltan {len(todo)} de {len(items)}", flush=True)
torch.set_num_threads(2); F.load(); t0, secs, tomas, malas, g = time.time(), 0.0, 0, 0, None
# Palabras que, sueltas, solo salieron bien escritas como suenan: dentro de una frase se prueba igual.
aprendidas = {y["t"].split()[-1].lower(): y["como"].rstrip(".").split()[-1].lower() for y in ultima.values() if y.get("como") and y["nota"] < .2 and len(y["t"].split()) <= 2 and "'" not in y["t"]}
with open(LOG, "a", encoding="utf-8") as log:
    for i, x in enumerate(todo, 1):
        texto, v = decir(x["t"]), x.get("v", "a"); ipa = F.expect([texto])[0]; largo = len(F.fonos(ipa)); corta = len(texto.split()) <= 3
        base = como_suena(texto, LEXICO); suena = sonar(ipa) if corta and F.afrancesar(texto) == texto else None
        formas = [base, suena.capitalize() + texto[-1]] if suena else [base, F.afrancesar(base)] if corta else [base, F.afrancesar(base), como_suena(F.afrancesar(base), aprendidas)]
        best = viejo = None
        for toma in range(a.tomas if corta else 4):
            forma = formas[toma % len(formas)]; sr, w = voz(v, forma, toma); tomas += 1
            # Una pausa larga o un final alargado también son una toma mala.
            nota, oido = F.nota(w, sr, ipa); _i, _f, _ = tramo(w, sr); nota += max(0, (_f - _i) / sr - (1.0 + largo * .11)) * .5
            if best is None or nota < best[0]: best = (nota, oido, w, sr, forma, toma)
            if nota <= (.2 if corta else .3): break
        if best[0] > .6 and corta and v == "a" and F.afrancesar(texto) == texto and (viejo := anterior(x)):
            nota, oido = F.nota(*viejo, ipa)
            if nota < min(.6, best[0] - .5): best = (nota, oido, *viejo, "kokoro", -1)
        nota, oido, w, sr, forma, cual = best; malas += nota > .6
        listo = acabar(w, sr, len(x["t"].split()) > 3); guardar(OUT / f"{x['k']}.mp3", listo, sr); secs += len(listo) / sr
        log.write(json.dumps({"k": x["k"], "t": x["t"], "v": v, "esp": ipa, "oido": oido, "nota": round(nota, 3), "tomas": toma + 1, **({"como": forma} if forma != texto else {})}, ensure_ascii=False) + "\n"); log.flush()
        if x["g"] != g or i % 50 == 0 or i == len(todo):
            g = x["g"]; print(f"{i}/{len(todo)} {g}, {secs / 60:.0f} min de audio en {(time.time() - t0) / 60:.0f} min, {tomas / i:.1f} tomas, {malas} dudosas", flush=True)
