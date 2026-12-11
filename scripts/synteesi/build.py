"""Synteesipilotin vastakokeet (kysymykset 1 ja 4).

Säännöt: docs/synteesi-pilotti.md (kirjattu ennen ensimmäistä ajoa).
Lähteet: src/data/scanner.json, src/data/erkaantuminen.json, scripts/synteesi/neon-vaesto.json.
Tulos: src/data/synteesi-pilotti.json. Vain standardikirjasto.
"""
import json, math, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)

scan = {s["k"]: s for s in json.load(open(P("src/data/scanner.json")))["series"]}
erk = {s["id"]: s for s in json.load(open(P("src/data/erkaantuminen.json")))["series"]}
pop = json.load(open(P("scripts/synteesi/neon-vaesto.json")))


def ser(key):
    s = scan[key]
    return {s["y0"] + i: v for i, v in enumerate(s["v"]) if v is not None}


def lv(sid, geo):
    return {int(y): v for y, v in erk[sid]["levels"][geo] if v is not None}


# ---------------------------------------------------------------- kysymys 1
GDP_NOM = ser("fi.statfin15ai.total.b1gmh.622cfd945e")
GDP_VOL = ser("fi.statfin15ai.total.b1gmh.b4193efcb2")
B6N = ser("fi.atlas1960.household_disposable_nominal")
D11R = ser("fi.atlas1960.household_wages_nominal")
D62R = ser("fi.atlas1960.household_benefits_nominal")
D5 = ser("fi.atlas1960.household_direct_taxes")
CPI = ser("fi.historical20261026.statfin11xy.cpi1914")
POP = {y: v for y, v in pop["total"]}
WS = {y: v / 100 for y, v in pop["working_share"]}

Y0 = 2008
Y1 = min(max(d) for d in (GDP_NOM, GDP_VOL, B6N, D11R, D62R, D5, CPI, POP, WS))
ln = math.log

inc_pc = {y: B6N[y] / (POP[y] * CPI[y]) for y in (Y0, Y1)}
gdp_pc = {y: GDP_VOL[y] / POP[y] for y in (Y0, Y1)}
d_inc = ln(inc_pc[Y1] / inc_pc[Y0])
d_gdp = ln(gdp_pc[Y1] / gdp_pc[Y0])
d = d_inc - d_gdp
share_term = ln((B6N[Y1] / GDP_NOM[Y1]) / (B6N[Y0] / GDP_NOM[Y0]))
pgdp = {y: GDP_NOM[y] / GDP_VOL[y] for y in (Y0, Y1)}
price_term = ln((pgdp[Y1] / CPI[Y1]) / (pgdp[Y0] / CPI[Y0]))
assert abs(share_term + price_term - d) < 1e-9, "hajotelma ei täsmää"

if d <= 0:
    v1 = "ei eriytymistä"
    price_share = None
else:
    price_share = price_term / d
    v1 = "pääosin hintaero" if price_share >= 0.5 else "osittain hintaero" if price_share >= 0.2 else "ei hintailmiö"

growth = B6N[Y1] - B6N[Y0]
parts = {
    "palkat": D11R[Y1] - D11R[Y0],
    "etuudet": D62R[Y1] - D62R[Y0],
    "verot": -(D5[Y1] - D5[Y0]),
}
parts["muu"] = growth - sum(parts.values())
contrib = {k: v / B6N[Y0] for k, v in parts.items()}
ben_share_growth = parts["etuudet"] / growth
ben_share_level = D62R[Y0] / B6N[Y0]
v2 = "tulonsiirrot kantoivat suhteessa enemmän" if ben_share_growth - ben_share_level >= 0.05 else "ei suhteellista painottumista"

d_gdp_wa = ln((GDP_VOL[Y1] / (POP[Y1] * WS[Y1])) / (GDP_VOL[Y0] / (POP[Y0] * WS[Y0])))
age_term = ln(WS[Y1] / WS[Y0])  # d_gdp = d_gdp_wa + age_term

# ikäryhmän tulo vs. koko väestö (kuvaileva lisä, ei luokitusta)
FI_Y = ser("nordic_income.fi_person_equivalised_disposable_cash_income_median_25_34")
yl = max(FI_Y)
young_vs_all = {
    "vuodet": [Y0, yl],
    "nuoret_25_34": FI_Y[yl] / FI_Y[Y0] - 1,
    "kaikki_asukasta_kohti": (B6N[yl] / (POP[yl] * CPI[yl])) / inc_pc[Y0] - 1,
}

if d <= 0:
    q1 = "ei eriytymistä"
elif price_share >= 0.5:
    q1 = "pääosin mittausilmiö"
elif share_term > 0:
    q1 = "kestää"
else:
    q1 = "ei luokiteltavissa"  # hinnan osuus < 0,5 mutta tulo-osuus ei noussut: sääntö ei kata

Q1 = {
    "jakso": [Y0, Y1],
    "V1": {
        "d_tulo_asukas": d_inc, "d_bkt_asukas": d_gdp, "eriytyminen_d": d,
        "tulo_osuus_termi": share_term, "hintaero_termi": price_term,
        "hinnan_osuus": price_share, "luokka": v1,
        "b6n_per_bkt": {str(Y0): B6N[Y0] / GDP_NOM[Y0], str(Y1): B6N[Y1] / GDP_NOM[Y1]},
    },
    "V2": {
        "kasvu_suhteessa_2008": growth / B6N[Y0], "panokset": contrib,
        "etuuksien_osuus_kasvusta": ben_share_growth, "etuuksien_osuus_2008": ben_share_level, "luokka": v2,
    },
    "V3": {"d_bkt_tyoikainen": d_gdp_wa, "ikarakenne_termi": age_term},
    "lisa_nuoret": young_vs_all,
    "arvio": q1,
}

# ---------------------------------------------------------------- kysymys 4


def quantile(s, q):
    p = (len(s) - 1) * q
    lo = math.floor(p)
    return s[lo] + (s[min(lo + 1, len(s) - 1)] - s[lo]) * (p - lo)


def prewhiten(ch):
    vals = sorted(ch.values())
    lo, hi = quantile(vals, 0.05), quantile(vals, 0.95)
    w = {y: min(hi, max(lo, v)) for y, v in ch.items()}
    m = sum(w.values()) / len(w)
    num = sum((v - m) * (w[y - 1] - m) for y, v in w.items() if y - 1 in w)
    den = sum((v - m) ** 2 for v in w.values())
    phi = num / den if den else 0
    return {y: v - m - phi * (w[y - 1] - m) for y, v in w.items() if y - 1 in w}


def dlog(s):
    return {y: ln(s[y] / s[y - 1]) for y in s if y - 1 in s}


def diff(s):
    return {y: s[y] - s[y - 1] for y in s if y - 1 in s}


def ncdf(z):
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))


def corr(x, y, k, maxyear=None):
    """r(X[t−k], Y[t]); k < 0 tarkoittaa, että Y edeltää X:ää."""
    pairs = [(x[t - k], y[t]) for t in y if t - k in x and (maxyear is None or t <= maxyear)]
    n = len(pairs)
    if n < 10:
        return {"k": k, "n": n, "r": None, "p2": None, "p1": None}
    mx = sum(a for a, _ in pairs) / n
    my = sum(b for _, b in pairs) / n
    sxy = sum((a - mx) * (b - my) for a, b in pairs)
    sxx = sum((a - mx) ** 2 for a, _ in pairs)
    syy = sum((b - my) ** 2 for _, b in pairs)
    r = sxy / math.sqrt(sxx * syy)
    z = math.atanh(max(min(r, 0.999999), -0.999999)) * math.sqrt(n - 3)
    return {"k": k, "n": n, "r": r, "p2": 2 * (1 - ncdf(abs(z))), "p1": 1 - ncdf(z)}


def bh(ps):
    idx = sorted(range(len(ps)), key=lambda i: ps[i])
    q, mn = [0.0] * len(ps), 1.0
    for rank in range(len(idx) - 1, -1, -1):
        i = idx[rank]
        mn = min(mn, ps[i] * len(ps) / (rank + 1))
        q[i] = mn
    return q


X_FI = prewhiten(dlog(FI_Y))
AGES = {"25_29": "safe_corridor.fertility_rate_25_29", "30_34": "safe_corridor.fertility_rate_30_34"}
Y_FI = {a: prewhiten(diff(ser(k))) for a, k in AGES.items()}


def scan_q4(maxyear=None):
    tests = [dict(corr(X_FI, Y_FI[a], k, maxyear), ika=a) for a in AGES for k in range(4)]
    qs = bh([t["p2"] for t in tests])
    for t, q in zip(tests, qs):
        t["q"] = q
    rev = [dict(corr(X_FI, Y_FI[a], -k, maxyear), ika=a) for a in AGES for k in range(1, 4)]
    return tests, rev


main, rev = scan_q4()
pre, rev_pre = scan_q4(2019)
passing = []
for t in main:
    if t["k"] >= 1 and t["q"] < 0.1 and t["r"] > 0:
        rmax = max(r["r"] for r in rev if r["ika"] == t["ika"])
        if t["r"] > rmax:
            passing.append(t)
fi_pass = max(passing, key=lambda t: t["r"]) if passing else None
choice = {"ika": fi_pass["ika"], "k": fi_pass["k"]} if fi_pass else {"ika": "25_29", "k": 2}

# Tanska
DK_INC = ser("nordic_income.dk_person_equivalised_disposable_income_median_25_29")
X_DK = prewhiten(dlog(DK_INC))
Y_DK = prewhiten(diff(lv(AGES[choice["ika"]], "DK")))
dk = corr(X_DK, Y_DK, choice["k"])
dk_ok = dk["r"] is not None and dk["r"] > 0 and dk["p1"] < 0.05
# Tanskan kaikki viiveet kuvailevasti
dk_all = [dict(corr(X_DK, prewhiten(diff(lv(AGES[a], "DK"))), k), ika=a) for a in AGES for k in range(4)]

# V7 tasot 2010–2024
def chg(s, a=2010, b=2024):
    return s[b] / s[a] - 1


V7 = {
    "FI": {"tfr": [lv("E7", "FI")[2010], lv("E7", "FI")[2024]], "nuorten_tulo_muutos": chg(FI_Y)},
    "DK": {"tfr": [lv("E7", "DK")[2010], lv("E7", "DK")[2024]], "nuorten_tulo_muutos": chg(DK_INC)},
    "SE": {"tfr": [lv("E7", "SE")[2010], lv("E7", "SE")[2024]], "nuorten_tulo_muutos": None},
    "NO": {"tfr": [lv("E7", "NO")[2010], lv("E7", "NO")[2024]], "nuorten_tulo_muutos": None},
}

q4 = ("toistui" if dk_ok else "vain Suomessa") if fi_pass else "ei kestänyt"
Q4 = {
    "V4_paa": main, "V4_ennen_2020": pre,
    "V5_kaanteinen": rev, "V5_kaanteinen_ennen_2020": rev_pre,
    "suomi_lapaisi": fi_pass, "tanskan_valinta": choice,
    "V6_tanska": dk, "V6_tanska_toistui": dk_ok, "tanska_kaikki_kuvaileva": dk_all,
    "V7": V7, "arvio": q4,
}


def rnd(o):
    if isinstance(o, float):
        return round(o, 4)
    if isinstance(o, dict):
        return {k: rnd(v) for k, v in o.items()}
    if isinstance(o, list):
        return [rnd(v) for v in o]
    return o


# ---------------------------------------------------------------- sivun kuvaajat (eivät vaikuta testeihin)
def index(series, base):
    return [[y, 100 * series[y] / series[base]] for y in sorted(series) if y >= base]


yrs = [y for y in range(2000, Y1 + 1) if all(y in d for d in (B6N, CPI, POP, GDP_VOL, WS))]
SARJAT_Q1 = {
    "tulo_asukas": index({y: B6N[y] / (POP[y] * CPI[y]) for y in yrs}, 2008),
    "bkt_asukas": index({y: GDP_VOL[y] / POP[y] for y in yrs}, 2008),
    "bkt_tyoikainen": index({y: GDP_VOL[y] / (POP[y] * WS[y]) for y in yrs}, 2008),
    "nuoret_25_34": index({y: v for y, v in FI_Y.items() if y >= 2000}, 2008),
    "b6n_per_bkt": [[y, 100 * B6N[y] / GDP_NOM[y]] for y in yrs],
}
SARJAT_Q4 = {
    "tfr": {g: [[y, v] for y, v in sorted(lv("E7", g).items()) if y >= 2000] for g in ("FI", "SE", "NO", "DK")},
    "nuorten_tulo": {"FI": index({y: v for y, v in FI_Y.items() if y >= 2010}, 2010),
                     "DK": index({y: v for y, v in DK_INC.items() if y >= 2010}, 2010)},
}
Q1["sarjat"] = SARJAT_Q1
Q4["sarjat"] = SARJAT_Q4

out = {"meta": {"rules": "docs/synteesi-pilotti.md", "sources": [
    "src/data/scanner.json", "src/data/erkaantuminen.json", "scripts/synteesi/neon-vaesto.json"]},
    "q1": rnd(Q1), "q4": rnd(Q4)}
json.dump(out, open(P("src/data/synteesi-pilotti.json"), "w"), ensure_ascii=False, indent=1)
print(json.dumps(rnd({"q1": Q1, "q4": {k: v for k, v in Q4.items() if k not in ("V4_ennen_2020", "V5_kaanteinen_ennen_2020", "tanska_kaikki_kuvaileva")}}), ensure_ascii=False, indent=1))
