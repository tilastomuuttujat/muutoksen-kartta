#!/usr/bin/env python3
"""Pohjoismainen peili: Vapaa-aika-teeman täydennyssarjat -> src/data/peili2-vapaa-aika.json.

Säännöt: docs/pohjoismainen-peili-2.md, lisäys 15.12.2026 (Vapaa-aika-teema).
Raakatiedostot haetaan hakemistoon scan-data/peili2-vapaa-aika/ (ei versionhallintaan), jos niitä ei ole.
Käytä uudelleenhakuun: --hae.
"""
import csv, hashlib, io, json, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "scan-data/peili2-vapaa-aika"
OUT = ROOT / "src/data/peili2-vapaa-aika.json"
MAAT = {"FIN": "FI", "SWE": "SE", "DNK": "DK", "NOR": "NO"}
ALKU, LOPPU = 1850, 2024
OECD = "https://sdmx.oecd.org/public/rest/data/"
LAHTEET = {
    "pag.csv": OECD + "OECD.ELS.SPD,DSD_PAG@DF_PAG,1.0/FIN+SWE+DNK+NOR.A.EYLME...._Z?format=csvfile",
    "t5a.csv": OECD + "OECD.SDD.NAD,DSD_NAMAIN10@DF_TABLE5A_T501,2.0/A.FIN+SWE+DNK+NOR..........?format=csvfile",
    "autot.json": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/road_eqs_carhab"
    "?geo=FI&geo=SE&geo=DK&geo=NO&unit=NR",
}


def hae(nimi):
    p = RAW / nimi
    if "--hae" in sys.argv or not p.exists():
        RAW.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(LAHTEET[nimi], headers={"User-Agent": "peili-build/1.0"})
        p.write_bytes(urllib.request.urlopen(req, timeout=180).read())
    return p


def sig(x):
    return float(f"{x:.6g}")


def sarja(arvot):
    """{maa: {vuosi: arvo}} -> työkirjan muoto {maa: [ensimmäinen vuosi, arvot]}."""
    out = {}
    for m in MAAT:
        v = {y: a for y, a in arvot.get(m, {}).items() if ALKU <= y <= LOPPU}
        if not v:
            out[m] = [ALKU, []]
            continue
        a, b = min(v), max(v)
        out[m] = [a, [sig(v[y]) if y in v else None for y in range(a, b + 1)]]
    return out


tarkistus = {}


def lue(nimi):
    p = hae(nimi)
    tarkistus[nimi] = hashlib.sha256(p.read_bytes()).hexdigest()
    return p.read_text(encoding="utf-8-sig")


# 1) Odotettavissa olevat vuodet työelämästä poistumisen jälkeen: miesten ja naisten keskiarvo.
eylme = {}
for r in csv.DictReader(io.StringIO(lue("pag.csv"))):
    if r["MEASURE"] != "EYLME" or r["SEX"] not in ("M", "F") or r["OBS_VALUE"] == "":
        continue
    eylme.setdefault(r["REF_AREA"], {}).setdefault(int(r["TIME_PERIOD"][:4]), {})[r["SEX"]] = float(r["OBS_VALUE"])
eylme = {m: {y: (d["M"] + d["F"]) / 2 for y, d in ys.items() if len(d) == 2} for m, ys in eylme.items()}

# 2) CP09 / kaikki kulutusmenot, käyvin hinnoin (COICOP 2018).
kul = {}
for r in csv.DictReader(io.StringIO(lue("t5a.csv"))):
    if r["PRICE_BASE"] != "V" or r["UNIT_MEASURE"] != "XDC" or r["EXPENDITURE"] not in ("CP09", "_T"):
        continue
    if r["OBS_VALUE"] == "":
        continue
    kul.setdefault(r["REF_AREA"], {}).setdefault(int(r["TIME_PERIOD"]), {})[r["EXPENDITURE"]] = float(r["OBS_VALUE"])
cp09 = {m: {y: 100 * d["CP09"] / d["_T"] for y, d in ys.items() if "CP09" in d and d.get("_T")} for m, ys in kul.items()}

# 3) Henkilöautot / 1000 asukasta (Eurostat JSON-stat). Haetaan ja tarkistetaan, mutta ei julkaista:
#    Suomen luku sisältää liikennekäytöstä poistetut autot (tarkennus 15.12.2026 säännöissä).
j = json.loads(lue("autot.json"))
dims, koko = j["id"], j["size"]
idx = {d: j["dimension"][d]["category"]["index"] for d in dims}
inv = {d: {v: k for k, v in idx[d].items()} for d in dims}
autot = {}
for k, v in j["value"].items():
    k, pos = int(k), {}
    for d, n in zip(reversed(dims), reversed(koko)):
        pos[d] = inv[d][k % n]
        k //= n
    maa = next(m for m, g in MAAT.items() if g == pos["geo"])
    autot.setdefault(maa, {})[int(pos["time"])] = float(v)

LIS = "CC BY 4.0"
sarjat = [
    dict(id="oecd_eylme", nimi="Odotettavissa olevat vuodet työelämästä poistumisen jälkeen", yksikko="vuotta",
         lahde="OECD – Pensions at a Glance (DSD_PAG@DF_PAG, EYLME)", lisenssi=LIS, laji="täydennys",
         huom="Miesten ja naisten keskiarvo.", d=sarja(eylme)),
    dict(id="oecd_cp09", nimi="Vapaa-aika, urheilu ja kulttuuri kotitalouksien kulutusmenoista", yksikko="%",
         lahde="OECD – Annual household final consumption expenditure by purpose (COICOP 2018), CP09 / yhteensä",
         lisenssi=LIS, laji="täydennys", huom="Käyvin hinnoin.", d=sarja(cp09)),
]
for s in sarjat:
    s.update(teema="Vapaa-aika", muunnos="taso", rinnakkainen=False, taydennys=True)
    for m in MAAT:
        if not s["d"][m][1]:
            sys.exit(f"Tyhjä sarja: {s['id']} {m}")
OUT.write_text(json.dumps(dict(teema="Vapaa-aika", lisaksi={"pwt_avh": "Vapaa-aika"}, raakatiedostot=tarkistus,
                               sarjat=sarjat), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
for s in sarjat:
    print(s["id"], {m: (c[0], c[0] + len(c[1]) - 1) for m, c in s["d"].items()})
