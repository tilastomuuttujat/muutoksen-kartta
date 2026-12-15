"""Pohjoismaiden pitkien sarjojen täydennys GMD-otteeseen (docs/pohjoismaat-taydennys.md).

Käyttö: python3 -I build.py RAAKAKANSIO
RAAKAKANSIO sisältää lähteiden alkuperäistiedostot (ei repossa):
  JSTdatasetR6.xlsx, BCLDatabase_online_v2.7.xlsx, pwt110.xlsx, wid/WID_data_{FI,SE,DK,NO}.csv,
  gapminder/lex.csv, gapminder/cmr.csv ja gapminder/tfr.csv (open-numbers/ddf--gapminder--fasttrack @ 1f82fd69,
  countries_etc_datapoints/...--lex-- ja ...--child_mortality_0_5_year_olds_dying_per_1000_born-- ja
  ...--children_per_woman_total_fertility--),
  owid/owid-co2-data.csv (owid/co2-data), oecd_tud.csv (OECD DF_TUD, SDMX csv)
Väestösarjat luetaan Tursosta (scripts/skannauskoe/fetch.py). Tulos: src/data/pohjoismaat-taydennys.json
"""
import hashlib, json, os, sys
import pandas as pd

RAW = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "scripts", "skannauskoe"))
from fetch import t  # noqa: E402

ALKU, LOPPU = 1870, 2024
MAAT = ["FIN", "SWE", "DNK", "NOR"]
ISO2 = {"FIN": "FI", "SWE": "SE", "DNK": "DK", "NOR": "NO"}
VUODET = list(range(ALKU, LOPPU + 1))


ODOTETUT = {
    "BCLDatabase_online_v2.7.xlsx": "0942674fec8ee88929c1bd16f8ddd25ccc4828eaf5c37c9a38a1b3bf497bd28c",
    "pwt110.xlsx": "7b337e94f39dfe304bc459e433f8ce0624496c812707ae0c924888f5142b3ab3",
    "JSTdatasetR6.xlsx": "c1bb91fe56ea50d4f27af5c0fc897d481e89ae38ce41eaecab62134c9354981d",
    "wid/WID_data_FI.csv": "8e5e25b153ec1bbfaab6df5cc2d2ec76c2287f4887c4e439e467954d6825d6fc",
    "wid/WID_data_SE.csv": "8c86e98b2978679b3668ee6dc8730ff84f950d7f42269a785b82f16faa2c3399",
    "wid/WID_data_DK.csv": "60e4c6ef56f38210e86c01fab9d5e6a27cda2e6ca420354814f6cf7f363f0e60",
    "wid/WID_data_NO.csv": "f87d44975b052848c2271349f0c247203f6b55c41d4d88cb070dd11790078c96",
    "gapminder/lex.csv": "c1223d486d43908bb1a8c1a55e5108f222159614edc3f951d53eb6afefa2484b",
    "gapminder/cmr.csv": "4dfc53d1c139401af9b0522127a814195c0754a6b394c5969900c437785ce378",
    "gapminder/tfr.csv": "0062e845671a178bb3d41be89dd62f20a7e33cc26efe284f432c435a7fd92a5a",
    "owid/owid-co2-data.csv": "300fb68fe6b0d514ed7f5cf773df77d7e24a495438d84b76e2f39eba1584a0f7",
    "oecd_tud.csv": "a8175b9b376333f4dea1668cb00013b9970a9c9a12706d3757da4e34e429f59a",
}


def sha(p):
    h = hashlib.sha256(open(os.path.join(RAW, p), "rb").read()).hexdigest()
    if h != ODOTETUT[p]:
        sys.exit(f"Tarkistussumma ei täsmää: {p} ({h})")
    return h


for _p in ODOTETUT:
    sha(_p)


muuttujat, sarjat = [], {m: {} for m in MAAT}


def lisaa(id, nimi, yksikko, ryhma, vertailu, lahde, data, huom=""):
    """data: {maa: {vuosi: arvo}}"""
    muuttujat.append(dict(id=id, nimi=nimi, yksikko=yksikko, ryhma=ryhma, vertailu=vertailu, lahde=lahde, huom=huom))
    for m in MAAT:
        d = data.get(m, {})
        sarjat[m][id] = [None if (v := d.get(y)) is None or pd.isna(v) else round(float(v), 4) for y in VUODET]


# --- Long-Term Productivity Database (Bergeaud, Cette & Lecat) v2.7
bcl = pd.ExcelFile(os.path.join(RAW, "BCLDatabase_online_v2.7.xlsx"))
def bcl_sheet(name):
    d = bcl.parse(name, header=0, index_col=0)
    return {m: {int(y): v for y, v in d[m].dropna().items()} for m in MAAT}
lisaa("ltp_lp", "Työn tuottavuus (BKT per työtunti)", "USD 2010 PPP / tunti", "tuottavuus", "taso", "ltp",
      bcl_sheet("Labor Productivity"))
lisaa("ltp_tfp", "Kokonaistuottavuus", "indeksi, tasovertailukelpoinen (LTP)", "tuottavuus", "oma", "ltp",
      bcl_sheet("TFP"), "Vertaa kasvua, ei tasoa: taso riippuu tuotantofunktion oletuksista.")
lisaa("ltp_h_pc", "Työtunnit asukasta kohden", "tuntia / asukas / vuosi", "tuottavuus", "taso", "ltp",
      bcl_sheet("L per capita"))

# --- Penn World Table 11.0
pwt = pd.read_excel(os.path.join(RAW, "pwt110.xlsx"), sheet_name="Data")
pwt = pwt[pwt.countrycode.isin(MAAT)]
def pwt_v(f):
    return {m: {int(r.year): f(r) for r in pwt[pwt.countrycode == m].itertuples()} for m in MAAT}
lisaa("pwt_hc", "Inhimillisen pääoman indeksi", "indeksi (koulutusvuodet ja tuotto)", "koulutus", "taso", "pwt",
      pwt_v(lambda r: r.hc), "Perustuu Barro–Lee- ja Cohen–Leker-koulutusvuosiin; muuttuu hitaasti.")
lisaa("pwt_avh", "Vuosityötunnit työllistä kohden", "tuntia / työllinen / vuosi", "tuottavuus", "taso", "pwt",
      pwt_v(lambda r: r.avh))
lisaa("pwt_emp_pop", "Työllisten osuus väestöstä", "% väestöstä", "tyo", "taso", "pwt",
      pwt_v(lambda r: 100 * r.emp / r.pop if r.emp == r.emp and r.pop == r.pop else None),
      "Työlliset / koko väestö (ei työikäiset); ikärakenne vaikuttaa.")
lisaa("pwt_labsh", "Työn tulo-osuus", "% BKT:sta", "tuloerot", "taso", "pwt", pwt_v(lambda r: 100 * r.labsh))

# --- Jordà–Schularick–Taylor Macrohistory Database R6
jst = pd.read_excel(os.path.join(RAW, "JSTdatasetR6.xlsx"))
jst = jst[jst.iso.isin(MAAT)]
def jst_v(f):
    return {m: {int(r.year): f(r) for r in jst[jst.iso == m].itertuples()} for m in MAAT}
ratio = lambda a: (lambda r: 100 * getattr(r, a) / r.gdp if getattr(r, a) == getattr(r, a) and r.gdp else None)
lisaa("jst_luotto", "Yksityinen luotto", "% BKT:sta", "rahoitus", "taso", "jst", jst_v(ratio("tloans")),
      "Pankkien luotot kotimaiselle yksityiselle sektorille.")
lisaa("jst_kotit", "Kotitalouksien luotto", "% BKT:sta", "rahoitus", "taso", "jst", jst_v(ratio("thh")))
lisaa("jst_asuntol", "Asuntoluotot", "% BKT:sta", "rahoitus", "taso", "jst", jst_v(ratio("tmort")))
lisaa("jst_ltd", "Lainat suhteessa talletuksiin", "%", "rahoitus", "taso", "jst",
      jst_v(lambda r: r.ltd if r.ltd == r.ltd else None), "Pankkien rahoitusrakenne; lähteessä valmiiksi prosentteina.")
lisaa("jst_rpalkka", "Reaalipalkka", "indeksi (nimellispalkka / kuluttajahinnat)", "tyo", "oma", "jst",
      jst_v(lambda r: r.wage / r.cpi if r.wage == r.wage and r.cpi == r.cpi and r.cpi else None))

# --- World Inequality Database (bulk 2026-12)
wid = {}
for m in MAAT:
    w = pd.read_csv(os.path.join(RAW, "wid", f"WID_data_{ISO2[m]}.csv"), sep=";",
                    usecols=["variable", "percentile", "year", "value"])
    wid[m] = w[w.variable.isin(["sptinc992j", "shweal992j"]) & w.percentile.isin(["p90p100", "p99p100", "p0p50"])]
WID_ALKU = 1980  # Suomen sarja ennen 1980 on vertailuvuosina identtinen Tanskan tai Norjan kanssa (docs)
def wid_v(var, p):
    return {m: {int(r.year): 100 * r.value for r in wid[m][(wid[m].variable == var) & (wid[m].percentile == p)].itertuples()
                if r.year >= WID_ALKU} for m in MAAT}
lisaa("wid_top10", "Ylimmän 10 %:n tulo-osuus", "% ennen veroja", "tuloerot", "taso", "wid", wid_v("sptinc992j", "p90p100"),
      "Ennen veroja ja tulonsiirtoja, aikuiset tasajaolla. Vasta 1980–: Suomen aiemmat WID-luvut eivät ole maakohtaisia.")
lisaa("wid_top1", "Ylimmän 1 %:n tulo-osuus", "% ennen veroja", "tuloerot", "taso", "wid", wid_v("sptinc992j", "p99p100"))
lisaa("wid_bot50", "Alimman 50 %:n tulo-osuus", "% ennen veroja", "tuloerot", "taso", "wid", wid_v("sptinc992j", "p0p50"))
lisaa("wid_w10", "Ylimmän 10 %:n varallisuusosuus", "%", "tuloerot", "taso", "wid", wid_v("shweal992j", "p90p100"),
      "Vasta 1980–, kuten tulo-osuudet.")

# --- Väestö Tursosta (Nordic Statistics ja Eurostat)
def turso(key):
    (c, r), = t.q(f"SELECT group_key, year, value FROM public__indicator_values WHERE series_key='{key}' "
                  "AND group_key IN ('FI','SE','DK','NO') AND value IS NOT NULL")
    inv = {v: k for k, v in ISO2.items()}
    out = {m: {} for m in MAAT}
    for g, y, v in r:
        out[inv[g]][int(y)] = float(v)
    return out
lisaa("tfr", "Kokonaishedelmällisyys", "lasta / nainen", "vaesto", "taso", "nordic", turso("nordics.tfr_1950_2024"),
      "Turso nordics.tfr_1950_2024; 1950–1990 vain osa vuosista.")
tot, y65 = turso("eurostat.demo_pjanbroad.total.t.nr"), turso("eurostat.demo_pjanbroad.y_ge65.t.nr")
lisaa("ika65", "65 vuotta täyttäneiden osuus", "% väestöstä", "vaesto", "taso", "eurostat",
      {m: {y: 100 * y65[m][y] / tot[m][y] for y in tot[m] if y in y65[m] and tot[m][y]} for m in MAAT})
lisaa("nettomuutto", "Nettomuutto", "‰ väestöstä", "vaesto", "taso", "eurostat", turso("eurostat.erkaantuminen.demo_gind.e10"))
lisaa("elinaika", "Elinajanodote syntyessä", "vuotta", "vaesto", "taso", "eurostat", turso("eurostat.erkaantuminen.demo_mlexpec.e11"),
      "Suomi Eurostatissa vasta vuodesta 1980.")

# --- Gapminder Fast Track (elinajanodote, lapsikuolleisuus)
def gm(f, col):
    d = pd.read_csv(os.path.join(RAW, "gapminder", f))
    return {m: {int(r.time): getattr(r, col) for r in d[d.country == m.lower()].itertuples() if r.time <= LOPPU} for m in MAAT}
lisaa("gm_elinaika", "Elinajanodote syntyessä (pitkä sarja)", "vuotta", "vaesto", "taso", "gapminder", gm("lex.csv", "lex"),
      "Gapminder kokoaa HMD:stä, kansallisista tilastoista ja YK:sta.")
lisaa("gm_lapsikuol", "Alle 5-vuotiaiden kuolleisuus", "/ 1 000 syntynyttä", "vaesto", "taso", "gapminder",
      gm("cmr.csv", "child_mortality_0_5_year_olds_dying_per_1000_born"))
lisaa("gm_tfr", "Kokonaishedelmällisyys (pitkä sarja)", "lasta / nainen", "vaesto", "taso", "gapminder",
      gm("tfr.csv", "children_per_woman_total_fertility"), "Gapminder; 1950– sama kuin Nordic Statistics ±0,05.")

# --- JST: pankkikriisien alkuvuodet (tapahtumia, ei sarja)
_jst = pd.read_excel(os.path.join(RAW, "JSTdatasetR6.xlsx"), usecols=["iso", "year", "crisisJST"])
KRIISIT = {m: sorted(int(y) for y in _jst[(_jst.iso == m) & (_jst.crisisJST == 1)].year) for m in MAAT}

# --- OECD: ammattiliittojen järjestäytymisaste
tud = pd.read_csv(os.path.join(RAW, "oecd_tud.csv"))
tud = tud[(tud.MEASURE == "TUD") & (tud.UNIT_MEASURE == "PT_SAL")]
lisaa("oecd_tud", "Ammattiliittojen järjestäytymisaste", "% palkansaajista", "tyo", "taso", "oecd",
      {m: {int(r.TIME_PERIOD): r.OBS_VALUE for r in tud[tud.REF_AREA == m].itertuples()} for m in MAAT})

# --- Our World in Data: päästöt ja energia
owid = pd.read_csv(os.path.join(RAW, "owid", "owid-co2-data.csv"), usecols=["iso_code", "year", "co2_per_capita", "energy_per_capita"])
def ow(col):
    return {m: {int(r.year): getattr(r, col) for r in owid[owid.iso_code == m].itertuples() if r.year <= LOPPU} for m in MAAT}
lisaa("owid_co2", "Hiilidioksidipäästöt asukasta kohden", "t / asukas", "ymparisto", "taso", "owid", ow("co2_per_capita"),
      "Fossiiliset polttoaineet ja teollisuus, ei maankäyttöä (Global Carbon Budget).")
lisaa("owid_energia", "Primäärienergian kulutus asukasta kohden", "kWh / asukas", "ymparisto", "taso", "owid", ow("energy_per_capita"),
      "1965–.")

LAHTEET = {
    "ltp": dict(nimi="Long-Term Productivity Database v2.7 (helmikuu 2026)", viite="Bergeaud, Cette & Lecat (2016), Review of Income and Wealth 62(3)",
                url="https://www.longtermproductivity.com/download.html", sha256=sha("BCLDatabase_online_v2.7.xlsx")),
    "pwt": dict(nimi="Penn World Table 11.0", viite="Feenstra, Inklaar & Timmer (2015), American Economic Review 105(10); GGDC",
                url="https://doi.org/10.34894/FABVLR", sha256=sha("pwt110.xlsx")),
    "jst": dict(nimi="Jordà–Schularick–Taylor Macrohistory Database R6", viite="Jordà, Schularick & Taylor (2017), NBER Macroeconomics Annual 31",
                url="https://www.macrohistory.net/database/", sha256=sha("JSTdatasetR6.xlsx")),
    "wid": dict(nimi="World Inequality Database, bulk-lataus (päivitetty 2.12.2026)", viite="WID.world",
                url="https://wid.world/bulk_download/wid_all_data.zip",
                sha256={m: sha(f"wid/WID_data_{ISO2[m]}.csv") for m in MAAT}),
    "nordic": dict(nimi="Nordic Statistics (Turso: nordics.tfr_1950_2024)", viite="Nordic Statistics database",
                   url="https://pxweb.nordicstatistics.org/"),
    "gapminder": dict(nimi="Gapminder Fast Track (open-numbers/ddf--gapminder--fasttrack @ 1f82fd69)", viite="Gapminder",
                      url="https://github.com/open-numbers/ddf--gapminder--fasttrack",
                      sha256={f: sha(f"gapminder/{f}") for f in ["lex.csv", "cmr.csv", "tfr.csv"]}),
    "owid": dict(nimi="Our World in Data, CO2 and Greenhouse Gas Emissions (owid/co2-data)", viite="Global Carbon Budget (2026); EIA; Energy Institute",
                 url="https://github.com/owid/co2-data", sha256=sha("owid/owid-co2-data.csv")),
    "oecd": dict(nimi="OECD Data Explorer, Trade union density (DF_TUD)", viite="OECD/AIAS ICTWSS",
                 url="https://data-explorer.oecd.org/", sha256=sha("oecd_tud.csv")),
    "eurostat": dict(nimi="Eurostat demo_pjanbroad, demo_gind, demo_mlexpec (Turso)", viite="Eurostat",
                     url="https://ec.europa.eu/eurostat/"),
}
RYHMAT = [
    dict(id="tuottavuus", nimi="Tuottavuus ja työtunnit"), dict(id="tyo", nimi="Työ ja palkat"),
    dict(id="koulutus", nimi="Koulutus"), dict(id="rahoitus", nimi="Rahoitus ja velkaantuminen"),
    dict(id="tuloerot", nimi="Tulonjako"), dict(id="vaesto", nimi="Väestö"),
    dict(id="ymparisto", nimi="Ympäristö ja energia"),
]
out = dict(lahteet=LAHTEET, ensimmainen=ALKU, viimeinen=LOPPU,
           maat=[dict(id=m, nimi=n) for m, n in zip(MAAT, ["Suomi", "Ruotsi", "Tanska", "Norja"])],
           ryhmat=RYHMAT, muuttujat=muuttujat, sarjat=sarjat, kriisit=KRIISIT)
json.dump(out, open(os.path.join(ROOT, "src", "data", "pohjoismaat-taydennys.json"), "w"), ensure_ascii=False, separators=(",", ":"))
for v in muuttujat:
    cov = {m: [y for y, x in zip(VUODET, sarjat[m][v["id"]]) if x is not None] for m in MAAT}
    print(f'{v["id"]:12} ' + "  ".join(f'{m}:{c[0]}–{c[-1]}({len(c)})' if c else f"{m}:–" for m, c in cov.items()))
