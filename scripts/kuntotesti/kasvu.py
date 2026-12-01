"""Kasvun kuntotesti (docs/kasvun-kuntotesti.md, säännöt kirjattu 1.12.2026).

Hakee mittarit Eurostatista ja AMECOsta, luokittelee jokaisen mittarin ja kohdan
(kunnossa / huomio / heikko) samoilla säännöillä kuin velan kuntotesti ja kirjoittaa tuloksen
tiedostoon src/data/kasvun-kuntotesti.json.
Ajo: python3 scripts/kuntotesti/kasvu.py
"""
import json, math, os, sys
from datetime import date

import numpy as np

HERE = os.path.dirname(__file__)
sys.path.insert(0, os.path.join(HERE, "..", "naytto")); sys.path.insert(0, HERE)
import build as B  # noqa: E402
from velka import EU27, NORD, ALL, ameco_all, avg  # noqa: E402

OUT = os.path.join(HERE, "..", "..", "src", "data", "kasvun-kuntotesti.json")
A, Z = range(2012, 2015), range(2022, 2025)
A64 = ["A01", "A02", "A03", "B", "C10-C12", "C13-C15", "C16", "C17", "C18", "C19", "C20", "C21", "C22", "C23", "C24", "C25", "C26", "C27", "C28", "C29", "C30",
       "C31_C32", "C33", "D", "E36", "E37-E39", "F", "G45", "G46", "G47", "H49", "H50", "H51", "H52", "H53", "I", "J58", "J59_J60", "J61", "J62_J63", "K64", "K65",
       "K66", "L", "M69_M70", "M71", "M72", "M73", "M74_M75", "N77", "N78", "N79", "N80-N82", "O", "P", "Q86", "Q87_Q88", "R90-R92", "R93", "S94", "S95", "S96", "T", "U"]


def lvl_trend(d, better_years=Z, base_years=A):
    a, b = avg(d, better_years), avg(d, base_years)
    return (a, (a - b) if a is not None and b is not None else None)


def qavg(d, years):
    xs = [v for q, v in d.items() if int(q[:4]) in years]
    return float(np.mean(xs)) if len(xs) >= 2 * len(list(years)) else None


def gather():
    I = {}
    # 1a ja 4b: siirtymät
    UE, UI = B.lfs_flows("UNE_EMP"), B.lfs_flows("UNE_INAC")
    for code, src in (("1a", UE), ("4b", UI)):
        I[code] = {}
        for g, d in src.items():
            a, b = qavg(d, Z), qavg(d, A)
            if a is not None:
                I[code][g] = (a, (a - b) if b is not None else None)
    # 1b pitkäaikaistyöttömyys
    _, lt = B.eurostat_multi("une_ltu_a", "indic_em=LTU&age=Y15-74&sex=T&unit=PC_UNE&sinceTimePeriod=2012")
    I["1b"] = {k[-1]: lvl_trend(v) for k, v in lt.items()}
    # 1c työllisyysaste
    _, er = B.eurostat_multi("lfsi_emp_a", "indic_em=EMP_LFS&sex=T&age=Y20-64&unit=PC_POP&sinceTimePeriod=2012")
    I["1c"] = {k[-1]: lvl_trend(v) for k, v in er.items()}
    # 2a, 2b tulot
    _, md = B.eurostat_multi("ilc_di03", "age=TOTAL&sex=T&statinfo=MED_EI&unit=NAC&sinceTimePeriod=2013")
    _, d1 = B.eurostat_multi("ilc_di01", "quant_inc=D1&statinfo=TC&unit=NAC&sinceTimePeriod=2013")
    _, hc = B.eurostat_multi("prc_hicp_aind", "coicop=CP00&unit=INX_A_AVG&sinceTimePeriod=2013")
    _, pc = B.eurostat_multi("nama_10_pc", "na_item=B1GQ&unit=CLV10_EUR_HAB&sinceTimePeriod=2013")
    MD = {k[-1]: v for k, v in md.items()}; D1 = {k[-1]: v for k, v in d1.items()}; HC = {k[-1]: v for k, v in hc.items()}; PC = {k[-1]: v for k, v in pc.items()}
    S, E = (2013, 2014), (2023, 2024)
    def real_growth(d, g):
        try:
            a = np.mean([d[y] / HC[g][y] for y in S]); b = np.mean([d[y] / HC[g][y] for y in E])
            return 100 * (b / a - 1)
        except KeyError:
            return None
    I["2a"], I["2b"] = {}, {}
    for g in MD:
        m = real_growth(MD[g], g)
        try:
            gp = 100 * (np.mean([PC[g][y] for y in E]) / np.mean([PC[g][y] for y in S]) - 1)
        except KeyError:
            gp = None
        if m is not None and gp is not None:
            I["2a"][g] = (float(m - gp), None)
        if g in D1:
            p = real_growth(D1[g], g)
            if m is not None and p is not None:
                I["2b"][g] = (float(p - m), None)
    # 3a ensitulo ulkomailta
    _, bp = B.eurostat_multi("bop_c6_a", "currency=MIO_EUR&partner=WRL_REST&sector10=S1&sectpart=S1&bop_item=IN1&stk_flow=BAL&sinceTimePeriod=2012")
    _, ge = B.eurostat_multi("nama_10_gdp", "na_item=B1GQ&na_item=D1&unit=CP_MEUR&sinceTimePeriod=2012")
    GE = {}
    for k, v in ge.items():
        GE.setdefault(k[-1], {})[k[1]] = v
    BP = {k[-1]: v for k, v in bp.items()}
    I["3a"] = {g: lvl_trend({y: 100 * v[y] / GE[g]["B1GQ"][y] for y in v if y in GE.get(g, {}).get("B1GQ", {})}) for g, v in BP.items() if g in GE}
    I["3b"] = {g: lvl_trend({y: 100 * x["D1"][y] / x["B1GQ"][y] for y in x.get("D1", {}) if y in x.get("B1GQ", {})}) for g, x in GE.items() if "D1" in x}
    # 4a rakenteellinen perusjäämä ilman sosiaaliturvarahastoja
    spb = ameco_all("1.0.319.0.UBLGBPS")
    _, ss = B.eurostat_multi("gov_10a_main", "na_item=B9&sector=S1314&unit=PC_GDP&sinceTimePeriod=2012")
    SS = {k[-1]: v for k, v in ss.items()}
    I["4a"] = {g: lvl_trend({y: spb[g][y] - SS[g][y] for y in spb[g] if y in SS.get(g, {})}) for g in spb if g in SS}
    # 5a, 5b leveys
    I["5a"], I["5b"] = {}, {}
    for g in ALL:
        try:
            _, va = B.eurostat_multi("nama_10_a64", f"geo={g}&na_item=B1G&unit=CLV15_MEUR&time=2014&time=2024&" + "&".join(f"nace_r2={c}" for c in A64))
        except Exception:
            continue
        contrib = sorted((v[2024] - v[2014] for k, v in va.items() if 2014 in v and 2024 in v and v[2024] - v[2014] > 0), reverse=True)
        tot = sum(contrib)
        if tot <= 0 or len(contrib) < 5:
            continue
        I["5a"][g] = (100 * contrib[0] / tot, None)
        acc, n = 0.0, 0
        for c in contrib:
            acc += c; n += 1
            if acc >= 0.8 * tot:
                break
        I["5b"][g] = (float(n), None)
    # 6a, 6b luonto
    _, gh = B.eurostat_multi("env_air_gge", "airpol=GHG&unit=THS_T&src_crf=TOTX4_MEMO&src_crf=CRF4&sinceTimePeriod=2013")
    GH = {}
    for k, v in gh.items():
        GH.setdefault(k[-1], {})[k[2]] = v
    I["6a"], I["6b"] = {}, {}
    for g, x in GH.items():
        t = x.get("TOTX4_MEMO", {}); l4 = x.get("CRF4", {})
        if 2013 in t and 2023 in t:
            I["6a"][g] = (100 * (t[2023] / t[2013] - 1), None)
        if 2013 in t and 2023 in t and 2013 in l4 and 2023 in l4:
            s23, s13 = -100 * l4[2023] / t[2023], -100 * l4[2013] / t[2013]
            I["6b"][g] = (s23, s23 - s13)
    return I


META = {
    "1a": {"dim": 1, "better": "high", "name": "Työttömistä seuraavalla neljänneksellä töissä, % (ka. 2022–2024)", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "1b": {"dim": 1, "better": "low", "name": "Pitkäaikaistyöttömien osuus työttömistä, % (ka. 2022–2024)", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "1c": {"dim": 1, "better": "high", "name": "Työllisyysaste 20–64, % (ka. 2022–2024)", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "2a": {"dim": 2, "better": "high", "name": "Mediaanitulon reaalikasvu miinus BKT:n kasvu asukasta kohden (2013–14 → 2023–24), %-yks.", "trend": None, "unit": "%-yks."},
    "2b": {"dim": 2, "better": "high", "name": "Pienituloisimman kymmenyksen rajan kasvu miinus mediaanin kasvu (2013–14 → 2023–24), %-yks.", "trend": None, "unit": "%-yks."},
    "3a": {"dim": 3, "better": "high", "name": "Nettotulot ulkomailta (ensitulo), % BKT:sta (ka. 2022–2024)", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "3b": {"dim": 3, "better": "high", "name": "Palkansaajakorvaukset, % BKT:sta (ka. 2022–2024)", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "4a": {"dim": 4, "better": "high", "name": "Rakenteellinen perusjäämä ilman sosiaaliturvarahastojen ylijäämää (ka. 2022–2024)", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "4b": {"dim": 4, "better": "low", "name": "Työttömistä seuraavalla neljänneksellä työvoiman ulkopuolella, % (ka. 2022–2024)", "trend": "2012–14 → 2022–24, %-yks.", "unit": "%"},
    "5a": {"dim": 5, "better": "low", "name": "Suurimman toimialan osuus arvonlisän kasvusta, % (2014 → 2024)", "trend": None, "unit": "%"},
    "5b": {"dim": 5, "better": "high", "name": "Toimialoja, joiden kasvu kattaa 80 % kasvusta (2014 → 2024)", "trend": None, "unit": "kpl"},
    "6a": {"dim": 6, "better": "low", "name": "Kasvihuonepäästöjen muutos ilman maankäyttösektoria, % (2013 → 2023)", "trend": None, "unit": "%"},
    "6b": {"dim": 6, "better": "high", "name": "Maankäyttösektorin nettonielu, % päästöistä (2023)", "trend": "2013 → 2023, %-yks.", "unit": "%"},
}
DIMS = {1: "Työ", 2: "Tulot", 3: "Jääminen", 4: "Kestävyys", 5: "Leveys", 6: "Luonto"}
QUESTIONS = {1: "Pääsevätkö ihmiset mukaan?", 2: "Kulkeeko kasvu kotitalouksiin?", 3: "Jääkö arvo maahan?", 4: "Kantaako kasvu itsensä?",
             5: "Nojaako kasvu moneen?", 6: "Säilyykö perusta?"}


def score(code, g, I):
    """Samat säännöt kuin velan kuntotestissä (docs/kasvun-kuntotesti.md)."""
    m = META[code]; vals = I[code]
    if g not in vals or vals[g][0] is None:
        return None
    good = (lambda v: v) if m["better"] == "high" else (lambda v: -v)
    level, trend = vals[g]
    peers = [vals[c][0] for c in NORD if c != g and c in vals and vals[c][0] is not None]
    eu = [vals[c][0] for c in EU27 if c in vals and vals[c][0] is not None]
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
            "euMedian": None if emed is None else round(emed, 2), "worsened": worsened, "nEU": len(eu)}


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
    # Taustatieto (ei osa testiä): kasvun määrä, reaali-BKT asukasta kohden 2014 → 2024.
    _, pc = B.eurostat_multi("nama_10_pc", "na_item=B1GQ&unit=CLV10_EUR_HAB&time=2014&time=2024&" + "&".join(f"geo={g}" for g in NORD))
    context = {k[-1]: round(100 * (v[2024] / v[2014] - 1), 1) for k, v in pc.items() if 2014 in v and 2024 in v}
    out = {"generated": str(date.today()), "rules": "docs/kasvun-kuntotesti.md", "context": {"label": "Reaali-BKT asukasta kohden 2014 → 2024, % (taustatieto, ei osa testiä)", "values": context}, "meta": META, "dims": {str(k): {"name": v, "question": QUESTIONS[k]} for k, v in DIMS.items()},
           "countries": NORD, "results": res,
           "euValues": {c: {g: (None if v[0] is None else round(float(v[0]), 2)) for g, v in I[c].items() if g in ALL} for c in META}}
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
