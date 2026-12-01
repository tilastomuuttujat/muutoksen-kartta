"""Velan kuntotesti (docs/velan-kuntotesti.md, säännöt kirjattu 1.12.2026).

Hakee mittarit Eurostatista ja AMECOsta, luokittelee jokaisen mittarin ja kohdan
(kunnossa / huomio / heikko) ja kirjoittaa tuloksen tiedostoon src/data/velan-kuntotesti.json.
Ajo: python3 scripts/kuntotesti/velka.py
"""
import json, math, os, re, sys, urllib.request
from datetime import date

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "naytto"))
import build as B  # noqa: E402  (yhteiset Eurostat-apufunktiot)

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "src", "data", "velan-kuntotesti.json")
EU27 = ["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "EL", "ES", "FI", "FR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK"]
NORD = ["FI", "SE", "DK", "NO"]
ALL = EU27 + ["NO"]
AMECO_NAMES = {"Austria": "AT", "Belgium": "BE", "Bulgaria": "BG", "Cyprus": "CY", "Czechia": "CZ", "Czech Republic": "CZ", "Germany": "DE", "Denmark": "DK",
               "Estonia": "EE", "Greece": "EL", "Spain": "ES", "Finland": "FI", "France": "FR", "Croatia": "HR", "Hungary": "HU", "Ireland": "IE", "Italy": "IT",
               "Lithuania": "LT", "Luxembourg": "LU", "Latvia": "LV", "Malta": "MT", "Netherlands": "NL", "Poland": "PL", "Portugal": "PT", "Romania": "RO",
               "Sweden": "SE", "Slovenia": "SI", "Slovakia": "SK", "Norway": "NO"}
AMECO_ISO3 = "AUT,BEL,BGR,CYP,CZE,DEU,DNK,EST,GRC,ESP,FIN,FRA,HRV,HUN,IRL,ITA,LTU,LUX,LVA,MLT,NLD,POL,PRT,ROU,SWE,SVN,SVK,NOR"


def ameco_all(var, years=range(2008, 2026)):
    url = f"https://ec.europa.eu/economy_finance/ameco/wq/series?fullVariable={var}&countries={AMECO_ISO3}&years={','.join(map(str, years))}&Lastyear=0&Yearorder=ASC"
    t = urllib.request.urlopen(url, timeout=120).read().decode("utf-8")
    head = re.findall(r"<th>([^<]*)</th>", t.split("</thead>")[0])[3:]
    out = {}
    for row in re.findall(r"<tr>(.*?)</tr>", t.split("<tbody>")[1], re.S):
        cells = re.findall(r"<td[^>]*>([^<]*)</td>", row)
        if cells and cells[0] in AMECO_NAMES:
            out[AMECO_NAMES[cells[0]]] = {int(y): float(v) for y, v in zip(head, cells[3:]) if v.strip() not in ("", "NA")}
    return out


def by_geo(data, **fixed):
    """eurostat_multi-tuloksesta {maa: {vuosi: arvo}} annetuilla ulottuvuusarvoilla (avaimen osat järjestyksessä)."""
    out = {}
    for k, v in data.items():
        if all(x in k for x in fixed.values()):
            out[k[-1]] = v
    return out


def avg(d, ys):
    xs = [d[y] for y in ys if y in d]
    return float(np.mean(xs)) if len(xs) >= max(1, len(list(ys)) // 2) else None


def gather():
    I = {}
    # 1a valtion velka
    _, q = B.eurostat_q("gov_10q_ggdebt", "na_item=GD&sector=S1311&unit=PC_GDP&sinceTimePeriod=2014-Q4")
    d1 = {k[-1]: {int(t[:4]): v for t, v in vv.items() if t.endswith("Q4")} for k, vv in q.items()}
    I["1a"] = {g: (d1[g].get(2024), (d1[g][2024] - d1[g][2014]) if 2024 in d1[g] and 2014 in d1[g] else None) for g in d1}
    # 2a valtion perusjäämä
    _, b9 = B.eurostat_multi("gov_10dd_edpt1", "na_item=B9&sector=S1311&unit=PC_GDP&sinceTimePeriod=2010")
    _, ip = B.eurostat_multi("gov_10a_main", "na_item=D41PAY&sector=S1311&unit=PC_GDP&sinceTimePeriod=2010")
    B9 = {k[-1]: v for k, v in b9.items()}; IP = {k[-1]: v for k, v in ip.items()}
    pb = {g: {y: B9[g][y] + IP[g][y] for y in B9[g] if y in IP.get(g, {})} for g in B9}
    I["2a"] = {g: (avg(pb[g], range(2015, 2025)), (avg(pb[g], range(2020, 2025)) - avg(pb[g], range(2010, 2015))) if avg(pb[g], range(2020, 2025)) is not None and avg(pb[g], range(2010, 2015)) is not None else None) for g in pb}
    # 2b rakenteellinen perusjäämä − sosiaaliturvarahastojen ylijäämä
    spb = ameco_all("1.0.319.0.UBLGBPS")
    _, ss = B.eurostat_multi("gov_10a_main", "na_item=B9&sector=S1314&unit=PC_GDP&sinceTimePeriod=2010")
    SS = {k[-1]: v for k, v in ss.items()}
    adj = {g: {y: spb[g][y] - SS.get(g, {}).get(y, 0.0) for y in spb[g] if y in SS.get(g, {})} for g in spb}
    I["2b"] = {g: (avg(adj[g], range(2015, 2025)), (avg(adj[g], range(2020, 2025)) - avg(adj[g], range(2010, 2015))) if avg(adj[g], range(2020, 2025)) is not None and avg(adj[g], range(2010, 2015)) is not None else None) for g in adj}
    # 3a investoinnit
    _, iv = B.eurostat_multi("gov_10a_main", "na_item=P51G&sector=S13&unit=PC_GDP&sinceTimePeriod=2010")
    IV = {k[-1]: v for k, v in iv.items()}
    I["3a"] = {g: (avg(IV[g], range(2015, 2025)), (avg(IV[g], range(2020, 2025)) - avg(IV[g], range(2010, 2015))) if avg(IV[g], range(2010, 2015)) is not None else None) for g in IV}
    # 3b koulutusmenot reaalisesti asukasta kohden
    _, ed = B.eurostat_multi("gov_10a_exp", "cofog99=GF09&na_item=TE&sector=S13&unit=PC_GDP&sinceTimePeriod=2013")
    _, pc = B.eurostat_multi("nama_10_pc", "na_item=B1GQ&unit=CLV10_EUR_HAB&sinceTimePeriod=2013")
    ED = {k[-1]: v for k, v in ed.items()}; PC = {k[-1]: v for k, v in pc.items()}
    I["3b"] = {}
    for g in ED:
        if g not in PC:
            continue
        ys = sorted(y for y in ED[g] if y in PC[g])
        if len(ys) < 4 or 2013 not in ys or 2014 not in ys:
            continue
        last = ys[-2:]
        a = np.mean([ED[g][y] * PC[g][y] for y in (2013, 2014)]); b = np.mean([ED[g][y] * PC[g][y] for y in last])
        I["3b"][g] = (float(100 * (b / a - 1)), None)
    # 4a korkomenot / vero- ja maksutulot
    _, tx = B.eurostat_multi("gov_10a_main", "sector=S13&unit=PC_GDP&na_item=D41PAY&na_item=D2REC&na_item=D5REC&na_item=D91REC&na_item=D61REC&sinceTimePeriod=2021")
    TX = {}
    for k, v in tx.items():
        TX.setdefault(k[-1], {})[k[2]] = v
    def ratio(g, y):
        t = TX[g]
        # Poikkeama: jos pääomaverot (D91REC) puuttuvat, ne lasketaan nollaksi (Ruotsi).
        try:
            return 100 * t["D41PAY"][y] / (t["D2REC"][y] + t["D5REC"][y] + t.get("D91REC", {}).get(y, 0.0) + t["D61REC"][y])
        except KeyError:
            return None
    I["4a"] = {g: (ratio(g, 2024), (ratio(g, 2024) - ratio(g, 2021)) if ratio(g, 2024) is not None and ratio(g, 2021) is not None else None) for g in TX}
    # 4b r − g
    # Poikkeama: gov_10dd_acd alkaa vasta 2021, joten korko on AMECOn implisiittinen korko (AYIGD).
    AC = ameco_all("1.0.0.0.AYIGD")
    _, gd = B.eurostat_multi("nama_10_gdp", "na_item=B1GQ&unit=CP_MNAC&sinceTimePeriod=2014")
    GD = {k[-1]: v for k, v in gd.items()}
    rg = {g: {y: AC[g][y] - 100 * (GD[g][y] / GD[g][y - 1] - 1) for y in AC[g] if y in GD.get(g, {}) and (y - 1) in GD.get(g, {})} for g in AC}
    I["4b"] = {g: (avg(rg[g], range(2022, 2025)), (avg(rg[g], range(2022, 2025)) - avg(rg[g], range(2015, 2020))) if avg(rg[g], range(2022, 2025)) is not None and avg(rg[g], range(2015, 2020)) is not None else None) for g in rg}
    # 5a takaukset
    _, gu = B.eurostat_multi("gov_cl_guar", "sector=S13&na_item=FGT&unit=PC_GDP")
    GU = {k[-1]: v for k, v in gu.items()}
    I["5a"] = {}
    for g, v in GU.items():
        yl = max((y for y in v if y <= 2024), default=None)
        if yl is None:
            continue
        I["5a"][g] = (v[yl], (v[yl] - v[2014]) if 2014 in v else None)
    # 5b vanhushuoltosuhteen kasvu
    _, od = B.eurostat_multi("proj_25ndbi", "indic_de=OLDDEP1&projection=BSL&time=2025&time=2050")
    OD = {k[-1]: v for k, v in od.items()}
    I["5b"] = {g: (v[2050] - v[2025], None) for g, v in OD.items() if 2025 in v and 2050 in v}
    # 6a lyhyt velka
    _, rm = B.eurostat_multi("gov_10dd_rmd", "sector=S13&na_item=GD&unit=MIO_EUR&maturity=TOTAL&maturity=Y_LE1&sinceTimePeriod=2014")
    RM = {}
    for k, v in rm.items():
        RM.setdefault(k[-1], {})[k[1]] = v
    def short(g, y):
        try:
            return 100 * RM[g]["Y_LE1"][y] / RM[g]["TOTAL"][y]
        except KeyError:
            return None
    # Poikkeama: taulu alkaa 2021–2022, joten suunta on 2022 → 2024.
    I["6a"] = {g: (short(g, 2024), (short(g, 2024) - short(g, 2022)) if short(g, 2024) is not None and short(g, 2022) is not None else None) for g in RM}
    # 6b ulkomaiset haltijat
    _, hd = B.eurostat_multi("gov_10dd_ggd", "na_item=GD&sector=S13&maturity=TOTAL&unit=MIO_NAC&sector2=S2&sector2=S1_S2&sinceTimePeriod=2014")
    HD = {}
    for k, v in hd.items():
        HD.setdefault(k[-1], {})[k[1]] = v
    def foreign(g, y):
        try:
            return 100 * HD[g]["S2"][y] / HD[g]["S1_S2"][y]
        except KeyError:
            return None
    I["6b"] = {g: (foreign(g, 2024), (foreign(g, 2024) - foreign(g, 2022)) if foreign(g, 2024) is not None and foreign(g, 2022) is not None else None) for g in HD}
    # 6c työikäiset 2025 → 2050
    ages = "&".join(f"age=Y{a}" for a in range(20, 65))
    _, pp = B.eurostat_multi("proj_25np", f"sex=T&projection=BSL&unit=PER&{ages}&time=2025&time=2050&" + "&".join(f"geo={g}" for g in ALL))
    W = {}
    for k, v in pp.items():
        for y, x in v.items():
            W.setdefault(k[-1], {}).setdefault(y, 0.0)
            W[k[-1]][y] += x
    I["6c"] = {g: (100 * (v[2050] / v[2025] - 1), None) for g, v in W.items() if 2025 in v and 2050 in v}
    return I


META = {
    "1a": {"dim": 1, "better": "low", "name": "Valtion velka, % BKT:sta (2024)", "trend": "muutos 2014 → 2024, %-yks.", "unit": "%"},
    "2a": {"dim": 2, "better": "high", "name": "Valtion perusjäämä, % BKT:sta (ka. 2015–2024)", "trend": "2010–14 → 2020–24, %-yks.", "unit": "%"},
    "2b": {"dim": 2, "better": "high", "name": "Rakenteellinen perusjäämä ilman sosiaaliturvarahastojen ylijäämää (ka. 2015–2024)", "trend": "2010–14 → 2020–24, %-yks.", "unit": "%"},
    "3a": {"dim": 3, "better": "high", "name": "Julkiset investoinnit, % BKT:sta (ka. 2015–2024)", "trend": "2010–14 → 2020–24, %-yks.", "unit": "%"},
    "3b": {"dim": 3, "better": "high", "name": "Koulutusmenot, reaalimuutos asukasta kohden (2013–14 → viimeisin)", "trend": None, "unit": "%"},
    "4a": {"dim": 4, "better": "low", "name": "Korkomenot, % vero- ja maksutuloista (2024)", "trend": "muutos 2021 → 2024, %-yks.", "unit": "%"},
    "4b": {"dim": 4, "better": "low", "name": "Velan korko miinus nimellinen kasvu, r − g (ka. 2022–2024)", "trend": "2015–19 → 2022–24, %-yks.", "unit": "%-yks."},
    "5a": {"dim": 5, "better": "low", "name": "Julkiset takaukset, % BKT:sta (2024)", "trend": "muutos 2014 → 2024, %-yks.", "unit": "%"},
    "5b": {"dim": 5, "better": "low", "name": "Vanhushuoltosuhteen kasvu 2025 → 2050 (ennuste)", "trend": None, "unit": "%-yks."},
    "6a": {"dim": 6, "better": "low", "name": "Enintään vuoden velan osuus julkisesta velasta (2024)", "trend": "muutos 2022 → 2024, %-yks.", "unit": "%"},
    "6b": {"dim": 6, "better": "low", "name": "Ulkomaisten haltijoiden osuus julkisesta velasta (2024)", "trend": "muutos 2022 → 2024, %-yks.", "unit": "%"},
    "6c": {"dim": 6, "better": "high", "name": "Työikäisten (20–64) määrän muutos 2025 → 2050 (ennuste)", "trend": None, "unit": "%"},
}
DIMS = {1: "Määrä", 2: "Syntytapa", 3: "Käyttö", 4: "Kestävyys", 5: "Näkymätön", 6: "Kantajat"}
QUESTIONS = {1: "Paljonko velkaa on?", 2: "Syntyikö velka pysyvästä alijäämästä?", 3: "Rakensiko velka tulevaa?", 4: "Kantaako talous velan?",
             5: "Mitä velkaa ei näy?", 6: "Kuka velan kantaa ja kuinka herkkä se on?"}


def score(code, g, I):
    """Säännöt docs/velan-kuntotesti.md: 2 = kunnossa, 1 = huomio, 0 = heikko."""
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
    worsened = None if (m["trend"] is None or trend is None) else (good(trend) < -0.5)
    if nmed is not None and good(level) >= good(nmed) and not worsened:
        s = 2
    elif m["trend"] is not None and trend is not None:
        s = 0 if (emed is not None and good(level) < good(emed) and worsened) else 1
    else:
        s = 0 if (worst_q is not None and good(level) <= worst_q) else 1
    return {"score": s, "level": round(level, 2), "trend": None if trend is None else round(trend, 2), "nordicMedian": None if nmed is None else round(nmed, 2),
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
    out = {"generated": str(date.today()), "rules": "docs/velan-kuntotesti.md", "meta": META, "dims": {str(k): {"name": v, "question": QUESTIONS[k]} for k, v in DIMS.items()},
           "countries": NORD, "results": res,
           "euValues": {c: {g: (None if v[0] is None else round(v[0], 2)) for g, v in I[c].items() if g in ALL} for c in META}}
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
