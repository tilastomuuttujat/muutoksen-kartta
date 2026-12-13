"""Kriisilinssi, osa A: GMD-maavertailu (docs/kriisilinssi.md).

Ajo:  python3 -I scripts/kriisilinssi/build.py <polku/GMD_2026_09.dta>
Kirjoittaa src/data/kriisilinssi.json (avain "osaA"; osa B lisätään osa-b.mjs:llä).
GMD-tiedostoa ei tallenneta repoon.
"""
import hashlib, json, math, os, sys
import numpy as np
import pandas as pd

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "src", "data", "kriisilinssi.json")
SHA = "7da344e1b8eb55bf6ab4369bc391d26093203a131117b09648a74e7d21b20470"
WAR = set(range(1914, 1920)) | set(range(1939, 1948))
NORDIC = ["FIN", "SWE", "NOR", "DNK"]
NPERM, SEED, MIN_GROUP = 10_000, 20261213, 10
COLS = ["ISO3", "countryname", "year", "income_group", "rGDP_pc", "rGDP", "deflator", "exports",
        "hcons", "unemp", "gen_govdebt_GDP", "cgovdebt_GDP", "BankingCrisis", "CurrencyCrisis",
        "SovDebtCrisis"]


def fin(x):
    return x is not None and not (isinstance(x, float) and math.isnan(x))


def load(path):
    h = hashlib.sha256(open(path, "rb").read()).hexdigest()
    if h != SHA:
        sys.exit(f"GMD-tiedoston tarkistussumma ei täsmää: {h}")
    d = pd.read_stata(path, columns=COLS)
    d = d[(d.income_group == "High income") & (d.year >= 1870) & (d.year <= 2024)]
    out = {}
    for iso, g in d.groupby("ISO3"):
        g = g.set_index("year").sort_index()
        out[iso] = {"name": str(g.countryname.iloc[0]),
                    **{c: {int(y): float(v) for y, v in g[c].items() if fin(v)} for c in COLS[4:]}}
    return out


def peaks(s):
    ys = sorted(s)
    cand = []
    for t in ys:
        if t + 1 in s and s[t + 1] < s[t] and not (t - 1 in s and s[t] < s[t - 1]):
            cand.append(t)
    keep = []
    for t in cand:
        if not keep or t - keep[-1] >= 3:
            keep.append(t)
    return keep


def crisis_near(c, key, t):
    return any(c[key].get(y, 0) == 1 for y in range(t - 2, t + 3))


def outcomes(c, t, gdp, a9=False):
    s = c[gdp]
    y0 = s[t]
    o = {}
    o["S"] = 100 * (1 - min(s[y] for y in range(t, t + 6)) / y0)
    # K: toipumisvuosi; sensurointi täsmennyksen 3 mukaan
    K = None
    for k in range(1, 11):
        if t + k not in s:
            break
        if s[t + k] >= y0:
            K = k
            break
    else:
        K = 11
    o["K"] = K
    K5 = next((k for k in range(1, 6) if s[t + k] >= y0), 6)
    o["K5"] = K5
    g = (math.log(y0) - math.log(s[t - 10])) / 10
    o["J"] = math.log(s[t + 5]) - (math.log(y0) + 5 * g)
    u = c["unemp"]
    o["T"] = (max(u[y] for y in range(t, t + 6)) - u[t]) if all(y in u for y in range(t, t + 6)) else None
    gd, cd = c["gen_govdebt_GDP"], c["cgovdebt_GDP"]
    if t in gd and t + 5 in gd:
        o["V"], o["Vsarja"] = gd[t + 5] - gd[t], "gen_govdebt_GDP"
    elif t in cd and t + 5 in cd:
        o["V"], o["Vsarja"] = cd[t + 5] - cd[t], "cgovdebt_GDP"
    else:
        o["V"], o["Vsarja"] = None, None
    h, df = c["hcons"], c["deflator"]
    ys = range(t, t + 4)
    if all(y in h and y in df and y in s for y in ys):
        rh = {y: h[y] / df[y] for y in ys}
        dg = 100 * (1 - min(s[y] for y in ys) / y0)
        dh = 100 * (1 - min(rh.values()) / rh[t])
        o["C"] = dh / dg if dg > 0 else None
    else:
        o["C"] = None
    o["Tt"] = o["T"] / o["S"] if o["T"] is not None and o["S"] > 0 else None
    return o


def external(c, t, thr):
    e, h, df = c["exports"], c["hcons"], c["deflator"]
    if not all(y in e and y in h and y in df for y in (t, t + 1)):
        return None
    de = 100 * (1 - (e[t + 1] / df[t + 1]) / (e[t] / df[t]))
    dh = 100 * (1 - (h[t + 1] / df[t + 1]) / (h[t] / df[t]))
    return de >= thr and de > dh


def episodes(data, gdp="rGDP_pc", thr=5.0, from_year=None, drop_other=False):
    eps = []
    for iso, c in data.items():
        s = c[gdp]
        for t in peaks(s):
            if any(y in WAR for y in range(t, t + 6)):
                continue
            if not all(y in s for y in range(t - 10, t + 6)):
                continue
            if from_year and t < from_year:
                continue
            if drop_other and (crisis_near(c, "CurrencyCrisis", t) or crisis_near(c, "SovDebtCrisis", t)):
                continue
            if t == 2019:
                grp, sub = "P", None
            elif crisis_near(c, "BankingCrisis", t):
                grp, sub = "F", None
            else:
                grp = "N"
                x = external(c, t, thr)
                sub = None if x is None else ("U" if x else "K")
            eps.append({"iso": iso, "maa": c["name"], "t": t, "ryhma": grp, "ala": sub,
                        "jakso": "ennen1946" if t < 1946 else "1946-", **outcomes(c, t, gdp)})
    return eps


PRED = [  # nro, arkkityyppi, ryhmä joka ennustetaan "suuremmaksi" tunnusluvussa, vertailuryhmä, muuttuja, muunnos
    ("A1", 2, "F", "N", "S", 1), ("A2", 2, "F", "N", "K", 1), ("A3", 2, "F", "N", "J", -1),
    ("A4", 2, "F", "N", "T", 1), ("A5", 2, "F", "N", "V", 1),
    ("A6", 3, "U", "K", "C", -1), ("A7", 3, "U", "K", "Tt", -1), ("A8", 3, "U", "K", "J", -1),
    ("A9", 1, "P", "F", "K5", -1), ("A10", 1, "P", "F", "absJ", -1),
]


def members(eps, g):
    return [e for e in eps if (e["ala"] if g in ("U", "K") else e["ryhma"]) == g]


def val(e, v):
    return abs(e["J"]) if v == "absJ" else e[v]


def test(eps, pr, rng):
    nro, at, g1, g2, v, sign = pr
    a = [e for e in members(eps, g1) if fin(val(e, v))]
    b = [e for e in members(eps, g2) if fin(val(e, v))]
    xa, xb = np.array([val(e, v) for e in a]), np.array([val(e, v) for e in b])
    res = {"nro": nro, "arkkityyppi": at, "ryhmat": [g1, g2], "muuttuja": v, "n": [len(a), len(b)],
           "mediaanit": [float(np.median(xa)) if len(a) else None, float(np.median(xb)) if len(b) else None]}
    if nro in ("A9", "A10"):
        testable = len({e["iso"] for e in a}) >= MIN_GROUP and len(b) >= MIN_GROUP
    else:
        testable = len(a) >= MIN_GROUP and len(b) >= MIN_GROUP
    if not testable:
        res.update(testattavissa=False)
        return res
    x = np.concatenate([xa, xb])
    lab = np.array([1] * len(a) + [0] * len(b))
    strata = np.zeros(len(x), int) if nro in ("A9", "A10") else \
        np.array([e["jakso"] == "1946-" for e in a + b], int)

    def stat(l):
        return sign * (np.median(x[l == 1]) - np.median(x[l == 0]))

    obs = stat(lab)
    perm = np.empty(NPERM)
    idx = [np.where(strata == k)[0] for k in np.unique(strata)]
    for i in range(NPERM):
        l = lab.copy()
        for ix in idx:
            l[ix] = rng.permutation(lab[ix])
        perm[i] = stat(l)
    p1 = (1 + np.sum(perm >= obs - 1e-12)) / (NPERM + 1)
    p2 = (1 + np.sum(np.abs(perm) >= abs(obs) - 1e-12)) / (NPERM + 1)
    res.update(testattavissa=True, tunnusluku=float(obs), p=float(p1), p2=float(p2))
    return res


def bh(ps):
    idx = [i for i, p in enumerate(ps) if p is not None]
    m = len(idx)
    order = sorted(idx, key=lambda i: ps[i])
    q = [None] * len(ps)
    prev = 1.0
    for rank in range(m, 0, -1):
        i = order[rank - 1]
        prev = min(prev, ps[i] * m / rank)
        q[i] = prev
    return q


def classify(r):
    if not r.get("testattavissa"):
        return "ei testattavissa"
    if r["tunnusluku"] > 0 and r["q"] < 0.05:
        return "tukee"
    if r["tunnusluku"] > 0 and r["p"] < 0.10:
        return "suuntaa antava"
    if r["tunnusluku"] < 0 and r["q2"] < 0.05:
        return "vastainen"
    return "ei tue"


def run(eps):
    rng = np.random.default_rng(SEED)
    rs = [test(eps, pr, rng) for pr in PRED]
    q = bh([r.get("p") for r in rs])
    q2 = bh([r.get("p2") for r in rs])
    for r, a, b in zip(rs, q, q2):
        if r.get("testattavissa"):
            r["q"], r["q2"] = a, b
        r["luokka"] = classify(r)
    verdict = {}
    for at, need in ((2, 3), (3, 2), (1, 2)):
        ls = [r["luokka"] for r in rs if r["arkkityyppi"] == at]
        sup, bad = ls.count("tukee"), sum(l in ("ei tue", "vastainen") for l in ls)
        if all(l == "ei testattavissa" for l in ls):
            v = "ei testattavissa"
        elif sup >= need and "vastainen" not in ls:
            v = "tukee"
        elif bad * 2 >= len(ls):
            v = "kaatuu"
        else:
            v = "kesken"
        verdict[str(at)] = {"luokat": ls, "arvio": v}
    return rs, verdict


def counts(eps):
    c = {g: len(members(eps, g)) for g in ("F", "N", "P", "U", "K")}
    c["N_ilman_alaryhmaa"] = sum(1 for e in eps if e["ryhma"] == "N" and e["ala"] is None)
    c["kaikki"] = len(eps)
    c["P_maita"] = len({e["iso"] for e in members(eps, "P")})
    return c


def rnd(x, k=4):
    if isinstance(x, float):
        return round(x, k)
    if isinstance(x, dict):
        return {a: rnd(b, k) for a, b in x.items()}
    if isinstance(x, list):
        return [rnd(b, k) for b in x]
    return x


def short(rs):
    return {r["nro"]: {"luokka": r["luokka"], "n": r["n"], "tunnusluku": r.get("tunnusluku"),
                       "p": r.get("p"), "q": r.get("q")} for r in rs}


def main(path):
    data = load(path)
    eps = episodes(data)
    rs, verdict = run(eps)
    sens = {}
    for key, kw in (("1950-", dict(from_year=1950)), ("rGDP", dict(gdp="rGDP")),
                    ("ilman_valuutta_ja_velkakriiseja", dict(drop_other=True)),
                    ("vientiraja_10", dict(thr=10.0))):
        e2 = episodes(data, **kw)
        r2, v2 = run(e2)
        sens[key] = {"ryhmat": counts(e2), "ennusteet": short(r2),
                     "arviot": {k: v["arvio"] for k, v in v2.items()}}
    keep = ("iso", "maa", "t", "ryhma", "ala", "S", "K", "K5", "J", "T", "V", "Vsarja", "C", "Tt")
    nordic = [{k: e[k] for k in keep} for e in eps if e["iso"] in NORDIC]
    fin08 = next((e for e in eps if e["iso"] == "FIN" and e["t"] in (2007, 2008)), None)
    out = {"osaA": rnd({
        "aineisto": {"tiedosto": "GMD_2026_09.dta", "sha256": SHA,
                     "maita": len(data), "maita_jaksoissa": len({e["iso"] for e in eps})},
        "ryhmat": counts(eps), "ennusteet": rs, "arkkityypit": verdict,
        "herkkyys": sens, "suomi_2008": {k: fin08[k] for k in keep} if fin08 else None,
        "pohjoismaat": sorted(nordic, key=lambda e: (e["iso"], e["t"])),
    })}
    if os.path.exists(OUT):
        prev = json.load(open(OUT))
        if "osaB" in prev:
            out["osaB"] = prev["osaB"]
    with open(OUT, "w") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(json.dumps({"ryhmat": out["osaA"]["ryhmat"], "arviot": verdict}, ensure_ascii=False))
    for r in out["osaA"]["ennusteet"]:
        print(r["nro"], r["luokka"], r["n"], r.get("mediaanit"), r.get("tunnusluku"), r.get("p"), r.get("q"))


if __name__ == "__main__":
    main(sys.argv[1])
