"""Graba con voz neuronal (Kokoro, ff_siwis) las frases de audio/frases.json que aún no tienen grabación.

Uso:  C:\\dev\\kokoro-tools\\venv\\Scripts\\python scripts/audio/generar.py [--hasta GRUPO | --grupos A,B] [--limite N]
Se puede cortar y volver a lanzar: cada frase queda en audio/mp3/<clave>.mp3 y no se repite.
Voz: Kokoro-82M (Apache 2.0); ff_siwis se entrenó con la SIWIS French Speech Synthesis Database (CC BY 4.0).
"""
import argparse, json, os, sys, time
from pathlib import Path
import onnxruntime as rt, soundfile as sf
from kokoro_onnx import Kokoro

ROOT, K = Path(__file__).resolve().parents[2], Path(os.environ.get("KOKORO_DIR", r"C:\dev\kokoro-tools"))
OUT = ROOT / "audio" / "mp3"
ORDER = ["sonidos", "palabras", "verbos", "nivel", "escuchas", "examenes", "conversaciones", "modulos", "ejemplos", "ejercicios", "frases de verbos", "lecturas", "modelos",
         "formas:present", "formas:compose", "formas:futur", "formas:imparfait", "formas:conditionnel", "formas:subjonctif", "formas:imperatif", "formas:plusqueparfait",
         "formas:passesimple", "formas:futuranterieur", "formas:condpasse", "formas:subjpasse", "formas:subjimparfait"]
sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(); ap.add_argument("--hasta", default=ORDER[-1]); ap.add_argument("--limite", type=int, default=0); ap.add_argument("--grupos", default=""); a = ap.parse_args()
last = ORDER.index(a.hasta)
items = [x for x in json.loads((ROOT / "audio" / "frases.json").read_text(encoding="utf-8")) if not x.get("old") and (x["g"] in a.grupos.split(",") if a.grupos else ORDER.index(x["g"]) <= last)]
items.sort(key=lambda x: ORDER.index(x["g"])); OUT.mkdir(parents=True, exist_ok=True)
todo = [x for x in items if not (OUT / f"{x['k']}.mp3").exists()][: a.limite or None]
print(f"faltan {len(todo)} de {len(items)}", flush=True)
so = rt.SessionOptions(); so.intra_op_num_threads = 2
kokoro = Kokoro.from_session(rt.InferenceSession(str(K / "kokoro-v1.0.onnx"), so, providers=["CPUExecutionProvider"]), str(K / "voices-v1.0.bin"))
t0, secs, g = time.time(), 0.0, None
for i, x in enumerate(todo, 1):
    try:
        data, sr = kokoro.create(x["t"], voice="ff_siwis", speed=0.9, lang="fr-fr")
    except Exception as e:
        print("ERROR", x["t"], repr(e)[:120], flush=True); continue
    f = OUT / f"{x['k']}.mp3"; tmp = f.with_suffix(".tmp")
    sf.write(tmp, data, sr, format="MP3", subtype="MPEG_LAYER_III", compression_level=0.9, bitrate_mode="VARIABLE"); os.replace(tmp, f); secs += len(data) / sr
    if x["g"] != g or i % 100 == 0 or i == len(todo):
        g = x["g"]; print(f"{i}/{len(todo)} {g}, {secs / 60:.0f} min de audio en {(time.time() - t0) / 60:.0f} min", flush=True)
