"""Kriisien jälkeinen sopeutuminen Pohjoismaissa 1921–2024 (docs/kriisisopeutuminen.md).

Ajo:  python3 -I scripts/gmd-pohjoismaat/kriisisopeutuminen.py
Kirjoittaa src/data/kriisisopeutuminen.json.
"""
import json, math, os, sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import NPERM, ROOT, SEED, WAR, load, peaks, depth  # noqa: E402

OUT = os.path.join(ROOT, "src", "data", "kriisisopeutuminen.json")
COUNTRIES = ["FIN", "SWE", "DNK", "NOR"]
FIRST, LAST = 1918, 2024
VARS = {"B": "gen_govdef_GDP", "Bv": "cgovdef_GDP", "X": "gen_govexp_GDP", "Rv": "gen_govrev_GDP",
        "V": "gen_govdebt_GDP"}


def mean(s, ys):
    if all(y in s and FIRST <= y <= LAST for y in ys):
        return float(np.mean([s[y] for y in ys]))
    return None


def J(s, t):
    """Kriisilinssin jälki: ln s(t+5) − [ln s(t) + 5 × keskim. vuosikasvu t−10…t]."""
    g = (math.log(s[t]) - math.log(s[t - 10])) / 10
    return math.log(s[t + 5]) - (math.log(s[t]) + 5 * g)


def measures(c, t, post=(6, 8)):
    o = {}
    a, b = post
    for key in ("B", "Bv"):
        s = c[VARS[key]]
        pre = mean(s, range(t - 3, t))
        late = mean(s, range(t + a, t + b + 1))
        shock = [s[y] for y in range(t, t + 4) if y in s]
        M = late - pre if pre is not None and late is not None else None
        P = None
        Dv = None
        if pre is not None and late is not None and len(shock) == 4:
            Dv = min(shock) - pre
            if Dv <= -1.0:
                P = (late - min(shock)) / (-Dv)
        o["M_" + key], o["D_" + key], o["P_" + key] = M, Dv, P
    V = c[VARS["V"]]
    o["V8"] = V[t + 8] - V[t - 1] if (t + 8 in V and t - 1 in V) else None
    for key, name in (("X", "X8"), ("Rv", "R8")):
        s = c[VARS[key]]
        lt, pr = mean(s, range(t + a, t + b + 1)), mean(s, range(t - 3, t))
        o[name] = lt - pr if lt is not None and pr is not None else None
    return o


def episodes(data, min_depth=2.0, nor_all=False, post=(6, 8), horizon=8):
    out = []
    for iso in COUNTRIES:
        c = data[iso]
        s = c["rGDP_pc"]
        for t in peaks(s):
            if t - 3 < FIRST or t + horizon > LAST:
                continue
            if any(y in WAR for y in range(t - 3, t + horizon + 1)):
                continue
            S = depth(s, t)
            if S < min_depth or S <= 0:
                continue
            if iso == "NOR" and not nor_all and not (t + 8 < 1975):
                continue
            e = {"maa": iso, "t": t, "S": S, "J": J(s, t)}
            e.update(measures(c, t, post))
            out.append(e)
    return out


def perm(fi, ot, rng, direction):
    """direction −1: ennuste Suomi pienempi; +1: Suomi suurempi. Tunnusluku = median(FI) − median(muut)."""
    x = np.array(fi + ot)
    n1 = len(fi)
    obs = float(np.median(fi) - np.median(ot))
    cnt = 0
    for _ in range(NPERM):
        p = rng.permutation(x)
        st = np.median(p[:n1]) - np.median(p[n1:])
        if direction * st >= direction * obs - 1e-12:
            cnt += 1
    return obs, (1 + cnt) / (NPERM + 1)


RULES = {  # (suunta, tukiraja)
    "S1": (-1, -1.0),
    "S2": (-1, -0.20),
    "S3": (+1, 5.0),
    "S4": (+1, 1.0),
}


def classify(name, diff, p):
    d, thr = RULES[name]
    if d < 0:
        if diff <= thr and p < 0.10:
            return "tukee"
        if diff >= 0:
            return "kumoaa"
    else:
        if diff >= thr and p < 0.10:
            return "tukee"
        if diff <= 0:
            return "kumoaa"
    return "ei ratkea"


def test(eps, field, name, rng):
    fi = [e[field] for e in eps if e["maa"] == "FIN" and e[field] is not None]
    ot = [e[field] for e in eps if e["maa"] != "FIN" and e[field] is not None]
    r = {"mittari": field, "nFI": len(fi), "nMuut": len(ot),
         "mediaaniFI": float(np.median(fi)) if fi else None, "mediaaniMuut": float(np.median(ot)) if ot else None}
    if len(fi) < 4 or len(ot) < 8:
        r["luokka"] = "ei testattavissa"
        return r
    diff, p = perm(fi, ot, rng, RULES[name][0])
    r.update(ero=diff, p=p, luokka=classify(name, diff, p))
    return r


def combine(a, b):
    if a == "ei testattavissa" and b == "ei testattavissa":
        return "ei testattavissa"
    if a == "tukee" and b == "tukee":
        return "tukee"
    if a == "kumoaa" and b == "kumoaa":
        return "kumoaa"
    return "ei ratkea"


def run(eps, seed=SEED):
    rng = np.random.default_rng(seed)
    t = {}
    t["S1_B"] = test(eps, "M_B", "S1", rng)
    t["S1_Bv"] = test(eps, "M_Bv", "S1", rng)
    t["S2_B"] = test(eps, "P_B", "S2", rng)
    t["S2_Bv"] = test(eps, "P_Bv", "S2", rng)
    t["S3"] = test(eps, "V8", "S3", rng)
    t["S4"] = test(eps, "X8", "S4", rng)
    cls = {
        "S1": combine(t["S1_B"]["luokka"], t["S1_Bv"]["luokka"]),
        "S2": combine(t["S2_B"]["luokka"], t["S2_Bv"]["luokka"]),
        "S3": t["S3"]["luokka"],
        "S4": t["S4"]["luokka"],
    }
    # ei testattavissa -> ei kumoa eikä tue
    kum = sum(v == "kumoaa" for v in cls.values())
    if cls["S1"] == "kumoaa" or kum >= 2:
        verdict = "kaatuu"
    elif cls["S1"] == "tukee" and any(cls[k] == "tukee" for k in ("S2", "S3", "S4")) and kum == 0:
        verdict = "tukee"
    else:
        verdict = "kesken"
    return {"testit": t, "luokat": cls, "kokonaisarvio": verdict}


def residual_s1(eps, seed=SEED):
    """Herkkyys 1: M = a + b J + e kaikista jaksoista, S1 jäännöksillä."""
    out = {}
    for key in ("M_B", "M_Bv"):
        rows = [e for e in eps if e[key] is not None]
        Jv = np.array([e["J"] for e in rows])
        M = np.array([e[key] for e in rows])
        X = np.column_stack([np.ones_like(Jv), Jv])
        beta, *_ = np.linalg.lstsq(X, M, rcond=None)
        res = M - X @ beta
        tmp = [{"maa": e["maa"], "r": float(r)} for e, r in zip(rows, res)]
        r = test(tmp, "r", "S1", np.random.default_rng(seed))
        r["a"], r["b"] = float(beta[0]), float(beta[1])
        out[key] = r
    out["S1"] = combine(out["M_B"]["luokka"], out["M_Bv"]["luokka"])
    return out


def rounder(o):
    if isinstance(o, dict):
        return {k: rounder(v) for k, v in o.items()}
    if isinstance(o, list):
        return [rounder(v) for v in o]
    if isinstance(o, float):
        return round(o, 4)
    return o


def main():
    data = load()
    chk = {iso: data[iso]["gen_govdef_GDP"].get(2007) for iso in COUNTRIES}
    if not all(v is not None and v > 0 for v in chk.values()):
        raise SystemExit(f"merkkitarkistus B(2007) > 0 ei täyty: {chk}")
    eps = episodes(data)
    res = run(eps)
    herk = {
        "1_kasvun_vaikutus": residual_s1(eps),
        "2_norja_kaikki": run(episodes(data, nor_all=True)),
        "3_taso_t4_t6": run(episodes(data, post=(4, 6))),
        "4_ei_syvyysrajaa": run(episodes(data, min_depth=0.0)),
        "5_sodanjalkeiset": run([e for e in eps if e["t"] >= 1951]),
    }
    # Pandemia 2020 kuvailevana: t+4 = 2024
    pand = []
    for iso in COUNTRIES:
        c = data[iso]
        B, Bv, V, X = (c[VARS[k]] for k in ("B", "Bv", "V", "X"))
        pre = mean(B, range(2017, 2020))
        pand.append({
            "maa": iso,
            "B_2017_2019": pre, "B_2023_2024": mean(B, range(2023, 2025)),
            "Bv_2017_2019": mean(Bv, range(2017, 2020)), "Bv_2023_2024": mean(Bv, range(2023, 2025)),
            "V_2019": V.get(2019), "V_2024": V.get(2024),
            "X_2017_2019": mean(X, range(2017, 2020)), "X_2023_2024": mean(X, range(2023, 2025)),
        })
    out = {
        "rekisterointi": "docs/kriisisopeutuminen.md",
        "aineisto": "src/data/pohjoismaat-macro.json",
        "esitarkistus": {"B_2007": chk, "kaannetty": []},
        "jaksot": eps,
        "paa": res,
        "herkkyys": herk,
        "pandemia2020": pand,
    }
    json.dump(rounder(out), open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(OUT)


if __name__ == "__main__":
    main()
