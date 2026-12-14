"""Pohjoismaiden pitkät makrosarjat Global Macro Databasesta (julkaisu 2026_09).

Ajo:  python3 scripts/pohjoismaat-macro/build.py <polku/GMD_2026_09_csv.zip | polku/GMD.csv>
Kirjoittaa src/data/pohjoismaat-macro.json. GMD-tiedostoa itseään ei tallenneta repoon.

Rajaukset (docs/pohjoismaat-macro.md):
- maat FIN, SWE, NOR, DNK
- vuodet 1860–2024: Suomen BKT-sarjat alkavat 1860, ja 2025– jätetään pois
  (julkaisussa 2026– on merkitty ennusteiksi; 2025 jätetään varmuuden vuoksi pois)
- arvot sellaisinaan, pyöristys kuuteen merkitsevään numeroon, puuttuva = null
"""
import hashlib, io, json, math, os, sys, zipfile
import pandas as pd

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "src", "data", "pohjoismaat-macro.json")
SHA = "3b11e6d1ef0e74961d97eaf414a54e190805246ad6ee7750ebc91d8bca627dbf"
COUNTRIES = {"FIN": "Suomi", "SWE": "Ruotsi", "NOR": "Norja", "DNK": "Tanska"}
FIRST, LAST = 1860, 2024

# vertailu: "taso" = tasoja voi verrata maiden välillä; "oma" = kansallinen valuutta tai
# maakohtainen indeksi, vertaa vain muutoksia omasta perusvuodesta; "kriisi" = 0/1-merkintä
VARS = [
    ("rGDP", "Reaalinen BKT", "milj. kansallista valuuttaa, kiintein hinnoin", "tuotanto", "oma"),
    ("rGDP_pc", "Reaalinen BKT asukasta kohden", "kansallista valuuttaa, kiintein hinnoin", "tuotanto", "oma"),
    ("rGDP_pc_USD", "Reaalinen BKT asukasta kohden (USD)", "Yhdysvaltain dollaria, kiintein hinnoin", "tuotanto", "taso"),
    ("pop", "Väestö", "milj. henkeä", "tuotanto", "taso"),
    ("unemp", "Työttömyysaste", "%", "tyo-ja-hinnat", "taso"),
    ("infl", "Inflaatio", "% vuodessa", "tyo-ja-hinnat", "taso"),
    ("CPI", "Kuluttajahintaindeksi", "indeksi", "tyo-ja-hinnat", "oma"),
    ("deflator", "BKT:n hintaindeksi", "indeksi", "tyo-ja-hinnat", "oma"),
    ("cons_GDP", "Kulutus yhteensä", "% BKT:sta", "kysynta", "taso"),
    ("hcons_GDP", "Yksityinen kulutus", "% BKT:sta", "kysynta", "taso"),
    ("gcons_GDP", "Julkinen kulutus", "% BKT:sta", "kysynta", "taso"),
    ("inv_GDP", "Investoinnit", "% BKT:sta", "kysynta", "taso"),
    ("finv_GDP", "Kiinteät investoinnit", "% BKT:sta", "kysynta", "taso"),
    ("exports_GDP", "Vienti", "% BKT:sta", "ulkomaat", "taso"),
    ("imports_GDP", "Tuonti", "% BKT:sta", "ulkomaat", "taso"),
    ("CA_GDP", "Vaihtotase", "% BKT:sta", "ulkomaat", "taso"),
    ("USDfx", "Valuuttakurssi dollariin", "kansallista valuuttaa / USD", "ulkomaat", "oma"),
    ("REER", "Reaalinen efektiivinen valuuttakurssi", "indeksi", "ulkomaat", "oma"),
    ("HPI", "Asuntojen hintaindeksi", "indeksi", "asuminen", "oma"),
    ("rHPI", "Asuntojen reaalihintaindeksi", "indeksi", "asuminen", "oma"),
    ("govexp_GDP", "Julkiset menot (pisin sarja)", "% BKT:sta", "julkinen-talous", "taso"),
    ("gen_govexp_GDP", "Julkisyhteisöjen menot", "% BKT:sta", "julkinen-talous", "taso"),
    ("cgovexp_GDP", "Valtion menot", "% BKT:sta", "julkinen-talous", "taso"),
    ("govrev_GDP", "Julkiset tulot (pisin sarja)", "% BKT:sta", "julkinen-talous", "taso"),
    ("gen_govrev_GDP", "Julkisyhteisöjen tulot", "% BKT:sta", "julkinen-talous", "taso"),
    ("cgovrev_GDP", "Valtion tulot", "% BKT:sta", "julkinen-talous", "taso"),
    ("govtax_GDP", "Verotulot (pisin sarja)", "% BKT:sta", "julkinen-talous", "taso"),
    ("gen_govtax_GDP", "Julkisyhteisöjen verotulot", "% BKT:sta", "julkinen-talous", "taso"),
    ("cgovtax_GDP", "Valtion verotulot", "% BKT:sta", "julkinen-talous", "taso"),
    ("govdef_GDP", "Julkinen ylijäämä tai alijäämä (pisin sarja)", "% BKT:sta", "julkinen-talous", "taso"),
    ("gen_govdef_GDP", "Julkisyhteisöjen ylijäämä tai alijäämä", "% BKT:sta", "julkinen-talous", "taso"),
    ("cgovdef_GDP", "Valtion ylijäämä tai alijäämä", "% BKT:sta", "julkinen-talous", "taso"),
    ("govdebt_GDP", "Julkinen velka (pisin sarja)", "% BKT:sta", "julkinen-talous", "taso"),
    ("gen_govdebt_GDP", "Julkisyhteisöjen velka", "% BKT:sta", "julkinen-talous", "taso"),
    ("cgovdebt_GDP", "Valtionvelka", "% BKT:sta", "julkinen-talous", "taso"),
    ("strate", "Lyhyt korko", "%", "korot", "taso"),
    ("ltrate", "Pitkä korko", "%", "korot", "taso"),
    ("cbrate", "Keskuspankkikorko", "%", "korot", "taso"),
    ("BankingCrisis", "Pankkikriisi", "0/1", "kriisit", "kriisi"),
    ("CurrencyCrisis", "Valuuttakriisi", "0/1", "kriisit", "kriisi"),
    ("SovDebtCrisis", "Valtionvelkakriisi", "0/1", "kriisit", "kriisi"),
]
GROUPS = {
    "tuotanto": "Tuotanto ja väestö",
    "tyo-ja-hinnat": "Työ ja hinnat",
    "kysynta": "Kysyntäerät",
    "ulkomaat": "Ulkomaankauppa ja valuutta",
    "asuminen": "Asuminen",
    "julkinen-talous": "Julkinen talous",
    "korot": "Korot",
    "kriisit": "Kriisimerkinnät",
}


def read(path):
    raw = open(path, "rb").read()
    if path.lower().endswith(".zip"):
        z = zipfile.ZipFile(io.BytesIO(raw))
        raw = z.read(next(n for n in z.namelist() if n.endswith("GMD.csv")))
    h = hashlib.sha256(raw).hexdigest()
    if h != SHA:
        sys.exit(f"GMD.csv:n tarkistussumma ei täsmää: {h}")
    return pd.read_csv(io.BytesIO(raw), low_memory=False)


def rnd(v):
    if v is None or (isinstance(v, float) and math.isnan(v)):
        return None
    if v == 0:
        return 0
    r = round(float(v), 5 - int(math.floor(math.log10(abs(v)))))
    return int(r) if r == int(r) else r


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    d = read(sys.argv[1])
    d = d[d.ISO3.isin(COUNTRIES) & (d.year >= FIRST) & (d.year <= LAST)]
    # varmistus: mukaan ei tule yhtään ennusteeksi merkittyä arvoa
    for v, *_ in VARS:
        f = "forecast_" + v
        if f in d and d[f].fillna(0).sum() != 0:
            sys.exit(f"ennusteeksi merkittyjä arvoja mukana: {v}")
    years = list(range(FIRST, LAST + 1))
    series = {}
    for iso in COUNTRIES:
        g = d[d.ISO3 == iso].set_index("year")
        series[iso] = {}
        for v, *_ in VARS:
            vals = [rnd(g[v].get(y)) for y in years]
            if any(x is not None for x in vals):
                series[iso][v] = vals
    out = {
        "lahde": {
            "nimi": "Global Macro Database",
            "julkaisu": "2026_09",
            "tiedosto": "GMD.csv",
            "sha256": SHA,
            "viite": "Müller, Xu, Lehbib & Chen (2025): The Global Macro Database: A New International Macroeconomic Dataset. NBER Working Paper 33714.",
            "osoite": "https://www.globalmacrodata.com",
        },
        "ensimmainen": FIRST,
        "viimeinen": LAST,
        "maat": [{"id": k, "nimi": n} for k, n in COUNTRIES.items()],
        "ryhmat": [{"id": k, "nimi": n} for k, n in GROUPS.items()],
        "muuttujat": [
            {"id": v, "nimi": n, "yksikko": u, "ryhma": gr, "vertailu": c} for v, n, u, gr, c in VARS
        ],
        "sarjat": series,
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")
    print(OUT, os.path.getsize(OUT), "tavua")


if __name__ == "__main__":
    main()
