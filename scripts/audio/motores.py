"""Voces: Supertonic 3 (Supertone Inc., pesos con licencia OpenRAIL-M), 44,1 kHz, en local y sin tarjeta gráfica.

Elegidas por comparación con Kokoro (la anterior) y Pocket TTS: naturalidad estimada (UTMOS) y sonidos bien dichos.
a: la profesora, voz de toda la app. h, g: hombres; b: otra mujer. Solo hablan en los diálogos.
"""
import re, numpy as np
from supertonic import TTS
VOCES = {"a": "F3", "h": "M1", "g": "M4", "b": "F1"}; SR = 44100
# La voz se guía por la ortografía y tropieza con estas: se le escriben como suenan.
LEXICO = {"fille": "fiye", "filles": "fiyes", "août": "oute"}
_t, _s = None, {}
def voz(v, texto, toma):
    global _t
    if _t is None: _t = TTS(auto_download=True)
    if v not in _s: _s[v] = _t.get_voice_style(voice_name=VOCES[v])
    np.random.seed(1000 + toma)
    w, _ = _t.synthesize(text=texto, voice_style=_s[v], total_steps=8, speed=.95, lang="fr")
    return SR, np.squeeze(np.asarray(w))
def como_suena(texto, lexico):
    def cambia(m):
        x = lexico.get(m[0].lower()); return m[0] if x is None else x.capitalize() if m[0][0].isupper() else x
    return re.sub(r"[\wà-ÿœŒ]+", cambia, texto)
