"""Väestön kestävyyden kuntotesti (docs/vaeston-kuntotesti.md, säännöt kirjattu 1.12.2026).

Samat tulossäännöt kuin muissa kuntotesteissä. Tulos: src/data/vaeston-kuntotesti.json.
Ajo: python3 scripts/kuntotesti/vaesto.py
"""
import json, math, os, sys
from datetime import date

import numpy as np

HERE = os.path.dirname(__file__)
sys.path.insert(0, os.path.join(HERE, "..", "naytto")); sys.path.insert(0, HERE)
import build as B  # noqa: E402
from velka import EU27, NORD, ALL  # noqa: E402
from uudistuvuus import lt, per_geo  # noqa: E402

OUT = os.path.join(HERE, "..", "..", "src", "data", "vaeston-kuntotesti.json")
Z3, A3 = range(2022, 2025), range(2012, 2015)


def gather():
    I = {}
    _, x = B.eurostat_multi("demo_find", "indic_de=TOTFERRT&sinceTimePeriod=2012")
    I["1a"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("demo_gind", "indic_de=NATGROWRT&indic_de=CNMIGRATRT&sinceTimePeriod=2012")
    G = {}
    for k, v in x.items():
        G.setdefault(k[0], {})[k[-1]] = v
    I["1b"] = {g: lt(v, Z3, A3) for g, v in G["NATGROWRT"].items()}
    I["3a"] = {g: lt(v, Z3, A3) for g, v in G["CNMIGRATRT"].items()}
    # 2a työikäiset 2025 → 2050
    ages = "&".join(f"age=Y{a}" for a in range(20, 65))
    _, pp = B.eurostat_multi("proj_25np", f"sex=T&projection=BSL&unit=PER&{ages}&time=2025&time=2050&" + "&".join(f"geo={g}" for g in ALL))
    W = {}
    for k, v in pp.items():
        for y, val in v.items():
            W.setdefault(k[-1], {}).setdefault(y, 0.0)
            W[k[-1]][y] += val
    I["2a"] = {g: (100 * (v[2050] / v[2025] - 1), None, [2025, 2050]) for g, v in W.items() if 2025 in v and 2050 in v}
    _, od = B.eurostat_multi("proj_25ndbi", "indic_de=OLDDEP1&projection=BSL&time=2050")
    I["2b"] = {g: (v[2050], None, [2050, 2050]) for g, v in per_geo(od).items() if 2050 in v}
    # 3b työllisyysero kansalaisuuden mukaan
    _, er = B.eurostat_multi("lfsa_ergan", "age=Y20-64&sex=T&unit=PC&citizen=NAT&citizen=NEU27_2020_FOR&sinceTimePeriod=2012")
    E = {}
    for k, v in er.items():
        E.setdefault(k[-1], {})[k[3]] = v
    I["3b"] = {}
    for g, c in E.items():
        if "NAT" in c and "NEU27_2020_FOR" in c:
            gap = {y: c["NAT"][y] - c["NEU27_2020_FOR"][y] for y in c["NAT"] if y in c["NEU27_2020_FOR"]}
            r = lt(gap, Z3, A3)
            if r:
                I["3b"][g] = r
    # 4a terveet elinvuodet, 4b 55–64-vuotiaiden työllisyys
    _, hl = B.eurostat_multi("hlth_hlye", "hlth_hle=HLY_Y0&sex=T&sinceTimePeriod=2012")
    I["4a"] = {g: lt(v, Z3, A3) for g, v in per_geo(hl).items()}
    _, e55 = B.eurostat_multi("lfsi_emp_a", "indic_em=EMP_LFS&sex=T&age=Y55-64&unit=PC_POP&sinceTimePeriod=2012")
    I["4b"] = {g: lt(v, Z3, A3) for g, v in per_geo(e55).items()}
    # 5a 25–29-vuotiaiden työllisyys, 5b asumiskustannusrasite
    _, e25 = B.eurostat_multi("lfsa_ergan", "age=Y25-29&sex=T&unit=PC&citizen=TOTAL&sinceTimePeriod=2012")
    I["5a"] = {g: lt(v, Z3, A3) for g, v in per_geo(e25).items()}
    _, ho = B.eurostat_multi("ilc_lvho07a", "rskpovth=TOTAL&age=Y25-29&sex=T&unit=PC&sinceTimePeriod=2012")
    I["5b"] = {g: lt(v, Z3, A3) for g, v in per_geo(ho).items()}
    # 6a väestöosuus NUTS3-alueilla, joilla vanhushuoltosuhde ≥ 45 %
    _, od3 = B.eurostat_multi("demo_r_pjanind3", "indic_de=OLDDEP1&unit=PC&geoLevel=nuts3&sinceTimePeriod=2014")
    _, pop3 = B.eurostat_multi("demo_r_gind3", "indic_de=JAN&geoLevel=nuts3&sinceTimePeriod=2014")
    OD3, P3 = per_geo(od3), per_geo(pop3)
    I["6a"] = {}
    for g in ALL:
        regs = [r for r in OD3 if r.startswith(g) and len(r) == len(g) + 3 and r in P3 and not r.endswith("ZZZ")]
        if not regs:
            continue
        def share(y):
            ok = [r for r in regs if y in OD3[r] and y in P3[r]]
            if len(ok) < len(regs) * 0.9:
                return None
            tot = sum(P3[r][y] for r in ok)
            return 100 * sum(P3[r][y] for r in ok if OD3[r][y] >= 45) / tot
        yl = next((y for y in (2024, 2025, 2023) if share(y) is not None), None)
        if yl is None:
            continue
        s1, s0 = share(yl), share(2014)
        I["6a"][g] = (s1, (s1 - s0) if s0 is not None else None, [2014, yl])
    for c in I:
        I[c] = {g: v for g, v in I[c].items() if v is not None}
    return I


META = {
    "1a": {"dim": 1, "better": "high", "name": "Kokonaishedelmällisyys (lasta naista kohden)", "trend": "2012–14 → 2022–24", "unit": ""},
    "1b": {"dim": 1, "better": "high", "name": "Luonnollinen väestönmuutos, ‰", "trend": "2012–14 → 2022–24", "unit": "‰"},
    "2a": {"dim": 2, "better": "high", "name": "Työikäisten (20–64) määrän muutos 2025 → 2050, % (ennuste)", "trend": None, "unit": "%"},
    "2b": {"dim": 2, "better": "low", "name": "Vanhushuoltosuhde 2050, % (ennuste)", "trend": None, "unit": "%"},
    "3a": {"dim": 3, "better": "high", "name": "Nettomaahanmuutto, ‰", "trend": "2012–14 → 2022–24", "unit": "‰"},
    "3b": {"dim": 3, "better": "low", "name": "Työllisyysero: maan kansalaiset − EU:n ulkopuoliset, %-yks.", "trend": "2012–14 → 2022–24", "unit": "%-yks."},
    "4a": {"dim": 4, "better": "high", "name": "Terveet elinvuodet syntymähetkellä", "trend": "2012–14 → 2022–24", "unit": "v"},
    "4b": {"dim": 4, "better": "high", "name": "Työllisyysaste 55–64, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "5a": {"dim": 5, "better": "high", "name": "Työllisyysaste 25–29, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "5b": {"dim": 5, "better": "low", "name": "Asumiskustannusrasite 25–29-vuotiailla, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "6a": {"dim": 6, "better": "low", "name": "Väestöosuus alueilla, joilla vanhushuoltosuhde ≥ 45 %, %", "trend": "2014 → viimeisin, %-yks.", "unit": "%"},
}
DIMS = {1: "Syntyvyys", 2: "Työikäiset", 3: "Maahanmuutto ja kotoutuminen", 4: "Terveys ja työura", 5: "Nuoret aikuiset", 6: "Alueet"}
QUESTIONS = {1: "Syntyykö lapsia?", 2: "Riittääkö työikäisiä?", 3: "Vahvistaako maahanmuutto työvoimaa?", 4: "Jaksavatko ihmiset töissä?",
             5: "Pääsevätkö nuoret kiinni elämään?", 6: "Kestävätkö alueet?"}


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
    out = {"generated": str(date.today()), "rules": "docs/vaeston-kuntotesti.md", "meta": META, "dims": {str(k): {"name": v, "question": QUESTIONS[k]} for k, v in DIMS.items()},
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
