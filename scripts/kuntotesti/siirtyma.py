"""Siirtymän kuntotesti (docs/siirtyman-kuntotesti.md, säännöt kirjattu 1.12.2026).

Samat tulossäännöt kuin muissa kuntotesteissä. Tulos: src/data/siirtyman-kuntotesti.json.
Ajo: python3 scripts/kuntotesti/siirtyma.py
"""
import json, math, os, sys
from datetime import date

import numpy as np

HERE = os.path.dirname(__file__)
sys.path.insert(0, os.path.join(HERE, "..", "naytto")); sys.path.insert(0, HERE)
import build as B  # noqa: E402
from velka import EU27, NORD, ALL  # noqa: E402
from uudistuvuus import lt, per_geo  # noqa: E402

OUT = os.path.join(HERE, "..", "..", "src", "data", "siirtyman-kuntotesti.json")
Z3, A3 = range(2022, 2025), range(2012, 2015)


def gather():
    I = {}
    # 1a ja 6a: siirtymät neljänneksittäin → vuosikeskiarvot
    for code, ws in (("1a", "UNE_EMP"), ("6a", "UNE_INAC")):
        fl = B.lfs_flows(ws)
        I[code] = {}
        for g, d in fl.items():
            ann = {}
            for q, v in d.items():
                ann.setdefault(int(q[:4]), []).append(v)
            ann = {y: float(np.mean(v)) for y, v in ann.items() if len(v) == 4}
            r = lt(ann, Z3, A3)
            if r:
                I[code][g] = r
    _, x = B.eurostat_multi("une_ltu_a", "indic_em=VLTU&age=Y15-74&sex=T&unit=PC_UNE&sinceTimePeriod=2012")
    I["1b"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    # 2a Beveridge-sijaintiluku
    _, u = B.eurostat_multi("une_rt_a", "age=Y15-74&sex=T&unit=PC_ACT&sinceTimePeriod=2012")
    _, v = B.eurostat_multi("jvs_a_rate_r2", "nace_r2=B-N&sizeclas=TOTAL&unit=AVG_A&sinceTimePeriod=2012")
    U, V = per_geo(u), per_geo(v)
    I["2a"] = {}
    for g in U:
        if g in V:
            pos = {y: math.log(U[g][y]) + math.log(V[g][y]) for y in U[g] if y in V[g] and U[g][y] > 0 and V[g][y] > 0}
            r = lt(pos, Z3, A3)
            if r:
                I["2a"][g] = r
    # 2b korkeasti koulutettujen pitkäaikaistyöttömyys (vain taso)
    _, x = B.eurostat_multi("lfst_r_lfu2ltu", "isced11=ED5-8&sex=T&age=Y15-74&unit=PC_UNE&sinceTimePeriod=2021&" + "&".join(f"geo={g}" for g in ALL))
    I["2b"] = {}
    for g, d in per_geo(x).items():
        r = lt(d, Z3, range(0))
        if r:
            I["2b"][g] = (r[0], None, r[2])
    # 3a, 3b palvelut (ESSPROS, kuten H53)
    ACT = ["KND_PSJOB", "KND_VT", "CASH_P_VT_ALL", "CASH_LUMP_VT_ALL"]; PAS = ["CASH_P_UNE_FULL", "CASH_P_UNE_PART"]
    _, ex = B.eurostat_multi("spr_exp_fun", "&".join(f"spdep={s}" for s in ACT + PAS) + "&spscheme=TOTAL&spdepm=TOTAL&unit=MIO_PPS&sinceTimePeriod=2012")
    _, un = B.eurostat_multi("lfsa_ugad", "age=Y15-74&sex=T&duration=TOTAL&unit=THS_PER&sinceTimePeriod=2012")
    E = {}
    for k, val in ex.items():
        E.setdefault(k[-1], {})[k[1]] = val
    UN = per_geo(un)
    I["3a"], I["3b"] = {}, {}
    for g, d in E.items():
        ys = [y for y in range(2012, 2026) if any(y in d.get(s, {}) for s in ACT) and any(y in d.get(s, {}) for s in PAS)]
        act = {y: sum(d.get(s, {}).get(y, 0.0) for s in ACT) for y in ys}; pas = {y: sum(d.get(s, {}).get(y, 0.0) for s in PAS) for y in ys}
        share = {y: 100 * act[y] / (act[y] + pas[y]) for y in ys if act[y] + pas[y] > 0}
        per = {y: act[y] * 1e6 / (UN[g][y] * 1e3) for y in ys if g in UN and y in UN[g] and UN[g][y] > 0}
        r1, r2 = lt(share, Z3, A3), lt(per, Z3, A3)
        if r1:
            I["3a"][g] = r1
        if r2:
            I["3b"][g] = r2
    # 4a, 4b koulutukseen osallistuminen
    _, x = B.eurostat_multi("trng_lfse_02", "sex=T&wstatus=UNE&age=Y25-64&unit=PC&sinceTimePeriod=2012")
    I["4a"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("trng_lfse_03", "sex=T&isced11=ED0-2&age=Y25-64&unit=PC&sinceTimePeriod=2012")
    I["4b"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    # 5a, 5b kannustimet
    _, x = B.eurostat_multi("earn_nt_unemtrp", "unit=RT&sinceTimePeriod=2012")
    I["5a"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    _, x = B.eurostat_multi("earn_nt_lowwtrp", "unit=RT&ecase=P1_NCH_AW33-67&sinceTimePeriod=2012")
    I["5b"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    # 6b NEET
    _, x = B.eurostat_multi("edat_lfse_20", "sex=T&age=Y15-29&training=NO_FE_NO_NFE&wstatus=NEMP&unit=PC&sinceTimePeriod=2012")
    I["6b"] = {g: lt(v, Z3, A3) for g, v in per_geo(x).items()}
    for c in I:
        I[c] = {g: v for g, v in I[c].items() if v is not None}
    return I


META = {
    "1a": {"dim": 1, "better": "high", "name": "Työttömistä seuraavalla neljänneksellä töissä, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "1b": {"dim": 1, "better": "low", "name": "Yli kaksi vuotta työttömänä olleiden osuus työttömistä, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "2a": {"dim": 2, "better": "low", "name": "Beveridge-sijaintiluku ln(työttömyysaste) + ln(avointen paikkojen aste)", "trend": "2012–14 → 2022–24", "unit": ""},
    "2b": {"dim": 2, "better": "low", "name": "Korkeasti koulutettujen pitkäaikaistyöttömien osuus työttömistä, %", "trend": None, "unit": "%"},
    "3a": {"dim": 3, "better": "high", "name": "Työnvälityksen ja koulutuksen osuus työttömyysmenoista, %", "trend": "2012–14 → viimeisimmät, %-yks.", "unit": "%"},
    "3b": {"dim": 3, "better": "high", "name": "Työnvälitys ja koulutus työtöntä kohden, PPS", "trend": "2012–14 → viimeisimmät", "unit": "PPS"},
    "4a": {"dim": 4, "better": "high", "name": "Työttömien osallistuminen koulutukseen (4 viikkoa), 25–64, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "4b": {"dim": 4, "better": "high", "name": "Perusasteen varassa olevien osallistuminen koulutukseen, 25–64, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "5a": {"dim": 5, "better": "low", "name": "Työttömyysloukku: osuus ansiosta veroihin ja menetettyihin etuuksiin, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "5b": {"dim": 5, "better": "low", "name": "Matalapalkkaloukku, yksin asuva (33 → 67 % keskiansiosta), %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "6a": {"dim": 6, "better": "low", "name": "Työttömistä seuraavalla neljänneksellä työvoiman ulkopuolella, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "6b": {"dim": 6, "better": "low", "name": "Nuoret ilman työtä tai koulutusta (NEET), 15–29, %", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
}
DIMS = {1: "Nopeus", 2: "Kohtaanto", 3: "Palvelut", 4: "Osaamisen päivitys reunalla", 5: "Kannustimet", 6: "Ulkopuolelle jääminen"}
QUESTIONS = {1: "Kuinka nopeasti työttömyydestä pääsee pois?", 2: "Kohtaavatko työttömät ja avoimet paikat?", 3: "Auttaako julkinen raha paluuta?",
             4: "Päivitetäänkö niiden osaamista, joiden osaaminen vanhenee nopeimmin?", 5: "Kannattaako työn vastaanottaminen?", 6: "Jääkö osa kokonaan pois?"}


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
    out = {"generated": str(date.today()), "rules": "docs/siirtyman-kuntotesti.md", "meta": META, "dims": {str(k): {"name": v, "question": QUESTIONS[k]} for k, v in DIMS.items()},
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
