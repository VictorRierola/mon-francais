"""Verificador de pronunciación: ¿cuánto se parece lo que suena a los fonemas que debería tener?

Un reconocedor francés de fonemas (wav2vec2, Cnam-LMSSC) escucha la toma. La nota compara la probabilidad que da a la
pronunciación esperada (espeak-ng) con la de lo que más le parece oír: 0 = es lo que oye; cuanto más alta, peor.
"""
import itertools, re, unicodedata, numpy as np, torch
from scipy.signal import resample_poly
MODEL = "Cnam-LMSSC/wav2vec2-french-phonemizer-v2"
_m = _p = _b = None; V = {}
def load():
    global _m, _p, _b, V
    from transformers import AutoModelForCTC, Wav2Vec2Processor
    import espeakng_loader
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    from phonemizer.backend import EspeakBackend
    _b = EspeakBackend("fr-fr", preserve_punctuation=False, with_stress=False, language_switch="remove-flags")
    _p = Wav2Vec2Processor.from_pretrained(MODEL); V = _p.tokenizer.get_vocab()
    _m = torch.ao.quantization.quantize_dynamic(AutoModelForCTC.from_pretrained(MODEL).eval(), {torch.nn.Linear}, dtype=torch.qint8)
# espeak toma por inglesas algunas palabras francesas ("dos", "rythme", "vécut"): aquí, cómo se dicen en Francia.
FRANCES = dict(x.split(":") for x in """week-end:ouikènde week-ends:ouikènde week:ouik end:ènde pull:pule pulls:pule assieds-toi:assié-toi assieds:assié assied:assié foot:foute dos:dau football:foutebole e-mail:imèle email:imèle emails:imèle mail:mèle
curry:kuri jeep:djipe wifi:ouifi parking:parkine parkings:parkine design:dizaïne scooter:scoutère puzzle:peuzle puzzles:peuzle stress:strèsse jury:juri maths:mate halloween:alo-ouine webcam:ouèbecame enthousiasme:antouziasme
dressing:drèssine toast:toste stéthoscope:stétoscope new:nou york:yorque camping:campine édith:édite cool:coule delf:dèlfe start-up:starteupe web:ouèbe newsletter:niouzlèteur likes:laïke fake:fèque news:niouze
algorithme:algoritme algorithmes:algoritme cloud:claoude streaming:strimine burn-out:beurnaoute open:opène lipides:lipidde lipide:lipidde emme:aime é:et rythme:ritme brainstorming:brènestormine deadline:dèdlaïne call:cole planning:planine mathilde:matilde
authentiques:otantique scoop:scoupe flash:flache off:offe hall:ole pathos:patosse labyrinthe:labirinte crawl:crole fleming:flémine vécut:vécu""".split())
_F = re.compile(r"(?<![\wà-ÿ])(" + "|".join(sorted(FRANCES, key=len, reverse=True)) + r")(?![\wà-ÿ])", re.I)
def afrancesar(t): return _F.sub(lambda m: FRANCES[m[0].lower()], t)
# espeak olvida la unión de "vingt heures" [vɛ̃tœʁ].
def expect(ts): return [x.strip() for x in _b.phonemize([re.sub(r"\b([Vv]ingt)(?= (?:heure|euro|an|et un))", r"\1e", afrancesar(t)) for t in ts], strip=True)]
def logits(a, sr):
    g = np.gcd(16000, sr); a = resample_poly(np.asarray(a, dtype=np.float32), 16000 // g, sr // g).astype(np.float32)
    a = np.concatenate([np.zeros(3200, np.float32), a, np.zeros(3200, np.float32)])
    with torch.inference_mode(): return _m(**_p(a, sampling_rate=16000, return_tensors="pt")).logits.log_softmax(-1)[0]
# Clases de sonido: junta lo que varía entre hablantes nativos (e/ɛ, o/ɔ, a/ɑ, ø/œ/ə) sin perder las nasales.
CLASES = ["-", "a", "b", "d", "e", "f", "i", "j", "k", "l", "m", "n", "o", "p", "s", "t", "u", "v", "w", "y", "z", "ø", "ŋ", "ɡ", "ɥ", "ɲ", "ʁ", "ʃ", "ʒ", "̃"]
IGUAL = {"ɛ": "e", "ɔ": "o", "ɑ": "a", "œ": "ø", "ə": "ø", "|": "-", "[PAD]": "-", "[UNK]": "-", "<s>": "-", "</s>": "-"}
def clases(lp):
    out = torch.full((lp.shape[0], len(CLASES)), -30.0)
    for i, c in enumerate(CLASES):
        idx = [n for t, n in V.items() if IGUAL.get(t, t) == c]; out[:, i] = torch.logsumexp(lp[:, idx], 1)
    return out
def fonos(ipa):
    """IPA de espeak → fichas; el schwa queda como "ə" porque puede caer."""
    s = unicodedata.normalize("NFD", ipa).replace("œ̃", "ɛ̃").replace("ɪ", "i").replace("ː", "").replace("ɹ", "ʁ").replace("r", "ʁ").replace("g", "ɡ").replace("ʌ", "ø").replace("ʊ", "u").replace("æ", "a").replace("ɐ", "a").replace("θ", "s").replace("ð", "d").replace("ʔ", "").replace("-", "").replace("h", "").replace("ɒ", "o").replace("ɜ", "ø").replace("ᵻ", "i").replace("ɚ", "ø")
    out = []
    for i, c in enumerate(s):
        if c == "y" and i + 1 < len(s) and s[i + 1] in "iɛeœøaɑoɔ" : c = "ɥ"
        c = c if c == "ə" else IGUAL.get(c, c)
        if c == "ə" or c in CLASES: out.append(c)
    return out
def juntas(f): return [c for i, c in enumerate(f) if not i or c != f[i - 1]]
def variantes(f):
    n = [i for i, c in enumerate(f) if c == "ə"]; masks = list(itertools.product([0, 1], repeat=len(n))) if len(n) <= 4 else [[1] * len(n), [0] * len(n)] + [[int(j != k) for j in range(len(n))] for k in range(len(n))] + [[int(j == k) for j in range(len(n))] for k in range(len(n))]
    return [["ø" if c == "ə" else c for i, c in enumerate(f) if c != "ə" or m[n.index(i)]] for m in masks]
def nll(lp, seqs):
    L = [len(s) for s in seqs]; T = lp.shape[0]
    return torch.nn.functional.ctc_loss(lp.unsqueeze(1).expand(-1, len(seqs), -1), torch.tensor([CLASES.index(c) for s in seqs for c in s]), torch.full((len(seqs),), T), torch.tensor(L), blank=0, reduction="none", zero_infinity=False)
def oido(lp):
    ids = lp.argmax(1).tolist(); return [CLASES[c] for i, c in enumerate(ids) if c and (i == 0 or ids[i - 1] != c)]
def nota(a, sr, ipa):
    """(nota, lo oído). Nota: diferencia de probabilidad repartida entre los sonidos esperados."""
    lp = clases(logits(a, sr)); h = oido(lp); f = fonos(ipa); s = unicodedata.normalize("NFD", ipa)
    # "un" se dice [ɛ̃] en París y [œ̃] en otras regiones: valen las dos.
    escritos = {s, s.replace("œ̃", "ø̃")}
    # También valen, dichos despacio o deprisa: "qu'est-ce" con o sin e, "il y a" [ilja] o [ilia], "tuer" [tɥe] o [tye].
    escritos |= {re.sub(r"(ɛs)(?= ?k)", r"\1ə", x) for x in escritos}; escritos |= {re.sub(r"(?<=[ln]) ?i(?= a)", " j", x) for x in escritos}
    bases = [fonos(x) for x in escritos]; bases += [["y" if c == "ɥ" else c for c in b] for b in bases if "ɥ" in b]
    vs = [v for b in bases for v in variantes(b) + variantes(juntas(b)) if v]  # dos iguales seguidos suenan a menudo como uno
    if not vs: return 0.0, "".join(h)
    d = nll(lp, vs).min().item() - (nll(lp, [h]).item() if h else -lp[:, 0].sum().item())
    return max(0.0, d) / max(3, len(f)), "".join(h)
