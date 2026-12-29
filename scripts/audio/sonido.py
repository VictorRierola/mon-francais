"""Acabado de cada grabación: recorta silencios, quita graves inútiles, iguala el volumen y guarda en MP3."""
import os, numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt
NIVEL = .7
OBJETIVO, TECHO = -18.0, 0.84  # dB de la parte hablada; pico máximo
def tramo(a, sr, margen=38):
    """Principio y fin de la voz, por energía en ventanas de 10 ms."""
    w = int(sr * .01); n = len(a) // w
    if n < 3: return 0, len(a), -99
    db = 10 * np.log10((a[:n * w].reshape(n, w) ** 2).mean(1) + 1e-12); v = np.where(db > db.max() - margen)[0]
    act = db[db > db.max() - 30]
    return v[0] * w, min(len(a), (v[-1] + 1) * w), 10 * np.log10((10 ** (act / 10)).mean())
def acabar(a, sr, frase):
    a = np.asarray(a, dtype=np.float64); a = a - a.mean()
    a = sosfilt(butter(2, 65, "highpass", fs=sr, output="sos"), a)
    i, f, vol = tramo(a, sr)
    # Se deja aire: un ataque suave (f, s) o una consonante final no deben quedar cortados.
    a = a[max(0, i - int(.05 * sr)): min(len(a), f + int(.09 * sr))]
    g = 10 ** ((OBJETIVO - vol) / 20); a = a * g; p = np.abs(a).max()
    if p > TECHO: a = np.where(np.abs(a) > .6, np.sign(a) * (.6 + (TECHO - .6) * np.tanh((np.abs(a) - .6) / (TECHO - .6))), a)
    n = int(.008 * sr); m = int(.03 * sr); r = np.linspace(0, 1, n); a[:n] *= r; a[-m:] *= np.linspace(1, 0, m)
    return np.concatenate([a, np.zeros(int((.22 if frase else .06) * sr))]).astype(np.float32)
def guardar(ruta, a, sr):
    # 32 kHz: toda la banda útil de la voz (hasta 16 kHz) a unos 48 kb/s.
    if sr > 32000: a = resample_poly(a, 320, 441).astype(np.float32); sr = 32000
    tmp = str(ruta)[:-4] + ".tmp"
    sf.write(tmp, a, sr, format="MP3", subtype="MPEG_LAYER_III", compression_level=NIVEL, bitrate_mode="VARIABLE"); os.replace(tmp, ruta)
