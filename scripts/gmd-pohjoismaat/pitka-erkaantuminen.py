"""Pitkä erkaantuminen 1860–2024 (docs/pitka-erkaantuminen.md).

Ajo:  python3 -I scripts/gmd-pohjoismaat/pitka-erkaantuminen.py
Kirjoittaa src/data/pitka-erkaantuminen.json.
"""
import itertools, json, math, os, sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import NPERM, ROOT, SEED, WAR, load, peaks, depth, rnd  # noqa: E402

OUT = os.path.join(ROOT, "src", "data", "pitka-erkaantuminen.json")
FIRST, LAST = 1860, 2024


def lnd(s):
    return {t: math.log(s[t]) - math.log(s[t - 1]) for t in s if t - 1 in s}


def gap(data, c, peers, var):
    """d_c(t) = Δln c − peerien Δln-keskiarvo; G_c(t) kumulatiivinen, G_c(1860) = 0."""
    dl = {k: lnd(data[k][var]) for k in [c] + peers}
    d = {}
    for t in range(FIRST + 1, LAST + 1):
        if all(t in dl[k] for k in [c] + peers):
            d[t] = dl[c][t] - sum(dl[k][t] for k in peers) / len(peers)
    G, acc = {FIRST: 0.0}, 0.0
    for t in range(FIRST + 1, LAST + 1):
        if t not in d:
            raise SystemExit(f"d puuttuu vuodelta {t} ({c}, {var})")
        acc += d[t]
        G[t] = acc
    return d, G


# ---------- E1 ----------
def e1(G, length=16, target=2008, last_start=1991, war_ok=False):
    W = lambda a: G[a + length] - G[a]
    comp = {a: W(a) for a in range(FIRST, last_start + 1)
            if war_ok or not any(y in WAR for y in range(a, a + length + 1))}
    w = W(target)
    vals = np.array(list(comp.values()))
    p10 = float(np.percentile(vals, 10))
    rank = 1 + int(np.sum(vals < w))
    if w < vals.min():
        luokka = "tukee"
    elif w > p10:
        luokka = "kumoaa"
    else:
        luokka = "ei ratkea"
    low5 = sorted(comp.items(), key=lambda kv: kv[1])[:5]
    return {"kohde": [target, target + length], "W": w, "n": len(comp), "sijoitus": rank,
            "p10": p10, "min": float(vals.min()), "pienimmat": [{"alku": a, "W": x} for a, x in low5],
            "luokka": luokka}


# ---------- E2 ----------
def episodes_e2(data, countries, var, hR=10):
    out = []
    for c in countries:
        s = data[c][var]
        peers = [k for k in countries if k != c]
        _, G = gap(data, c, peers, var)
        for t in peaks(s):
            if t + 10 > LAST or any(y in WAR for y in range(t, t + 11)):
                continue
            S = depth(s, t)
            if S < 2:
                continue
            L = G[t + 2] - G[t]
            R = G[t + hR] - G[t + 2]
            Q = R / (-L) if L <= -0.01 else None
            out.append({"maa": c, "t": t, "S": S, "L": L, "R": R, "Q": Q})
    return out


def perm_median(fi, other, rng, sign=1):
    """Yksisuuntainen permutaatiotesti: stat = sign × (median(other) − median(fi))."""
    x = np.array(fi + other)
    n1 = len(fi)
    obs = sign * (np.median(other) - np.median(fi))
    cnt = 0
    for _ in range(NPERM):
        p = rng.permutation(x)
        if sign * (np.median(p[n1:]) - np.median(p[:n1])) >= obs - 1e-12:
            cnt += 1
    return float(obs), (1 + cnt) / (NPERM + 1)


def e2(eps, rng):
    fi = [e["Q"] for e in eps if e["maa"] == "FIN" and e["Q"] is not None]
    ot = [e["Q"] for e in eps if e["maa"] != "FIN" and e["Q"] is not None]
    r = {"nFI": len(fi), "nMuut": len(ot)}
    if len(fi) < 4 or len(ot) < 6:
        r.update(luokka="ei testattavissa", mediaaniFI=float(np.median(fi)) if fi else None,
                 mediaaniMuut=float(np.median(ot)) if ot else None)
        return r
    mf, mo = float(np.median(fi)), float(np.median(ot))
    _, p = perm_median(fi, ot, rng)
    if mf < 0.5 and mf < mo and p < 0.10:
        luokka = "tukee"
    elif mf >= 1 or mf >= mo:
        luokka = "kumoaa"
    else:
        luokka = "ei ratkea"
    r.update(mediaaniFI=mf, mediaaniMuut=mo, p=p, luokka=luokka)
    return r


# ---------- E3 ----------
def events_e3(reer):
    lr = {t: math.log(v) for t, v in reer.items()}
    out = []
    for t in range(1950, 2022):
        if t in lr and t - 2 in lr and lr[t] - lr[t - 2] <= -0.10:
            if not out or t - out[-1] >= 3:
                out.append(t)
    return out


def D_stat(d, ev):
    win = set()
    for t in ev:
        win |= {t + 1, t + 2, t + 3}
    win = {y for y in win if 1951 <= y <= LAST}
    rest = [y for y in range(1951, LAST + 1) if y not in win]
    return float(np.mean([d[y] for y in sorted(win)]) - np.mean([d[y] for y in rest]))


def e3(d, ev):
    if len(ev) < 3:
        return {"tapahtumat": ev, "luokka": "ei testattavissa"}
    yrs = list(range(1950, 2022))
    n = len(yrs)
    obs = D_stat(d, ev)
    Ds = []
    for k in range(n):
        sh = sorted(yrs[(yrs.index(t) + k) % n] for t in ev)
        Ds.append(D_stat(d, sh))
    p = float(np.mean(np.array(Ds) >= obs - 1e-12))
    luokka = "tukee" if obs > 0 and p < 0.05 else ("kumoaa" if obs <= 0 else "ei ratkea")
    after = {t: float(np.mean([d[y] for y in (t + 1, t + 2, t + 3) if y <= LAST])) for t in ev}
    return {"tapahtumat": ev, "D": obs, "p": p, "siirtoja": n, "luokka": luokka, "dJalkeen": after}


# ---------- E4 ----------
def fit(x, y, br):
    X = np.column_stack([np.ones_like(x), x] + [np.maximum(x - b, 0) for b in br])
    beta, *_ = np.linalg.lstsq(X, y, rcond=None)
    sse = float(np.sum((y - X @ beta) ** 2))
    return sse, beta


def feasible(br, lo, hi, gapmin=8):
    pts = [lo] + list(br) + [hi]
    return all(b - a >= gapmin for a, b in zip(pts, pts[1:]))


def e4(G):
    x = np.array(sorted(G), dtype=float)
    y = np.array([G[int(t)] for t in x])
    lo, hi = FIRST, LAST
    cand = list(range(lo + 8, hi - 7))
    n = len(x)
    best = {0: ((), fit(x, y, [])[0])}
    # m = 1, 2: tyhjentävä haku
    for m in (1, 2):
        bb = None
        for br in itertools.combinations(cand, m):
            if feasible(br, lo, hi):
                sse = fit(x, y, br)[0]
                if bb is None or sse < bb[1]:
                    bb = (br, sse)
        best[m] = bb
    # m = 3–5: ahne lisäys edellisestä + koordinaattihaku
    for m in (3, 4, 5):
        prev = list(best[m - 1][0])
        bb = None
        for c in cand:
            br = tuple(sorted(prev + [c]))
            if c not in prev and feasible(br, lo, hi):
                sse = fit(x, y, br)[0]
                if bb is None or sse < bb[1]:
                    bb = (br, sse)
        br, sse = list(bb[0]), bb[1]
        improved = True
        while improved:
            improved = False
            for i in range(m):
                for c in cand:
                    trial = tuple(sorted(br[:i] + [c] + br[i + 1:]))
                    if len(set(trial)) == m and feasible(trial, lo, hi):
                        s2 = fit(x, y, trial)[0]
                        if s2 < sse - 1e-15:
                            br, sse, improved = list(trial), s2, True
        best[m] = (tuple(br), sse)
    bic = {m: n * math.log(best[m][1] / n) + (2 + 2 * m) * math.log(n) for m in best}
    m = min(bic, key=bic.get)
    br = list(best[m][0])
    _, beta = fit(x, y, br)
    slopes, s = [], beta[1]
    pts = [lo] + br + [hi]
    for i in range(len(pts) - 1):
        if i > 0:
            s += beta[1 + i]
        slopes.append({"alku": pts[i], "loppu": pts[i + 1], "kulmakerroin_pp": 100 * float(s)})
    X = np.column_stack([np.ones_like(x), x] + [np.maximum(x - b, 0) for b in br])
    sovite = {str(int(t)): float(v) for t, v in zip(x, X @ beta)}
    return {"bic": {str(k): v for k, v in bic.items()}, "katkoksia": m, "katkosvuodet": br, "vaiheet": slopes,
            "sovite": sovite,
            "vaihtoehdot": {str(k): list(best[k][0]) for k in best}}


def period_means(d):
    per = [(1861, 1913), (1920, 1938), (1948, 1990), (1991, 2007), (2008, 2024)]
    return [{"alku": a, "loppu": b, "d_pp": 100 * float(np.mean([d[t] for t in range(a, b + 1)]))} for a, b in per]


def own_growth(data, var, a, b, cs):
    return {c: math.log(data[c][var][b]) - math.log(data[c][var][a]) for c in cs}


def analyse(data, peers, var, rng, countries_e2, hR=10):
    d, G = gap(data, "FIN", peers, var)
    r = {}
    r["E1"] = e1(G)
    r["E1_10v"] = e1(G, length=10, target=2014, last_start=2003)
    r["E1_10v"]["huom"] = "kuvaileva"
    eps = episodes_e2(data, countries_e2, var, hR)
    r["E2"] = e2(eps, rng)
    r["E2"]["jaksot"] = eps
    ev = events_e3(data["FIN"]["REER"])
    r["E3"] = e3(d, ev)
    r["E4"] = e4(G)
    r["E4"]["jaksokeskiarvot"] = period_means(d)
    r["G"] = {str(t): G[t] for t in sorted(G)}
    r["omaKasvu_2008_2024"] = own_growth(data, var, 2008, 2024, ["FIN"] + peers)
    return r, d, G


def rounder(o):
    if isinstance(o, dict):
        return {k: rounder(v) for k, v in o.items()}
    if isinstance(o, list):
        return [rounder(v) for v in o]
    if isinstance(o, float):
        return round(o, 5)
    return o


def main():
    data = load()
    # esitarkistus E3: REER-suunta (markan kellutus 1992)
    reer = data["FIN"]["REER"]
    check = math.log(reer[1993]) - math.log(reer[1991])
    if check > 0:
        raise SystemExit("REER-suunta päinvastainen: käännä ja kirjaa")
    rng = np.random.default_rng(SEED)
    main_r, d, G = analyse(data, ["SWE", "DNK"], "rGDP_pc", rng, ["FIN", "SWE", "DNK"])
    herk = {}
    herk["1_norja"], *_ = analyse(data, ["SWE", "DNK", "NOR"], "rGDP_pc", np.random.default_rng(SEED),
                                  ["FIN", "SWE", "DNK", "NOR"])
    herk["2_kokonaisBKT"], *_ = analyse(data, ["SWE", "DNK"], "rGDP", np.random.default_rng(SEED),
                                        ["FIN", "SWE", "DNK"])
    # 3: E3 ilman tapahtumia, joiden vuosiin t−2…t osuu Suomen huippuvuosi (ei syvyysrajaa)
    fp = set(peaks(data["FIN"]["rGDP_pc"]))
    ev = [t for t in main_r["E3"]["tapahtumat"] if not any(y in fp for y in range(t - 2, t + 1))]
    herk["3_E3_ilman_lamanpohjia"] = e3(d, ev)
    herk["3_E3_ilman_lamanpohjia"]["poistetut"] = [t for t in main_r["E3"]["tapahtumat"] if t not in ev]
    herk["4_E1_sotavuodet_mukana"] = e1(G, war_ok=True)
    e5 = episodes_e2(data, ["FIN", "SWE", "DNK"], "rGDP_pc", hR=8)
    herk["5_E2_palautus_t8"] = e2(e5, np.random.default_rng(SEED))
    for k in ("1_norja", "2_kokonaisBKT"):
        herk[k].pop("G")
        for e in ("E4",):
            herk[k][e].pop("vaihtoehdot", None)
            herk[k][e].pop("sovite", None)
    out = {
        "rekisterointi": "docs/pitka-erkaantuminen.md",
        "aineisto": "src/data/pohjoismaat-macro.json",
        "esitarkistus": {"REER_FI_ln_1993_1991": check, "suunta": "nousu = vahvistuminen, ei käännetty"},
        "paa": main_r,
        "herkkyys": herk,
    }
    json.dump(rounder(out), open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(OUT)


if __name__ == "__main__":
    main()
