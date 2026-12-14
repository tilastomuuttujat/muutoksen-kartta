"""Yhteiset apufunktiot: pitkä erkaantuminen ja kriisisopeutuminen.

Aineisto: src/data/pohjoismaat-macro.json (docs/pohjoismaat-macro.md).
"""
import json, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "src", "data", "pohjoismaat-macro.json")
WAR = set(range(1914, 1920)) | set(range(1939, 1948))
SEED = 20261214
NPERM = 10000


def load():
    j = json.load(open(SRC, encoding="utf-8"))
    first = j["ensimmainen"]
    out = {}
    for iso, vs in j["sarjat"].items():
        out[iso] = {v: {first + i: x for i, x in enumerate(arr) if x is not None} for v, arr in vs.items()}
    return out


def peaks(s):
    """Kriisilinssin sääntö (scripts/kriisilinssi/build.py): huippu t, kun s laskee t → t+1 eikä laskenut
    t−1 → t; saman maan huippujen väli vähintään 3 vuotta (ensimmäinen säilyy)."""
    cand = [t for t in sorted(s) if t + 1 in s and s[t + 1] < s[t] and not (t - 1 in s and s[t] < s[t - 1])]
    keep = []
    for t in cand:
        if not keep or t - keep[-1] >= 3:
            keep.append(t)
    return keep


def depth(s, t, h=3):
    return 100 * (1 - min(s[y] for y in range(t, t + h + 1)) / s[t])


def rnd(x, k=4):
    if x is None:
        return None
    if isinstance(x, float):
        return round(x, k)
    return x
