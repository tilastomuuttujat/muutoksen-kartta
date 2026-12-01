"""Uudistuvuuden kuntotesti (docs/uudistuvuuden-kuntotesti.md, säännöt kirjattu 1.12.2026).

Samat tulossäännöt kuin velan ja kasvun kuntotesteissä. Tulos: src/data/uudistuvuuden-kuntotesti.json.
Ajo: python3 scripts/kuntotesti/uudistuvuus.py
"""
import json, math, os, sys
from datetime import date

import numpy as np

HERE = os.path.dirname(__file__)
sys.path.insert(0, os.path.join(HERE, "..", "naytto")); sys.path.insert(0, HERE)
import build as B  # noqa: E402
from velka import EU27, NORD, ALL  # noqa: E402

OUT = os.path.join(HERE, "..", "..", "src", "data", "uudistuvuuden-kuntotesti.json")
NOTES = []


def lt(d, lvl, base):
    """Taso tasojakson keskiarvona; puuttuessa viimeisimmät kolme vuotta (kirjataan). Suunta = taso − perusjakson ka."""
    ys = [y for y in lvl if y in d]
    used = list(lvl)
    if len(ys) < 2:
        ys = sorted(d)[-3:]
        used = ys
    if not ys:
        return None
    level = float(np.mean([d[y] for y in ys]))
    bs = [d[y] for y in base if y in d]
    trend = (level - float(np.mean(bs))) if len(bs) >= 2 else None
    return (level, trend, [min(used), max(used)])


def per_geo(data):
    return {k[-1]: v for k, v in data.items()}


def gather():
    I = {}
    Z3, A3 = range(2022, 2025), range(2012, 2015)
    _, x = B.eurostat_multi("edat_lfse_03", "age=Y25-34&isced11=ED5-8&sex=T&unit=PC&sinceTimePeriod=2012")
    I["1a"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("educ_uoe_grad04", "isced11=ED5-8&sex=T&unit=P_THAB&sinceTimePeriod=2012")
    I["1b"] = {g: lt(v, Z3, range(2013, 2016)) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("trng_lfse_01", "age=Y25-64&sex=T&unit=PC&sinceTimePeriod=2012")
    I["2a"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("isoc_sk_dskl_i21", "ind_type=IND_TOTAL&indic_is=I_DSK2_BAB&unit=PC_IND")
    I["2b"] = {}
    for g, v in per_geo(x).items():
        ys = sorted(v)[-2:]
        I["2b"][g] = (float(np.mean([v[y] for y in ys])), None, [ys[0], ys[-1]])
    _, x = B.eurostat_multi("rd_e_gerdtot", "sectperf=TOTAL&unit=PC_GDP&sinceTimePeriod=2011")
    I["3a"] = {g: lt(v, range(2021, 2024), range(2011, 2014)) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("rd_p_perslf", "sex=T&prof_pos=RSE&sectperf=TOTAL&unit=PC_ACT_FTE&sinceTimePeriod=2011")
    I["3b"] = {g: lt(v, range(2021, 2024), range(2011, 2014)) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("isoc_sks_itspt", "unit=PC_EMP&sinceTimePeriod=2012")
    I["4a"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("isoc_eb_ai", "indic_is=E_AI_TANY&size_emp=GE10&unit=PC_ENT&nace_r2=C10-S951_X_K")
    I["4b"] = {}
    for g, v in per_geo(x).items():
        ys = sorted(v)[-2:]
        I["4b"][g] = (float(np.mean([v[y] for y in ys])), None, [ys[0], ys[-1]])
    for code, ind in (("5a", "ENT_HGRWR_PC"), ("5b", "SAL_HGRWR_PC")):
        _, x = B.eurostat_multi("bd_hg", f"indic_sbs={ind}&nace_r2=B-S_X_O_S94&sinceTimePeriod=2012")
        I[code] = {g: lt(v, range(2021, 2024), A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("nama_10_lp_ulc", "na_item=RLPR_HW&unit=I15&time=2014&time=2024")
    I["6a"] = {g: (100 * (v[2024] / v[2014] - 1), None, [2014, 2024]) for g, v in per_geo(x).items() if 2014 in v and 2024 in v}
    for c in I:
        I[c] = {g: v for g, v in I[c].items() if v is not None}
    return I


META = {
    "1a": {"dim": 1, "better": "high", "name": "Korkea-asteen tutkinnon suorittaneet 25–34-vuotiaista, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "1b": {"dim": 1, "better": "high", "name": "STEM-tutkinnot tuhatta 20–29-vuotiasta kohden", "trend": "2013–15 → 2022–24", "unit": "‰"},
    "2a": {"dim": 2, "better": "high", "name": "Koulutukseen osallistuneet 25–64-vuotiaista (4 viikkoa), %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "2b": {"dim": 2, "better": "high", "name": "Vähintään perustason digitaidot, % väestöstä", "trend": None, "unit": "%"},
    "3a": {"dim": 3, "better": "high", "name": "T&K-menot, % BKT:sta (ka. 2021–2023)", "trend": "2011–13 → 2021–23, %-yks.", "unit": "%"},
    "3b": {"dim": 3, "better": "high", "name": "Tutkijat, % työvoimasta (kokoaikaisiksi muutettuna)", "trend": "2011–13 → 2021–23, %-yks.", "unit": "%"},
    "4a": {"dim": 4, "better": "high", "name": "ICT-asiantuntijat, % työllisistä", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "4b": {"dim": 4, "better": "high", "name": "Tekoälyä käyttävät yritykset (vähintään 10 työllistä), %", "trend": None, "unit": "%"},
    "5a": {"dim": 5, "better": "high", "name": "Kasvuyritysten osuus aktiivisista yrityksistä, %", "trend": "2012–14 → 2021–23, %-yks.", "unit": "%"},
    "5b": {"dim": 5, "better": "high", "name": "Kasvuyritysten työllisten osuus, %", "trend": "2012–14 → 2021–23, %-yks.", "unit": "%"},
    "6a": {"dim": 6, "better": "high", "name": "Työn tuottavuuden kasvu tehtyä tuntia kohden, % (2014 → 2024)", "trend": None, "unit": "%"},
}
DIMS = {1: "Uusi osaaminen", 2: "Osaamisen päivitys", 3: "Uuden tiedon tuottaminen", 4: "Käyttöönotto", 5: "Uudet rakenteet", 6: "Tulos"}
QUESTIONS = {1: "Tuleeko työelämään uutta osaamista?", 2: "Uudistuvatko jo työssä olevat?", 3: "Syntyykö uutta tietoa?", 4: "Otetaanko uusi tieto käyttöön?",
             5: "Syntyykö uusia yrityksiä ja tehtäviä?", 6: "Näkyykö uudistuminen tuottavuutena?"}


def score(code, g, I):
    """Samat säännöt kuin velan ja kasvun kuntotesteissä."""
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
    out = {"generated": str(date.today()), "rules": "docs/uudistuvuuden-kuntotesti.md", "meta": META, "dims": {str(k): {"name": v, "question": QUESTIONS[k]} for k, v in DIMS.items()},
           "countries": NORD, "results": res, "euValues": {c: {g: round(float(v[0]), 2) for g, v in I[c].items() if g in ALL} for c in META}}
    with open(OUT, "w") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    lab = {2: "kunnossa", 1: "huomio", 0: "heikko", None: "ei tietoa"}
    for g in NORD:
        print(g, " | ".join(f"{d} {res[g][str(d)]['name']}: {lab[res[g][str(d)]['score']]}" for d in DIMS))
        for d in DIMS:
            for c, v in res[g][str(d)]["indicators"].items():
                print("   ", c, v)


if __name__ == "__main__":
    main()
