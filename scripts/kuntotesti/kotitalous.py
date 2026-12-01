"""Kotitalouksien kuntotesti (docs/kotitalouksien-kuntotesti.md, säännöt kirjattu 1.12.2026).

Samat tulossäännöt kuin muissa kuntotesteissä. Tulos: src/data/kotitalouksien-kuntotesti.json.
Ajo: python3 scripts/kuntotesti/kotitalous.py
"""
import json, math, os, sys
from datetime import date

import numpy as np

HERE = os.path.dirname(__file__)
sys.path.insert(0, os.path.join(HERE, "..", "naytto")); sys.path.insert(0, HERE)
import build as B  # noqa: E402
from velka import EU27, NORD, ALL  # noqa: E402
from uudistuvuus import lt, per_geo  # noqa: E402

OUT = os.path.join(HERE, "..", "..", "src", "data", "kotitalouksien-kuntotesti.json")
Z3, A3 = range(2022, 2025), range(2012, 2015)


def gather():
    I = {}
    _, ki = B.eurostat_multi("nasa_10_ki", "unit=PC&na_item=DIR_S14_S15&na_item=SRG_S14_S15&na_item=NFW_S14_S15&na_item=B7G_R_HAB_2010&sinceTimePeriod=2012")
    K = {}
    for k, v in ki.items():
        K.setdefault(k[1], {})[k[-1]] = v
    I["1a"] = {g: lt(v, Z3, A3) for g, v in K["DIR_S14_S15"].items()}
    I["2a"] = {g: lt(v, Z3, A3) for g, v in K["SRG_S14_S15"].items()}
    I["2b"] = {g: lt(v, Z3, A3) for g, v in K["NFW_S14_S15"].items()}
    I["6a"] = {g: (100 * (v[2024] / v[2014] - 1), None, [2014, 2024]) for g, v in K["B7G_R_HAB_2010"].items() if 2014 in v and 2024 in v}
    _, tr = B.eurostat_multi("nasa_10_nf_tr", "sector=S14_S15&unit=CP_MNAC&na_item=D41&na_item=B6G&direct=PAID&direct=RECV&sinceTimePeriod=2012")
    T = {}
    for k, v in tr.items():
        T.setdefault(k[-1], {})[(k[1], k[2])] = v
    I["1b"] = {}
    for g, t in T.items():
        d41, b6 = t.get(("PAID", "D41"), {}), t.get(("RECV", "B6G"), t.get(("PAID", "B6G"), {}))
        r = lt({y: 100 * d41[y] / b6[y] for y in d41 if y in b6 and b6[y] > 0}, Z3, A3)
        if r:
            I["1b"][g] = r
    _, x = B.eurostat_multi("ilc_lvho07a", "rskpovth=TOTAL&age=TOTAL&sex=T&unit=PC&sinceTimePeriod=2012")
    I["3a"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("ilc_mded01", "hhcomp=TOTAL&rskpovth=TOTAL&unit=PC&sinceTimePeriod=2012")
    I["3b"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("ilc_mdes09", "hhcomp=TOTAL&rskpovth=TOTAL&unit=PC&lev_diff=GRT&lev_diff=DIF&sinceTimePeriod=2012")
    S = {}
    for k, v in x.items():
        for y, val in v.items():
            S.setdefault(k[-1], {}).setdefault(y, 0.0)
            S[k[-1]][y] += val
    I["4a"] = {g: lt(v, Z3, A3) for g, v in S.items()}
    _, x = B.eurostat_multi("ilc_mdes04", "hhcomp=TOTAL&rskpovth=TOTAL&unit=PC&sinceTimePeriod=2012")
    I["4b"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("ilc_mdes05", "hhcomp=TOTAL&rskpovth=TOTAL&unit=PC&sinceTimePeriod=2012")
    I["5a"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("ilc_mdsd11", "age=TOTAL&sex=T&unit=PC&sinceTimePeriod=2012")
    I["5b"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("nama_10_pc", "na_item=P31_S14_S15&unit=CLV10_EUR_HAB&time=2014&time=2024")
    I["6b"] = {g: (100 * (v[2024] / v[2014] - 1), None, [2014, 2024]) for g, v in per_geo(x).items() if 2014 in v and 2024 in v}
    for c in I:
        I[c] = {g: v for g, v in I[c].items() if v is not None}
    return I


META = {
    "1a": {"dim": 1, "better": "low", "name": "Velka, % käytettävissä olevista tuloista", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "1b": {"dim": 1, "better": "low", "name": "Maksetut korot, % käytettävissä olevista tuloista", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "2a": {"dim": 2, "better": "high", "name": "Bruttosäästämisaste, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "2b": {"dim": 2, "better": "high", "name": "Nettorahoitusvarallisuus, % käytettävissä olevista tuloista", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "3a": {"dim": 3, "better": "low", "name": "Asumiskustannusrasite (yli 40 % tuloista), % väestöstä", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "3b": {"dim": 3, "better": "low", "name": "Asumiskulujen osuus käytettävissä olevista tuloista, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "4a": {"dim": 4, "better": "low", "name": "Vaikeuksia tai suuria vaikeuksia selviytyä menoista, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "4b": {"dim": 4, "better": "low", "name": "Ei pysty selviytymään yllättävästä menosta, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "5a": {"dim": 5, "better": "low", "name": "Maksuvaikeudet (laina, vuokra, laskut, osamaksut), %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "5b": {"dim": 5, "better": "low", "name": "Vakava aineellinen ja sosiaalinen puute, % väestöstä", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "6a": {"dim": 6, "better": "high", "name": "Käytettävissä olevien tulojen reaalikasvu asukasta kohden, % (2014 → 2024)", "trend": None, "unit": "%"},
    "6b": {"dim": 6, "better": "high", "name": "Kulutuksen reaalikasvu asukasta kohden, % (2014 → 2024)", "trend": None, "unit": "%"},
}
DIMS = {1: "Velka", 2: "Puskurit", 3: "Asuminen", 4: "Selviytyminen", 5: "Maksukyky", 6: "Kysyntä"}
QUESTIONS = {1: "Kuinka velkaisia kotitaloudet ovat?", 2: "Onko pahan päivän varaa?", 3: "Kuinka raskasta asuminen on?", 4: "Riittävätkö tulot arkeen?",
             5: "Pysyvätkö maksut hallinnassa?", 6: "Kantavatko kotitaloudet kysyntää?"}


def score(code, g, I):
    """Samat säännöt kuin muissa kuntotesteissä."""
    m = META[code]; vals = I[code]
    if g not in vals:
        return None
    good = (lambda v: v) if m["better"] == "high" else (lambda v: -v)
    level, trend, used = vals[g]
    peers = [vals[c][0] for c in NORD if c != g and c in vals]
    eu = [vals[c][0] for c in EU27 if c in vals]
    nmed = float(np.median(peers)) if peers else None
    emed = float(np.median(eu)) if eu else None
    worst_q = float(np.percentile([good(v) for v in eu], 25)) if eu else None
    worsened = None if (m["trend"] is None or trend is None) else bool(good(trend) < -0.5)
    if nmed is not None and good(level) >= good(nmed) and not worsened:
        s = 2
    elif m["trend"] is not None and trend is not None:
        s = 0 if (emed is not None and good(level) < good(emed) and worsened) else 1
    else:
        s = 0 if (worst_q is not None and good(level) <= worst_q) else 1
    return {"score": s, "level": round(float(level), 2), "trend": None if trend is None else round(float(trend), 2), "nordicMedian": None if nmed is None else round(nmed, 2),
            "euMedian": None if emed is None else round(emed, 2), "worsened": worsened, "nEU": len(eu), "years": [int(used[0]), int(used[1])]}


def main():
    I = gather()
    res = {}
    for g in NORD:
        dims = {}
        for d in DIMS:
            ind = {c: score(c, g, I) for c in META if META[c]["dim"] == d}
            got = [v["score"] for v in ind.values() if v is not None]
            dims[str(d)] = {"name": DIMS[d], "question": QUESTIONS[d], "score": (math.floor(float(np.mean(got))) if got else None), "indicators": ind}
        res[g] = dims
    out = {"generated": str(date.today()), "rules": "docs/kotitalouksien-kuntotesti.md", "meta": META, "dims": {str(k): {"name": v, "question": QUESTIONS[k]} for k, v in DIMS.items()},
           "countries": NORD, "results": res, "euValues": {c: {g: round(float(v[0]), 2) for g, v in I[c].items() if g in ALL} for c in META}}
    with open(OUT, "w") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    lab = {2: "kunnossa", 1: "huomio", 0: "heikko", None: "ei tietoa"}
    for g in NORD:
        print(g, " | ".join(f"{d} {res[g][str(d)]['name']}: {lab[res[g][str(d)]['score']]}" for d in DIMS))
        for d in DIMS:
            for c, val in res[g][str(d)]["indicators"].items():
                print("   ", c, val)


if __name__ == "__main__":
    main()
