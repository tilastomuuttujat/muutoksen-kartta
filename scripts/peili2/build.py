#!/usr/bin/env python3
"""Pohjoismainen peili 2: työkirjasta src/data/peili2.json. Säännöt: docs/pohjoismainen-peili-2.md."""
import hashlib, json, math, os, sys
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parents[2]
SRC = Path(os.environ.get("PEILI2_XLSX", ROOT / "scan-data/peili2/pohjoismaiden-sarjat-1850-2024-laajennettu-karsittu.xlsx"))
SHA = "0f4f5b7aa7af5647a981947855a9822d61cef21141469753ec7ab9267160ac01"
OUT = ROOT / "src/data/peili2.json"
MAAT = [("FIN", "Suomi"), ("SWE", "Ruotsi"), ("DNK", "Tanska"), ("NOR", "Norja")]
LOG = {"rGDP_pc_USD", "mpd_gdppc", "ltp_lp", "ltp_h_pc", "pwt_avh", "owid_co2", "owid_energia", "owid_eint", "owid_renewel"}
KASVU = {"rGDP_pc", "pop", "CPI", "deflator", "USDfx", "REER", "HPI", "rHPI", "ltp_tfp", "jst_rpalkka", "wdi_pat_res", "wdi_pat_nonres"}
RINNAKKAISET = {"CPI", "deflator", "HPI", "cgovexp_GDP", "cgovrev_GDP", "cgovtax_GDP", "cgovdef_GDP", "cgovdebt_GDP", "jst_asuntol"}
TEEMAT = ["Talous", "Tuotanto", "Työ", "Kysyntä ja ulkomaankauppa", "Hinnat ja korot", "Rahoitus", "Julkinen talous",
          "Verotus", "Tulonjako", "Hyvinvointi", "Koulutus", "Osaaminen", "Teknologia", "Väestö", "Energia",
          "Instituutiot", "Turvallisuus"]
PERUS = {
    "Talous": "rGDP_pc rGDP_pc_USD ltp_lp ltp_tfp",
    "Väestö": "pop ika65 nettomuutto gm_elinaika gm_lapsikuol gm_tfr",
    "Työ": "unemp pwt_avh pwt_emp_pop ltp_h_pc jst_rpalkka oecd_tud",
    "Hinnat ja korot": "infl CPI deflator strate ltrate cbrate HPI rHPI",
    "Kysyntä ja ulkomaankauppa": "cons_GDP hcons_GDP gcons_GDP inv_GDP exports_GDP imports_GDP CA_GDP USDfx REER",
    "Julkinen talous": "govexp_GDP cgovexp_GDP govrev_GDP cgovrev_GDP govtax_GDP cgovtax_GDP govdef_GDP cgovdef_GDP govdebt_GDP cgovdebt_GDP",
    "Koulutus": "pwt_hc",
    "Rahoitus": "jst_luotto jst_kotit jst_asuntol jst_ltd",
    "Tulonjako": "wid_top10 wid_top1 wid_bot50 wid_w10 pwt_labsh",
    "Energia": "owid_co2 owid_energia",
}
TEEMA55 = {i: t for t, ids in PERUS.items() for i in ids.split()}

def sig(x):
    if x == 0: return 0
    r = round(x, 5 - int(math.floor(math.log10(abs(x)))))
    return int(r) if r == int(r) and abs(r) < 1e15 else r

if not SRC.exists(): sys.exit(f"Työkirjaa ei löydy: {SRC}")
if hashlib.sha256(SRC.read_bytes()).hexdigest() != SHA: sys.exit("Työkirjan tarkistussumma ei täsmää.")
wb = openpyxl.load_workbook(SRC, data_only=True)
meta = {}
for r in list(wb["Sarjat"].iter_rows(values_only=True))[5:]:
    if not isinstance(r[0], int): break
    meta[r[2]] = dict(id=r[2], nimi=r[3], yksikko=r[4], teema=TEEMA55.get(r[2]), lahde=r[5], lisenssi=r[6],
                      laji="", huom=" ".join(x for x in (r[11], r[12]) if x))
for r in list(wb["Täydennykset"].iter_rows(values_only=True))[5:]:
    if not isinstance(r[0], int): break
    meta[r[2]] = dict(id=r[2], nimi=r[3], yksikko=r[4], teema=r[5], lahde=r[6], lisenssi=r[15], laji=r[8],
                      huom=" ".join(x.strip() for x in (r[16],) if x))
data = {}
ids = None
for code, sheet in MAAT:
    rows = list(wb[sheet].iter_rows(values_only=True))
    if ids is None: ids = list(rows[2][1:])
    elif ids != list(rows[2][1:]): sys.exit("Maavälilehtien sarakkeet eroavat.")
    if rows[3][0] != 1850 or rows[-1][0] != 2024 or len(rows) != 178: sys.exit("Vuosirivit eivät ole 1850–2024.")
    for j, i in enumerate(ids):
        col = [row[j + 1] for row in rows[3:]]
        if any(v is not None and not isinstance(v, (int, float)) for v in col): sys.exit(f"Ei-numeerinen arvo: {i}")
        obs = [k for k, v in enumerate(col) if v is not None]
        data.setdefault(i, {})[code] = [1850 + obs[0], [None if v is None else sig(v) for v in col[obs[0]:obs[-1] + 1]]] if obs else [1850, []]
if len(ids) != 153 or set(ids) != set(meta): sys.exit("Sarjaluettelo ja maavälilehdet eivät täsmää.")
sarjat = []
for i in ids:
    m = meta[i]
    if m["teema"] not in TEEMAT: sys.exit(f"Teema puuttuu: {i} {m['teema']}")
    if (i in LOG or i in KASVU) and any(v is not None and v <= 0 for c in data[i].values() for v in c[1]):
        sys.exit(f"Ei-positiivinen arvo log-sarjassa: {i}")
    m["muunnos"] = "log" if i in LOG else "kasvu10" if i in KASVU else "taso"
    m["rinnakkainen"] = i in RINNAKKAISET
    m["d"] = data[i]
    sarjat.append(m)
sarjat.sort(key=lambda m: TEEMAT.index(m["teema"]))
OUT.write_text(json.dumps(dict(tiedosto=SRC.name, sha256=SHA, ensimmainen=1850, viimeinen=2024,
    maat=[dict(id=c, nimi=n) for c, n in MAAT], teemat=TEEMAT, sarjat=sarjat), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(len(sarjat), "sarjaa,", sum(1 for s in sarjat for c in s["d"].values() for v in c[1] if v is not None), "havaintoa,", OUT.stat().st_size, "tavua")
