"""Näyttöverkon testit (docs/naytto-rekisteri.md) → src/data/naytto.json.

Lähteet: Turson indikaattorivienti (SKANNAUS_DIR/values.ndjson, ks. scripts/skannauskoe/fetch.py),
Tilastokeskuksen PxWeb (12dt, 12du, 115w, 13u5, 11ay) sekä aiemmin tehdyt testit
(scripts/skannauskoe/h1990_test.py, src/data/mitajos.json). Ajo:
SKANNAUS_DIR=scan-data/ H1990_RESULT=scan-data/h1990_result.json python3 scripts/naytto/build.py
"""
import json, math, os, random, re, sys, time, urllib.request
from datetime import date
import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
OUT = os.path.join(ROOT, "src", "data", "naytto.json")
D = os.environ.get("SKANNAUS_DIR", "scan-data/")
PX = "https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/"
COUNTRIES = ["FI", "SE", "NO", "DK"]


def px(table, query):
    sel = lambda v: {"filter": "all", "values": ["*"]} if v == "*" else {"filter": "item", "values": v}
    body = json.dumps({"query": [{"code": c, "selection": sel(v)} for c, v in query],
                       "response": {"format": "json-stat2"}}).encode()
    for attempt in range(5):
        try:
            req = urllib.request.Request(PX + table, data=body, headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=120) as r:
                d = json.load(r)
            break
        except Exception:
            if attempt == 4:
                raise
            time.sleep(3 * (attempt + 1))
    ids, size = d["id"], d["size"]
    cats = [sorted(d["dimension"][i]["category"]["index"], key=d["dimension"][i]["category"]["index"].get) for i in ids]
    out = {}
    for pos, v in enumerate(d["value"]):
        if v is None:
            continue
        idx, p = [], pos
        for s in reversed(size):
            idx.append(p % s); p //= s
        idx.reverse()
        out[tuple(cats[j][idx[j]] for j in range(len(ids)))] = v
    return ids, out


# ——— yhteiset menetelmät (samat kuin src/lib/scanner.ts: rajaus 5–95 %, AR(1)-suodatus) ———

def changes(series, log):
    return {y: (math.log(series[y]) - math.log(series[y - 1]) if log else series[y] - series[y - 1])
            for y in series if y - 1 in series}


def prewhiten(ch):
    if len(ch) < 10:
        return {}
    vals = sorted(ch.values())
    q = lambda p: float(np.quantile(vals, p))
    lo, hi = q(0.05), q(0.95)
    w = {y: min(hi, max(lo, v)) for y, v in ch.items()}
    m = sum(w.values()) / len(w)
    num = sum((v - m) * (w[y - 1] - m) for y, v in w.items() if y - 1 in w)
    den = sum((v - m) ** 2 for v in w.values())
    phi = num / den if den else 0
    return {y: v - m - phi * (w[y - 1] - m) for y, v in w.items() if y - 1 in w}


def pairs(x, y, lag):
    """(x[t−lag], y[t]) -parit."""
    return [(x[t - lag], y[t]) for t in y if t - lag in x]


def corr(ps):
    if len(ps) < 8:
        return None, len(ps)
    a = np.array(ps)
    return float(np.corrcoef(a[:, 0], a[:, 1])[0, 1]), len(ps)


def p_two_sided(r, n):
    z = math.atanh(min(0.999999, abs(r))) * math.sqrt(max(1, n - 3))
    return math.erfc(z / math.sqrt(2))


def lead_corr(cause, effect, lags=(1, 2)):
    """Vahvin viivekorrelaatio (syy edellä), Šidákin korjaus viiveiden määrälle."""
    best = None
    for k in lags:
        r, n = corr(pairs(cause, effect, k))
        if r is not None and (best is None or abs(r) > abs(best[0])):
            best = (r, n, k)
    if best is None:
        return None
    r, n, k = best
    p = 1 - (1 - p_two_sided(r, n)) ** len(lags)
    return {"r": round(r, 3), "n": n, "lag": k, "p": round(p, 4)}


# ——— H1: nuorten naisten työttömyys → syntyvyys ———

def turso_nordic():
    keys = {"nordics.unemployment_rate_25_34_women_1990_2024": "uw", "nordics.unemployment_rate_25_34_men_1990_2024": "um",
            "nordics.tfr_1950_2024": "tfr"}
    out = {v: {c: {} for c in COUNTRIES} for v in keys.values()}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g, v, kind = json.loads(line)
        if k in keys and g in COUNTRIES and v is not None and kind in ("observed", "estimate"):
            out[keys[k]][g][int(y)] = float(v)
    # TFR vain vuosittaiselta jaksolta (Turson sarjassa ennen 1990 viiden vuoden välein)
    for c in COUNTRIES:
        out["tfr"][c] = {y: v for y, v in out["tfr"][c].items() if y >= 1990}
    return out


def h1(nordic, fi_tfr):
    tfr = {c: dict(nordic["tfr"][c]) for c in COUNTRIES}
    tfr["FI"].update({y: v for y, v in fi_tfr.items() if y >= 1990})  # Tilastokeskuksen virallinen, myös 2025
    pw = {c: prewhiten(changes(tfr[c], True)) for c in COUNTRIES}
    res = {}
    for key in ("uw", "um"):
        per = {}
        pooled = {1: [], 2: []}
        for c in COUNTRIES:
            u = prewhiten(changes(nordic[key][c], False))
            per[c] = lead_corr(u, pw[c])
            for k in (1, 2):
                pooled[k] += pairs(u, pw[c], k)
        best = None
        for k in (1, 2):
            r, n = corr(pooled[k])
            if best is None or abs(r) > abs(best[0]):
                best = (r, n, k)
        r, n, k = best
        res[key] = {"countries": per, "pooled": {"r": round(r, 3), "n": n, "lag": k,
                                                    "p": round(1 - (1 - p_two_sided(r, n)) ** 2, 4)}}
        # Toisto ilman Suomea, josta yhteys löydettiin (tiukempi tarkistus)
        oth = {1: [], 2: []}
        for c in ("SE", "NO", "DK"):
            u = prewhiten(changes(nordic[key][c], False))
            for k in (1, 2):
                oth[k] += pairs(u, pw[c], k)
        best = max(((corr(oth[k])[0], corr(oth[k])[1], k) for k in (1, 2)), key=lambda x: abs(x[0]))
        res[key]["others"] = {"r": round(best[0], 3), "n": best[1], "lag": best[2],
                              "p": round(1 - (1 - p_two_sided(best[0], best[1])) ** 2, 4)}
    t1 = res["uw"]
    others = {c: t1["countries"][c] for c in ("SE", "NO", "DK")}
    t1_result = "tukee" if t1["pooled"]["r"] < 0 and t1["pooled"]["p"] < 0.05 else "kumoaa" if t1["pooled"]["r"] >= 0 else "ei-ratkea"
    t3_result = "tukee" if res["uw"]["pooled"]["r"] < res["um"]["pooled"]["r"] else "ei-ratkea"

    # Ennuste: yhdistetty malli Δlog TFR(t) = a + b ΔU(t−2), raa'oilla muutoksilla (ei suodatusta)
    xs, ys = [], []
    for c in COUNTRIES:
        du = changes(nordic["uw"][c], False)
        dt = changes(tfr[c], True)
        for t in dt:
            if t - 2 in du:
                xs.append(du[t - 2]); ys.append(dt[t])
    X = np.column_stack([np.ones(len(xs)), xs])
    coef, *_ = np.linalg.lstsq(X, np.array(ys), rcond=None)
    resid = np.array(ys) - X @ coef
    sd = float(np.std(resid, ddof=2))
    du_fi = changes(nordic["uw"]["FI"], False)
    last_tfr_year = max(tfr["FI"])
    preds = []
    level = tfr["FI"][last_tfr_year]
    for target in (last_tfr_year + 1, last_tfr_year + 2):
        if target - 2 not in du_fi:
            continue
        steps = target - last_tfr_year
        mu = float(coef[0] + coef[1] * du_fi[target - 2])
        # edellisen ennusteen keskiarvo pohjana; epävarmuus kasvaa askelten mukana
        level = level * math.exp(mu)
        half = 1.2816 * sd * math.sqrt(steps)
        preds.append({"id": f"h1-tfr-{target}", "target": "Kokonaishedelmällisyysluku, Suomi (Tilastokeskus 12dt)",
                      "year": target, "point": round(level, 3), "lo": round(level * math.exp(-half), 3),
                      "hi": round(level * math.exp(half), 3), "registered": str(date.today()),
                      "basis": f"Naisten 25–34 työttömyyden muutos {target - 2}: {du_fi[target - 2]:+.1f} %-yks.",
                      "actual": None})
    regional = h1_regional()
    expect = h1b_expectations(nordic, tfr, pw)
    temporary = h1c_temporary(nordic, pw)
    firstborn = h1d_firstborn(nordic, tfr)
    firstborn_cohorts = h1d_cohorts()
    return {
        "firstbornCohorts": firstborn_cohorts,
        "firstborn": firstborn,
        "temporary": temporary,
        "expectations": expect,
        "tests": [
            {"id": "toisto", "design": "toisto", "result": t1_result,
             "summary": f"Yhdistetty r = {t1['pooled']['r']:.2f} (viive {t1['pooled']['lag']} v, n = {t1['pooled']['n']}, p = {t1['pooled']['p']:.3f})",
             "detail": {"countries": t1["countries"], "pooled": t1["pooled"], "others": t1["others"]}},
            {"id": "annos", "design": "annos", "result": regional["result"], "summary": regional["summary"], "detail": regional},
            {"id": "tasmallisyys", "design": "tasmallisyys", "result": t3_result,
             "summary": f"Naiset r = {res['uw']['pooled']['r']:.2f}, miehet r = {res['um']['pooled']['r']:.2f} (yhdistetty)",
             "detail": {"women": res["uw"]["pooled"], "men": res["um"]["pooled"], "menCountries": res["um"]["countries"]}},
        ],
        "model": {"a": round(float(coef[0]), 4), "b": round(float(coef[1]), 4), "sd": round(sd, 4), "n": len(xs)},
        "predictions": preds,
        "nordic": {"tfr": {c: sorted(tfr[c].items()) for c in COUNTRIES}, "uw": {c: sorted(nordic["uw"][c].items()) for c in COUNTRIES}},
    }


def confidence_annual():
    """Eurostat ei_bsco_m: kuluttajien luottamus (BS-CSMCI, SA, saldoluku), vuoden kuukausien keskiarvo."""
    url = ("https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ei_bsco_m?"
           "geo=FI&geo=SE&geo=DK&indic=BS-CSMCI&s_adj=SA&unit=BAL&format=JSON&lang=en")
    with urllib.request.urlopen(url, timeout=120) as r:
        d = json.load(r)
    geo = {v: k for k, v in d["dimension"]["geo"]["category"]["index"].items()}
    tim = {v: k for k, v in d["dimension"]["time"]["category"]["index"].items()}
    nt = len(tim)
    months = {}
    for pos, v in d["value"].items():
        p = int(pos)
        g, t = geo[p // nt], tim[p % nt]
        months.setdefault(g, {}).setdefault(int(t[:4]), []).append(v)
    # vain täydet vuodet
    return {g: {y: sum(v) / len(v) for y, v in ys.items() if len(v) == 12} for g, ys in months.items()}


def h1b_expectations(nordic, tfr, pw):
    """T4 (docs/naytto-rekisteri.md, kirjattu ennen laskentaa): luottamus vs. naisten 25–34 työttömyys
    samoissa maissa (FI, SE, DK) ja samoina vuosina."""
    conf = confidence_annual()
    cs = ["FI", "SE", "DK"]
    pc = {c: prewhiten(changes(conf[c], False)) for c in cs}
    pu = {c: prewhiten(changes(nordic["uw"][c], False)) for c in cs}

    def pooled(src, years_ok):
        best = None
        for k in (1, 2):
            ps = []
            for c in cs:
                ps += [(src[c][t - k], pw[c][t]) for t in pw[c] if t - k in src[c] and years_ok(c, t, k)]
            r, n = corr(ps)
            if r is not None and (best is None or abs(r) > abs(best[0])):
                best = (r, n, k)
        r, n, k = best
        return {"r": round(r, 3), "n": n, "lag": k, "p": round(1 - (1 - p_two_sided(r, n)) ** 2, 4)}

    # yhteiset vuodet: molemmilla selittäjillä on suodatettu muutos samalla viiveellä
    common = lambda c, t, k: t - k in pc[c] and t - k in pu[c]
    conf_c, unemp_c = pooled(pc, common), pooled(pu, common)
    conf_long = pooled(pc, lambda c, t, k: True)
    per = {c: lead_corr(pc[c], pw[c]) for c in cs}
    if conf_c["r"] <= 0:
        result = "kumoaa"
    elif conf_c["p"] < 0.05 and abs(conf_c["r"]) >= abs(unemp_c["r"]):
        result = "tukee"
    else:
        result = "ei-ratkea"
    yrs = sorted({y for c in cs for y in conf[c]})
    return {"id": "odotukset", "design": "ajoitus", "result": result,
            "summary": (f"Luottamus r = {conf_c['r']:.2f} (viive {conf_c['lag']} v, p = {conf_c['p']:.3f}), "
                        f"työttömyys samoina vuosina r = {unemp_c['r']:.2f} (p = {unemp_c['p']:.3f}); Suomi, Ruotsi, Tanska"),
            "detail": {"confidence": conf_c, "unemployment": unemp_c, "confidenceLong": conf_long, "countries": per,
                       "confidenceYears": [yrs[0], yrs[-1]],
                       "series": {c: sorted((y, round(v, 2)) for y, v in conf[c].items()) for c in cs}},
            "date": str(date.today())}


def eurostat_temporary():
    """Eurostat lfsa_etpgan: määräaikaisten osuus palkansaajista (%), naiset 25–34, kaikki kansalaisuudet."""
    url = ("https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/lfsa_etpgan?"
           + "&".join(f"geo={c}" for c in COUNTRIES) + "&sex=F&age=Y25-34&citizen=TOTAL&unit=PC&format=JSON&lang=en")
    with urllib.request.urlopen(url, timeout=120) as r:
        d = json.load(r)
    geo = {v: k for k, v in d["dimension"]["geo"]["category"]["index"].items()}
    tim = {v: k for k, v in d["dimension"]["time"]["category"]["index"].items()}
    nt = len(tim)
    out = {}
    for pos, v in d["value"].items():
        p = int(pos)
        out.setdefault(geo[p // nt], {})[int(tim[p % nt])] = float(v)
    return out


def h1c_temporary(nordic, pw):
    """T5 (docs/naytto-rekisteri.md, kirjattu ennen laskentaa): määräaikaisuus vs. työttömyys,
    naiset 25–34, FI SE NO DK, samat maat ja vuodet."""
    temp = eurostat_temporary()
    pt = {c: prewhiten(changes(temp[c], False)) for c in COUNTRIES}
    pu = {c: prewhiten(changes(nordic["uw"][c], False)) for c in COUNTRIES}

    def triples(k):
        return [(pt[c][t - k], pu[c][t - k], pw[c][t]) for c in COUNTRIES for t in pw[c] if t - k in pt[c] and t - k in pu[c]]

    def pooled(col):
        best = None
        for k in (1, 2):
            ps = [(x[col], x[2]) for x in triples(k)]
            r, n = corr(ps)
            if r is not None and (best is None or abs(r) > abs(best[0])):
                best = (r, n, k)
        r, n, k = best
        return {"r": round(r, 3), "n": n, "lag": k, "p": round(1 - (1 - p_two_sided(r, n)) ** 2, 4)}

    tmp_c, une_c = pooled(0), pooled(1)
    # osittaiskorrelaatio: määräaikaisuus ja syntyvyys, kun työttömyys on vakioitu (määräaikaisuuden viiveellä)
    a = np.array(triples(tmp_c["lag"]))
    res = lambda y: y - np.polyval(np.polyfit(a[:, 1], y, 1), a[:, 1])
    pr = float(np.corrcoef(res(a[:, 0]), res(a[:, 2]))[0, 1])
    partial = {"r": round(pr, 3), "n": len(a), "lag": tmp_c["lag"], "p": round(p_two_sided(pr, len(a) - 1), 4)}
    per = {c: lead_corr(pt[c], pw[c]) for c in COUNTRIES}
    if tmp_c["r"] >= 0:
        result = "kumoaa"
    elif tmp_c["p"] < 0.05 and abs(tmp_c["r"]) >= abs(une_c["r"]):
        result = "tukee"
    else:
        result = "ei-ratkea"
    return {"id": "maaraaikaisuus", "design": "tasmallisyys", "result": result,
            "summary": (f"Määräaikaisuus r = {tmp_c['r']:.2f} (viive {tmp_c['lag']} v, p = {tmp_c['p']:.3f}), "
                        f"työttömyys samoina vuosina r = {une_c['r']:.2f} (p = {une_c['p']:.3f}); Suomi, Ruotsi, Norja, Tanska"),
            "detail": {"temporary": tmp_c, "unemployment": une_c, "partial": partial, "countries": per,
                       "series": {c: sorted(temp[c].items()) for c in COUNTRIES}},
            "date": str(date.today())}


def eurostat_birth_order():
    """Eurostat demo_fordagec: elävänä syntyneet järjestysluvun mukaan (kaikki iät)."""
    url = ("https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/demo_fordagec?"
           + "&".join(f"geo={c}" for c in COUNTRIES) + "&age=TOTAL&format=JSON&lang=en")
    with urllib.request.urlopen(url, timeout=120) as r:
        d = json.load(r)
    dims = d["id"]; size = d["size"]
    cats = [{v: k for k, v in d["dimension"][i]["category"]["index"].items()} for i in dims]
    out = {}
    for pos, v in d["value"].items():
        p, idx = int(pos), []
        for s_ in reversed(size):
            idx.append(p % s_); p //= s_
        idx.reverse()
        k = {dims[j]: cats[j][idx[j]] for j in range(len(dims))}
        out.setdefault(k["geo"], {}).setdefault(int(k["time"]), {})[k["ord_brth"]] = v
    return out


def h1d_firstborn(nordic, tfr):
    """T6 (docs/naytto-rekisteri.md, kirjattu ennen laskentaa): esikoiset vs. myöhemmät lapset."""
    bo = eurostat_birth_order()
    first, later = {}, {}
    for c in COUNTRIES:
        first[c], later[c] = {}, {}
        for y, b in bo.get(c, {}).items():
            known = sum(v for k, v in b.items() if k not in ("TOTAL", "UNK"))
            if y in tfr[c] and known and "1" in b:
                f = tfr[c][y] * b["1"] / known
                first[c][y] = f; later[c][y] = tfr[c][y] - f
    # tarkistus: Suomen likiarvo vs. tarkka esikoisten hedelmällisyys (indicators.json)
    ind = json.load(open(os.path.join(ROOT, "src", "data", "indicators.json")))
    items = ind if isinstance(ind, list) else ind.get("series", ind.get("indicators", ind))
    items = items if isinstance(items, list) else list(items.values())
    exact = {int(y): v for y, v in next(i for i in items if i.get("key") == "statfin.synt.tfr_order_1")["values"]}
    ca, ce = changes(first["FI"], True), changes(exact, True)
    common = sorted(set(ca) & set(ce))
    check = float(np.corrcoef([ca[y] for y in common], [ce[y] for y in common])[0, 1])
    pu = {c: prewhiten(changes(nordic["uw"][c], False)) for c in COUNTRIES}
    if check >= 0.9:
        cs, src_first, used = COUNTRIES, first, "likiarvo, neljä maata"
    else:
        cs, src_first, used = ["FI"], {"FI": exact}, "Suomen tarkka sarja (likiarvo ei läpäissyt tarkistusta)"
    pf = {c: prewhiten(changes(src_first[c], True)) for c in cs}
    pl = {c: prewhiten(changes(later[c], True)) for c in cs}

    def pooled(target):
        best = None
        for k in (1, 2):
            ps = [(pu[c][t - k], target[c][t]) for c in cs for t in target[c] if t - k in pu[c] and t <= 2024]
            r, n = corr(ps)
            if r is not None and (best is None or abs(r) > abs(best[0])):
                best = (r, n, k)
        r, n, k = best
        return {"r": round(r, 3), "n": n, "lag": k, "p": round(1 - (1 - p_two_sided(r, n)) ** 2, 4)}

    f, l = pooled(pf), pooled(pl)
    per = {c: {"first": lead_corr(pu[c], pf[c]), "later": lead_corr(pu[c], pl[c])} for c in cs}
    if f["r"] >= 0 or (l["r"] < f["r"] and l["p"] < 0.05):
        result = "kumoaa"
    elif f["p"] < 0.05 and abs(f["r"]) > abs(l["r"]):
        result = "tukee"
    else:
        result = "ei-ratkea"
    if len(cs) == 1 and result == "tukee":
        result = "ei-ratkea"
    return {"id": "esikoiset", "design": "tasmallisyys", "result": result,
            "summary": (f"Esikoiset r = {f['r']:.2f} (viive {f['lag']} v, p = {f['p']:.3f}), myöhemmät lapset r = {l['r']:.2f} "
                        f"(viive {l['lag']} v, p = {l['p']:.3f}); {used}"),
            "detail": {"first": f, "later": l, "countries": per, "check": round(check, 3), "used": used,
                       "share": {c: sorted((y, round(first[c][y] / tfr[c][y], 3)) for y in first[c]) for c in COUNTRIES}},
            "date": str(date.today())}


def h1e(fi_tfr):
    """H1e (docs/naytto-rekisteri.md): työllisyys 30–34 → syntyvyys. Toisto seulasta, annos–vaste maakunnittain, ennuste."""
    seula = json.load(open(os.path.join(ROOT, "src", "data", "seula.json")))["designs"]["maa"]
    g = next(r for r in seula["rows"] if r["x"] == "safe_corridor.employment_rate_30_34" and r["y"] == "nordics.tfr_1950_2024")
    t1 = {"id": "toisto", "design": "toisto", "result": "tukee" if g["status"] == "jyva" else "ei-ratkea", "date": "2026-11-27",
          "summary": f"Seula: löytö Suomessa r = {g['rD']:.2f}, vahvistus Ruotsissa, Norjassa ja Tanskassa r = {g['rC']:.2f} (viive {g['lag']} v, p = {g['pC']:.4f})",
          "detail": g}

    # T2 annos–vaste: rekisterityöllisyys 30–34 maakunnittain
    ids_t, tf = px("synt/12du.px", [("alue_23_20260101", "*"), ("contentscode", ["tfr"]), ("timeperiod_y", "*")])
    ids_w, pop = px("tyokay/115w.px", [("alue_28_20250101", "*"), ("timeperiod_y", "*"), ("paaasial_toimin_3_20180101", ["SSS", "11"]),
                                      ("ikaryhma_10_20180101", ["30-34"]), ("sukupuoli_9_20180101", ["SSS"])])
    regions = sorted({k[0] for k in tf if k[0].startswith("MK") and k[0] != "MK21"})
    yi = ids_t.index("timeperiod_y")
    tfr = {r: {int(k[yi]): v for k, v in tf.items() if k[0] == r} for r in regions}
    emp = {}
    for r in regions:
        e = {}
        for k, v in pop.items():
            if k[0] != r:
                continue
            y = int(k[ids_w.index("timeperiod_y")]); e.setdefault(y, [0, 0])
            e[y][0 if k[ids_w.index("paaasial_toimin_3_20180101")] == "11" else 1] += v
        emp[r] = {y: 100 * a / b for y, (a, b) in e.items() if b}
    regions = [r for r in regions if emp.get(r)]
    years = [t for t in range(1992, 2026) if all(t in tfr[r] and t - 2 in emp[r] for r in regions)]

    def fe(E):
        rows = [(r, t, math.log(tfr[r][t]), E[r][t - 2]) for r in regions for t in years]
        a = np.array([[x[2], x[3]] for x in rows])
        ri = [regions.index(x[0]) for x in rows]; ti = [years.index(x[1]) for x in rows]
        for col in (0, 1):
            v = a[:, col].copy()
            for _ in range(20):
                for idx, n in ((ri, len(regions)), (ti, len(years))):
                    s_ = np.bincount(idx, v, n) / np.maximum(np.bincount(idx, None, n), 1)
                    v = v - s_[idx]
            a[:, col] = v
        return float((a[:, 0] @ a[:, 1]) / (a[:, 1] @ a[:, 1])), len(rows)

    b, n = fe(emp)
    rng = random.Random(2); R = 2000; ge = 0
    for _ in range(R):
        perm = regions[:]; rng.shuffle(perm)
        if fe({r: emp[p] for r, p in zip(regions, perm)})[0] >= b:
            ge += 1
    p = (ge + 1) / (R + 1)
    result = "tukee" if b > 0 and p < 0.05 else "kumoaa" if b <= 0 else "ei-ratkea"
    pct = (math.exp(b) - 1) * 100
    Ylog = {r: {t: math.log(v) for t, v in tfr[r].items()} for r in regions}
    chk, result = panel_checks(Ylog, emp, regions, years, b, 2, 1, result, 21)
    pctf = lambda v: f"{(math.exp(v) - 1) * 100:+.2f} %"
    t2 = {"id": "annos", "design": "annos", "result": result, "date": str(date.today()),
          "summary": f"1 %-yks. suurempi työllisyysnousu kuin muualla → syntyvyys {pct:+.2f} % kahden vuoden päästä (p = {p:.3f}, {len(regions)} maakuntaa, {years[0]}–{years[-1]})." + checks_text(chk, pctf),
          "detail": {"b": round(b, 5), "pctPerPoint": round(pct, 2), "p": round(p, 4), "n": n, "regions": len(regions), "years": [years[0], years[-1]], "checks": chk}}

    # E2 ennuste: Pohjoismaiden yhdistetty malli
    E = {c: {} for c in COUNTRIES}; T = {c: {} for c in COUNTRIES}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if g_ in COUNTRIES and v is not None and kind in ("observed", "estimate"):
            if k == "safe_corridor.employment_rate_30_34":
                E[g_][int(y)] = float(v)
            elif k == "nordics.tfr_1950_2024" and int(y) >= 1990:
                T[g_][int(y)] = float(v)
    T["FI"].update({y: v for y, v in fi_tfr.items() if y >= 1990})
    xs, ys = [], []
    for c in COUNTRIES:
        de, dt = changes(E[c], False), changes(T[c], True)
        for t in dt:
            if t - 2 in de:
                xs.append(de[t - 2]); ys.append(dt[t])
    X = np.column_stack([np.ones(len(xs)), xs])
    coef, *_ = np.linalg.lstsq(X, np.array(ys), rcond=None)
    sd = float(np.std(np.array(ys) - X @ coef, ddof=2))
    de_fi = changes(E["FI"], False)
    last = max(T["FI"]); level = T["FI"][last]; preds = []
    for target in (last + 1, last + 2):
        if target - 2 not in de_fi:
            continue
        steps = target - last
        level = level * math.exp(float(coef[0] + coef[1] * de_fi[target - 2]))
        half = 1.2816 * sd * math.sqrt(steps)
        preds.append({"id": f"h1e-tfr-{target}", "target": "Kokonaishedelmällisyysluku, Suomi (Tilastokeskus 12dt)", "year": target,
                      "point": round(level, 3), "lo": round(level * math.exp(-half), 3), "hi": round(level * math.exp(half), 3),
                      "registered": str(date.today()), "basis": f"Työllisyysasteen 30–34 muutos {target - 2}: {de_fi[target - 2]:+.1f} %-yks.", "actual": None})
    return {"tests": [t1, t2], "predictions": preds,
            "model": {"a": round(float(coef[0]), 4), "b": round(float(coef[1]), 4), "sd": round(sd, 4), "n": len(xs)}}


def eurostat_annual(dataset, params):
    """Eurostat-taulun vuosiarvot maittain, kun muut ulottuvuudet on rajattu yhteen arvoon."""
    url = f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/{dataset}?{params}&format=JSON&lang=en"
    with urllib.request.urlopen(url, timeout=120) as r:
        d = json.load(r)
    geo = {v: k for k, v in d["dimension"]["geo"]["category"]["index"].items()}
    tim = {v: k for k, v in d["dimension"]["time"]["category"]["index"].items()}
    nt = len(tim)
    out = {}
    for pos, v in d["value"].items():
        p = int(pos)
        out.setdefault(geo[p // nt], {})[int(tim[p % nt][:4])] = float(v)
    return out


def h1f(fi_tfr):
    """H1f (docs/naytto-rekisteri.md): asuntojen reaalihinnat ja pitkät korot vs. työllisyys 30–34."""
    E = {c: {} for c in COUNTRIES}; T = {c: {} for c in COUNTRIES}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if g_ in COUNTRIES and v is not None and kind in ("observed", "estimate"):
            if k == "safe_corridor.employment_rate_30_34":
                E[g_][int(y)] = float(v)
            elif k == "nordics.tfr_1950_2024" and int(y) >= 1990:
                T[g_][int(y)] = float(v)
    T["FI"].update({y: v for y, v in fi_tfr.items() if y >= 1990})
    pw = {c: prewhiten(changes(T[c], True)) for c in COUNTRIES}
    pe = {c: prewhiten(changes(E[c], False)) for c in COUNTRIES}
    geos = "&".join(f"geo={c}" for c in COUNTRIES)
    hpi = eurostat_annual("prc_hpi_a", f"{geos}&purchase=TOTAL&unit=I15_A_AVG")
    hicp = eurostat_annual("prc_hicp_aind", f"{geos}&coicop=CP00&unit=INX_A_AVG")
    rate = eurostat_annual("irt_lt_mcby_a", "geo=FI&geo=SE&geo=DK&int_rt=MCBY")
    real = {c: {y: hpi[c][y] / hicp[c][y] * 100 for y in hpi.get(c, {}) if y in hicp.get(c, {})} for c in COUNTRIES}

    def run(pred, log, cs, y_from, tid, label):
        pp = {c: prewhiten(changes({y: v for y, v in pred[c].items() if y >= y_from - 1}, log)) for c in cs}

        def pooled(src):
            best = None
            for k in (1, 2):
                ps = [(src[c][t - k], pw[c][t]) for c in cs for t in pw[c] if t - k in pp[c] and t - k in pe[c]]
                r, n = corr(ps)
                if r is not None and (best is None or abs(r) > abs(best[0])):
                    best = (r, n, k)
            r, n, k = best
            return {"r": round(r, 3), "n": n, "lag": k, "p": round(1 - (1 - p_two_sided(r, n)) ** 2, 4)}

        a, b = pooled(pp), pooled(pe)
        per = {c: lead_corr(pp[c], pw[c]) for c in cs}
        res = "kumoaa" if a["r"] >= 0 else "tukee" if a["p"] < 0.05 and abs(a["r"]) >= abs(b["r"]) else "ei-ratkea"
        return {"id": tid, "design": "ajoitus", "result": res, "date": str(date.today()),
                "summary": (f"{label} r = {a['r']:.2f} (viive {a['lag']} v, p = {a['p']:.3f}), työllisyys 30–34 samoina vuosina "
                            f"r = {b['r']:.2f} (p = {b['p']:.3f}); {', '.join({'FI': 'Suomi', 'SE': 'Ruotsi', 'NO': 'Norja', 'DK': 'Tanska'}[c] for c in cs)}"),
                "detail": {"predictor": a, "employment": b, "countries": per,
                           "series": {c: sorted((y, round(v, 2)) for y, v in pred[c].items() if y >= y_from) for c in cs}}}

    t1 = run(real, True, COUNTRIES, 2005, "hinnat", "Asuntojen reaalihinnat")
    t2 = run(rate, False, ["FI", "SE", "DK"], 1990, "korot", "Pitkä korko")
    return {"tests": [t1, t2], "predictions": []}


def eurostat_multi(dataset, params):
    """Eurostat-taulu purettuna: {(muut ulottuvuudet…, geo): {vuosi: arvo}}."""
    url = f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/{dataset}?{params}&format=JSON&lang=en"
    with urllib.request.urlopen(url, timeout=120) as r:
        d = json.load(r)
    ids, size = d["id"], d["size"]
    cats = [{v: k for k, v in d["dimension"][i]["category"]["index"].items()} for i in ids]
    out = {}
    for pos, v in d["value"].items():
        p, idx = int(pos), []
        for s_ in reversed(size):
            idx.append(p % s_); p //= s_
        idx.reverse()
        k = {ids[j]: cats[j][idx[j]] for j in range(len(ids))}
        key = tuple(k[i] for i in ids if i not in ("time", "freq"))
        out.setdefault(key, {})[int(k["time"][:4])] = float(v)
    return ids, out


def r2(v):
    """Kaksi desimaalia tavallisella pyöristyksellä (0,365 → 0,37), kuten sivun luvuissa."""
    return f"{math.floor(abs(v) * 100 + 0.5) / 100 * (1 if v >= 0 else -1):.2f}"


def h1g(fi_tfr):
    """H1g (docs/naytto-rekisteri.md): rahan riittävyys. Reaalitulot, luotto, annos–vaste maakunnittain + kuvaileva osa."""
    E = {c: {} for c in COUNTRIES}; T = {c: {} for c in COUNTRIES}; jst = {}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if v is None or kind not in ("observed", "estimate"):
            continue
        if g_ in COUNTRIES and k == "safe_corridor.employment_rate_30_34":
            E[g_][int(y)] = float(v)
        elif g_ in COUNTRIES and k == "nordics.tfr_1950_2024" and int(y) >= 1990:
            T[g_][int(y)] = float(v)
        elif k in ("fi.historical20261026.jst.money", "fi.historical20261026.jst.tloans") and int(y) >= 1995:
            jst.setdefault(k.split(".")[-1], {})[int(y)] = float(v)
    T["FI"].update({y: v for y, v in fi_tfr.items() if y >= 1990})
    cs = ["FI", "SE", "DK"]
    pw = {c: prewhiten(changes(T[c], True)) for c in cs}
    pe = {c: prewhiten(changes(E[c], False)) for c in cs}
    geos = "&".join(f"geo={c}" for c in cs)
    ids, ki = eurostat_multi("nasa_10_ki", f"{geos}&sector=S14_S15&na_item=B7G_R_HAB_GR&na_item=DIR_S14_S15&na_item=B7G_R_HAB_2010")
    gi, ni = ids.index("geo"), ids.index("na_item")
    keys = [i for i in ids if i not in ("time", "freq")]
    pick = lambda item: {k[keys.index("geo")]: v for k, v in ki.items() if k[keys.index("na_item")] == item}
    growth, dti, index = pick("B7G_R_HAB_GR"), pick("DIR_S14_S15"), pick("B7G_R_HAB_2010")

    def run(pp, cs_, tid, label, design="ajoitus"):
        def pooled(src):
            best = None
            for k in (1, 2):
                ps = [(src[c][t - k], pw[c][t]) for c in cs_ for t in pw[c] if t - k in pp[c] and t - k in pe[c]]
                r, n = corr(ps)
                if r is not None and (best is None or abs(r) > abs(best[0])):
                    best = (r, n, k)
            r, n, k = best
            return {"r": round(r, 3), "n": n, "lag": k, "p": round(1 - (1 - p_two_sided(r, n)) ** 2, 4)}
        a, b = pooled(pp), pooled(pe)
        per = {c: lead_corr(pp[c], pw[c]) for c in cs_}
        res = "kumoaa" if a["r"] <= 0 else "tukee" if a["p"] < 0.05 and abs(a["r"]) >= abs(b["r"]) else "ei-ratkea"
        return {"id": tid, "design": design, "result": res, "date": str(date.today()),
                "summary": f"{label} r = {r2(a['r'])} (viive {a['lag']} v, p = {a['p']:.3f}), työllisyys 30–34 samoina vuosina r = {r2(b['r'])} (p = {b['p']:.3f}); Suomi, Ruotsi, Tanska",
                "detail": {"predictor": a, "employment": b, "countries": per}}

    # vuosimuutos on jo muutos: suodatetaan sellaisenaan
    t1 = run({c: prewhiten({y: v for y, v in growth[c].items() if y >= 1996}) for c in cs}, cs, "tulot", "Reaalitulot")
    t2 = run({c: prewhiten(changes({y: v for y, v in dti[c].items() if y >= 1995}, False)) for c in cs}, cs, "luotto", "Velka / tulot")

    # T3 annos–vaste maakunnittain
    ids_t, tf = px("synt/12du.px", [("alue_23_20260101", "*"), ("contentscode", ["tfr"]), ("timeperiod_y", "*")])
    ids_i, inc = px("tjt/14ww.px", [("alue_23_20250101", [f"MK{n:02d}" for n in range(1, 20) if n != 3]), ("contentscode", ["tjt-ekvikturaha_med"]), ("timeperiod_y", "*")])
    regions = sorted({k[0] for k in inc if k[0] != "MK21"} & {k[0] for k in tf})
    yt, yi_ = ids_t.index("timeperiod_y"), ids_i.index("timeperiod_y")
    tfr = {r: {int(k[yt]): v for k, v in tf.items() if k[0] == r} for r in regions}
    lin = {r: {int(k[yi_]): math.log(v) for k, v in inc.items() if k[0] == r and v} for r in regions}
    years = [t for t in range(1997, 2026) if all(t in tfr[r] and t - 2 in lin[r] for r in regions)]

    def fe(X):
        rows = [(r, t, math.log(tfr[r][t]), X[r][t - 2]) for r in regions for t in years]
        a = np.array([[x[2], x[3]] for x in rows])
        ri = [regions.index(x[0]) for x in rows]; ti = [years.index(x[1]) for x in rows]
        for col in (0, 1):
            v = a[:, col].copy()
            for _ in range(20):
                for idx, n in ((ri, len(regions)), (ti, len(years))):
                    s_ = np.bincount(idx, v, n) / np.maximum(np.bincount(idx, None, n), 1)
                    v = v - s_[idx]
            a[:, col] = v
        return float((a[:, 0] @ a[:, 1]) / (a[:, 1] @ a[:, 1])), len(rows)

    b, n = fe(lin)
    rng = random.Random(3); R = 2000; ge = 0
    for _ in range(R):
        perm = regions[:]; rng.shuffle(perm)
        if fe({r: lin[p] for r, p in zip(regions, perm)})[0] >= b:
            ge += 1
    p = (ge + 1) / (R + 1)
    res3 = "tukee" if b > 0 and p < 0.05 else "kumoaa" if b <= 0 else "ei-ratkea"
    per10 = (math.exp(b * math.log(1.1)) - 1) * 100  # 10 % suurempi tulo → syntyvyyden muutos %
    Ylog = {r: {t: math.log(v) for t, v in tfr[r].items()} for r in regions}
    chk, res3 = panel_checks(Ylog, lin, regions, years, b, 2, 1, res3, 31)
    p10 = lambda v: f"{(math.exp(v * math.log(1.1)) - 1) * 100:+.1f} %"
    t3 = {"id": "annos", "design": "annos", "result": res3, "date": str(date.today()),
          "summary": f"10 % muita suurempi tulojen nousu → syntyvyys {per10:+.1f} % kahden vuoden päästä (p = {p:.3f}, {len(regions)} maakuntaa, {years[0]}–{years[-1]})." + checks_text(chk, p10),
          "detail": {"b": round(b, 4), "per10pct": round(per10, 2), "p": round(p, 4), "n": n, "regions": len(regions), "years": [years[0], years[-1]], "checks": chk}}

    # Kuvaileva osa
    base = lambda d, y0: {y: round(v / d[y0] * 100, 1) for y, v in d.items() if y >= 2000} if y0 in d else {}
    describe = {
        "income2008": {c: sorted(base(index[c], 2008).items()) for c in cs},
        "dti": {c: sorted((y, round(v, 1)) for y, v in dti[c].items() if y >= 2000) for c in cs},
        "moneyGrowth": sorted((y, round((jst["money"][y] / jst["money"][y - 1] - 1) * 100, 1)) for y in jst.get("money", {}) if y - 1 in jst["money"] and y >= 2000),
        "creditGrowth": sorted((y, round((jst["tloans"][y] / jst["tloans"][y - 1] - 1) * 100, 1)) for y in jst.get("tloans", {}) if y - 1 in jst["tloans"] and y >= 2000),
    }
    rec = {}
    for c in cs:
        ix = dict(describe["income2008"][c])
        rec[c] = {"g2008_2015": round(ix[2015] - 100, 1), "g2015_2019": round((ix[2019] / ix[2015] - 1) * 100, 1),
                  "peak2008_2014": max((v, y) for y, v in ix.items() if 2008 <= y <= 2014)}
        pk = rec[c]["peak2008_2014"]
        later = [y for y in sorted(ix) if y > pk[1] and ix[y] < pk[0]]
        back = [y for y in sorted(ix) if later and y > later[0] and ix[y] >= pk[0]]
        rec[c]["dipFrom"] = later[0] if later else None
        rec[c]["regained"] = back[0] if back else None
    describe["recovery"] = rec
    return {"tests": [t1, t2, t3], "predictions": [], "describe": describe}


def seula_grain(design, pred):
    sd = json.load(open(os.path.join(ROOT, "src", "data", "seula.json")))["designs"][design]
    return next(r for r in sd["rows"] if r["status"] == "jyva" and pred(sd["meta"][r["x"]]["t"], sd["meta"][r["y"]]["t"], r))


def pooled_lead(pred, target, cs, lags=(1, 2)):
    best = None
    for k in lags:
        ps = [(pred[c][t - k], target[c][t]) for c in cs for t in target[c] if t - k in pred[c]]
        r, n = corr(ps)
        if r is not None and (best is None or abs(r) > abs(best[0])):
            best = (r, n, k)
    r, n, k = best
    return {"r": round(r, 3), "n": n, "lag": k, "p": round(1 - (1 - p_two_sided(r, n)) ** len(lags), 4)}


def h4():
    """H4 (docs/naytto-rekisteri.md): työttömyys → julkisten palvelujen (D63) reaalikasvu; D62 vertailuna."""
    g = seula_grain("aika", lambda x, y, r: x.startswith("Työttömyysaste") and "D63R" in y)
    t1 = {"id": "toisto-aika", "design": "toisto", "result": "tukee", "date": "2026-11-27",
          "summary": f"Seula, aikajako: löytö ≤ 2000 r = {r2(g['rD'])}, vahvistus 2001–2025 r = {r2(g['rC'])} (viive {g['lag']} v, p = {g['pC']:.3f})",
          "detail": g}
    cs = ["FI", "SE", "DK"]
    geos = "&".join(f"geo={c}" for c in cs)
    une = eurostat_annual("lfsa_urgan", f"{geos}&age=Y15-74&sex=T&citizen=TOTAL&unit=PC")
    _, tr = eurostat_multi("nasa_10_nf_tr", f"{geos}&sector=S13&direct=PAID&na_item=D63&na_item=D62&unit=CP_MNAC")
    defl = eurostat_annual("nama_10_gdp", f"{geos}&na_item=B1GQ&unit=PD15_NAC")
    item = lambda it: {k[-1]: v for k, v in tr.items() if it in k}
    real = lambda d: {c: {y: v / defl[c][y] for y, v in d[c].items() if y in defl.get(c, {})} for c in cs}
    d63, d62 = real(item("D63")), real(item("D62"))
    pu = {c: prewhiten(changes(une[c], False)) for c in cs}
    p63 = {c: prewhiten(changes({y: v for y, v in d63[c].items() if y >= 1995}, True)) for c in cs}
    p62 = {c: prewhiten(changes({y: v for y, v in d62[c].items() if y >= 1995}, True)) for c in cs}
    rep = pooled_lead(pu, p63, ["SE", "DK"])
    per = {c: lead_corr(pu[c], p63[c]) for c in cs}
    t2 = {"id": "toisto-maat", "design": "toisto", "result": "tukee" if rep["r"] < 0 and rep["p"] < 0.05 else "kumoaa" if rep["r"] >= 0 else "ei-ratkea",
          "date": str(date.today()),
          "summary": f"Ruotsi ja Tanska: työttömyys → julkisten palvelujen reaalikasvu r = {r2(rep['r'])} (viive {rep['lag']} v, p = {rep['p']:.3f}, n = {rep['n']})",
          "detail": {"predictor": rep, "countries": per}}
    a63, a62 = pooled_lead(pu, p63, cs), pooled_lead(pu, p62, cs)
    res3 = "kumoaa" if a62["r"] <= a63["r"] else "tukee" if a63["r"] < 0 else "ei-ratkea"
    t3 = {"id": "palvelut-vs-rahat", "design": "tasmallisyys", "result": res3, "date": str(date.today()),
          "summary": f"Suomi, Ruotsi ja Tanska: palvelut (D63) r = {r2(a63['r'])}, rahaetuudet (D62) r = {r2(a62['r'])}",
          "detail": {"d63": a63, "d62": a62, "d62Countries": {c: lead_corr(pu[c], p62[c]) for c in cs}}}
    return {"tests": [t1, t2, t3], "predictions": []}


def h5():
    """H5: työttömyyden pitkittyminen. Pysyvyys: ΔU(t) vs. pitkäaikaistyöttömien osuuden muutos t → t+3."""
    g = seula_grain("maa", lambda x, y, r: r["x"] == "nordics.unemployment_rate_25_34_women_1990_2024" and r["y"] == "safe_corridor.long_term_unemployment_share_30_34")
    t1 = {"id": "toisto", "design": "toisto", "result": "tukee", "date": "2026-11-27",
          "summary": f"Seula, maajako: löytö Suomessa r = {r2(g['rD'])}, vahvistus Ruotsissa, Norjassa ja Tanskassa r = {r2(g['rC'])} (viive {g['lag']} v, p = {g['pC']:.4f})",
          "detail": g}
    U = {c: {} for c in COUNTRIES}; LT = {c: {} for c in COUNTRIES}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if g_ in COUNTRIES and v is not None and kind in ("observed", "estimate"):
            if k == "nordics.unemployment_rate_25_34_women_1990_2024":
                U[g_][int(y)] = float(v)
            elif k == "safe_corridor.long_term_unemployment_share_30_34":
                LT[g_][int(y)] = float(v)
    pairs_, per = [], {}
    for c in COUNTRIES:
        cp = [(U[c][t] - U[c][t - 1], LT[c][t + 3] - LT[c][t]) for t in U[c] if t - 1 in U[c] and t in LT[c] and t + 3 in LT[c]]
        pairs_ += cp
        r_, n_ = corr(cp)
        per[c] = {"r": round(r_, 3), "n": n_} if r_ is not None else None
    r, n = corr(pairs_)
    neff = max(4, n // 3)
    p = float(p_two_sided(r, neff + 3 - 3)) if r is not None else 1.0
    # yksisuuntainen (ennustettu suunta r > 0)
    p1s = p / 2 if r > 0 else 1 - p / 2
    res = "tukee" if r > 0 and p1s < 0.05 else "kumoaa" if r <= 0 else "ei-ratkea"
    t2 = {"id": "pysyvyys", "design": "tasmallisyys", "result": res, "date": str(date.today()),
          "summary": f"Työttömyyden nousu vuonna t → pitkäaikaistyöttömien osuus 30–34 kolmen vuoden päästä: r = {r2(r)} (n = {n}, efektiivinen {neff}, p = {p1s:.3f}); neljä maata",
          "detail": {"r": round(r, 3), "n": n, "neff": neff, "p": round(p1s, 4), "countries": per}}
    return {"tests": [t1, t2, h5_cohorts()], "predictions": []}


def h5_cohorts():
    """H5 / T3 (docs/naytto-rekisteri.md): ikäluokan työmarkkinoille tulon aikainen työttömyys → työllisyys 33–37-v."""
    ages = [f"{a:03d}" for a in range(21, 55)]
    ids, d = px("tyokay/115c.px", [("paaasial_toimin_3_20180101", ["SSS", "11", "12"]), ("sukupuoli_9_20180101", ["SSS", "1", "2"]),
                                  ("ikaryhma_10_20180101", ages), ("timeperiod_y", "*")])
    ia, isx, iy, it = (ids.index(x) for x in ("ikaryhma_10_20180101", "sukupuoli_9_20180101", "timeperiod_y", "paaasial_toimin_3_20180101"))
    tab = {}
    for k, v in d.items():
        tab[(k[isx], int(k[ia]), int(k[iy]), k[it])] = v
    years = sorted({k[2] for k in tab})

    def rate(sex, a0, a1, y, num, den):
        n = sum(tab.get((sex, a, y, c), 0) for a in range(a0, a1 + 1) for c in num)
        m = sum(tab.get((sex, a, y, c), 0) for a in range(a0, a1 + 1) for c in den)
        return n / m if m else None

    def run(sex):
        # altistus vuosittain: 25–54-vuotiaiden työttömyysaste
        un = {y: rate(sex, 25, 54, y, ["12"], ["11", "12"]) for y in years}
        rows = []
        for b in range(1900, 2010):
            ex_y = [b + a for a in range(21, 25)]
            out_y = [b + a for a in range(33, 38)]
            if not all(y in un for y in ex_y) or not all(y in years for y in out_y):
                continue
            ex = sum(un[y] for y in ex_y) / len(ex_y)
            emp = sum(rate(sex, y - b, y - b, y, ["11"], ["SSS"]) for y in out_y) / len(out_y)
            ref = sum(rate(sex, 30, 44, y, ["11"], ["SSS"]) for y in out_y) / len(out_y)
            rows.append((b, ex * 100, (emp - ref) * 100))
        bs = np.array([r[0] for r in rows], float)
        X = np.array([r[1] for r in rows]); Y = np.array([r[2] for r in rows])
        detr = lambda v: v - np.polyval(np.polyfit(bs, v, 1), bs)
        x, y = detr(X), detr(Y)
        r = float(np.corrcoef(x, y)[0, 1])
        m = len(x)
        null = [float(np.corrcoef(np.roll(x, s_), y)[0, 1]) for s_ in range(1, m)]
        p = (1 + sum(1 for v in null if v <= r)) / m
        slope = float(np.polyfit(x, y, 1)[0])
        return {"r": round(r, 3), "p": round(p, 4), "n": m, "cohorts": [int(bs[0]), int(bs[-1])], "slope": round(slope, 3),
                "per5": round(slope * 5, 2),
                "rows": [{"born": int(b_), "exposure": round(e, 2), "outcome": round(o, 2)} for b_, e, o in rows]}

    tot = run("SSS")
    res = "tukee" if tot["r"] < 0 and tot["p"] < 0.05 else "kumoaa" if tot["r"] >= 0 else "ei-ratkea"
    women, men = run("2"), run("1")
    return {"id": "ikaluokat", "design": "annos", "result": res, "date": str(date.today()),
            "summary": (f"Syntyneet {tot['cohorts'][0]}–{tot['cohorts'][1]}: työmarkkinoille tulon aikainen työttömyys → työllisyys 33–37-vuotiaana "
                        f"r = {r2(tot['r'])} (p = {tot['p']:.3f}, {tot['n']} ikäluokkaa); 5 %-yks. huonompi tulovaihe → {tot['per5']:+.1f} %-yks. työllisyyttä"),
            "detail": {**tot, "women": {k: women[k] for k in ("r", "p", "per5")}, "men": {k: men[k] for k in ("r", "p", "per5")}}}


def cohort_test(rows):
    """Ikäluokkatesti: lineaarinen trendi pois, Pearson r, kehämäinen permutaatio (yksisuuntainen, r < 0)."""
    bs = np.array([r[0] for r in rows], float)
    X = np.array([r[1] for r in rows]); Y = np.array([r[2] for r in rows])
    detr = lambda v: v - np.polyval(np.polyfit(bs, v, 1), bs)
    x, y = detr(X), detr(Y)
    r = float(np.corrcoef(x, y)[0, 1]); m = len(x)
    null = [float(np.corrcoef(np.roll(x, s_), y)[0, 1]) for s_ in range(1, m)]
    p = (1 + sum(1 for v in null if v <= r)) / m
    slope = float(np.polyfit(x, y, 1)[0])
    return {"r": round(r, 3), "p": round(p, 4), "n": m, "cohorts": [int(bs[0]), int(bs[-1])], "slope": round(slope, 4),
            "per5": round(slope * 5, 3), "rows": [{"born": int(b), "exposure": round(e, 2), "outcome": round(o, 4)} for b, e, o in rows]}


def h1d_cohorts():
    """H1d / T7 (docs/naytto-rekisteri.md): tulovaiheen työttömyys → esikoiset 30 ikävuoteen mennessä."""
    ages = [f"{a:03d}" for a in range(15, 55)]
    ids, d = px("tyokay/115c.px", [("paaasial_toimin_3_20180101", ["SSS", "11", "12"]), ("sukupuoli_9_20180101", ["SSS", "2"]),
                                  ("ikaryhma_10_20180101", ages), ("timeperiod_y", "*")])
    ia, isx, iy, it = (ids.index(x) for x in ("ikaryhma_10_20180101", "sukupuoli_9_20180101", "timeperiod_y", "paaasial_toimin_3_20180101"))
    tab = {(k[isx], int(k[ia]), int(k[iy]), k[it]): v for k, v in d.items()}
    years = sorted({k[2] for k in tab})
    un = {}
    for y in years:
        n = sum(tab.get(("SSS", a, y, "12"), 0) for a in range(25, 55))
        m = sum(tab.get(("SSS", a, y, c), 0) for a in range(25, 55) for c in ("11", "12"))
        un[y] = 100 * n / m
    women = lambda a, y: tab.get(("2", a, y, "SSS"))
    idb, b = px("synt/12dm.px", [("Vuosi", "*"), ("Äidin ikä", [f"{a:03d}" for a in range(20, 40)]), ("Sukupuoli", ["SSS"]), ("Lapsen järjestysluku", ["1"])])
    iv, iag = idb.index("Vuosi"), idb.index("Äidin ikä")
    first = {(int(k[iv]), int(k[iag])): v for k, v in b.items()}

    def rate(a, y):
        w0, w1 = women(a, y - 1), women(a, y)
        w = (w0 + w1) / 2 if w0 and w1 else (w0 if y == 2025 and w0 else None)
        if y == 2025 and w is None:
            w = women(a, 2024)
        return first.get((y, a), 0) / w if w else None

    def cumulative(born, a0, a1):
        vals = [rate(a, born + a) for a in range(a0, a1 + 1)]
        return sum(vals) if all(v is not None for v in vals) and all((born + a, a) in first for a in range(a0, a1 + 1)) else None

    def rows_for(a1, lo, hi):
        out = []
        for born in range(lo, hi + 1):
            ex_y = [born + a for a in range(21, 25)]
            if not all(y in un for y in ex_y):
                continue
            c = cumulative(born, 20, a1)
            if c is not None:
                out.append((born, sum(un[y] for y in ex_y) / 4, c))
        return out

    main = cohort_test(rows_for(29, 1970, 1996))
    by40 = cohort_test(rows_for(39, 1970, 1986))
    res = "tukee" if main["r"] < 0 and main["p"] < 0.05 else "kumoaa" if main["r"] >= 0 else "ei-ratkea"
    return {"id": "esikoisika", "design": "annos", "result": res, "date": str(date.today()),
            "summary": (f"Syntyneet {main['cohorts'][0]}–{main['cohorts'][1]}: tulovaiheen työttömyys → esikoiset 30 ikävuoteen mennessä "
                        f"r = {r2(main['r'])} (p = {main['p']:.3f}, {main['n']} ikäluokkaa); 5 %-yks. huonompi tulovaihe → "
                        f"{main['per5'] * 100:+.1f} esikoista 100 naista kohden"),
            "detail": {**main, "by40": by40}}


def h6():
    """H6 (docs/naytto-rekisteri.md): alkoholiveron alennus 2004. Katkos trendistä vs. lumejaksot, kontrolli, ajoitus."""
    ids, d = px("ksyyt/11ay.px", [("sukupuoli_9_20180101", ["SSS", "1", "2"]), ("kuolinsyyt_1_20210101", ["00-41", "41", "51"]),
                                 ("contentscode", ["ksyyikav"]), ("timeperiod_y", "*")])
    isx, ic, iy = ids.index("sukupuoli_9_20180101"), ids.index("kuolinsyyt_1_20210101"), ids.index("timeperiod_y")
    ser = {}
    for k, v in d.items():
        if v:
            ser.setdefault((k[isx], k[ic]), {})[int(k[iy])] = v
    for sx in ("SSS", "1", "2"):
        a, t = ser[(sx, "41")], ser[(sx, "00-41")]
        ser[(sx, "other")] = {y: t[y] - a[y] for y in t if y in a}

    def dev(series, start):
        pre = [(y, math.log(series[y])) for y in range(start - 12, start) if y in series]
        if len(pre) < 10 or not all(y in series for y in range(start, start + 4)):
            return None
        b = np.polyfit([p_[0] for p_ in pre], [p_[1] for p_ in pre], 1)
        return float(np.mean([math.log(series[y]) - np.polyval(b, y) for y in range(start, start + 4)]))

    starts = [s_ for s_ in range(1983, 2023) if s_ + 3 <= 2025 and (s_ + 3 < 2004 or s_ - 12 > 2007)]

    def katkos(series):
        obs = dev(series, 2004)
        plac = [v for v in (dev(series, s_) for s_ in starts) if v is not None]
        pct = sum(1 for v in plac if v < obs) / len(plac)
        return {"dev": round(obs, 4), "pct": round((math.exp(obs) - 1) * 100, 1), "percentile": round(pct, 3), "placebo": len(plac),
                "above": sum(1 for v in plac if v < obs),
                "placeboMax": round(max(plac), 4), "series": sorted((y, round(v, 1)) for y, v in series.items())}

    alc, oth = katkos(ser[("SSS", "41")]), katkos(ser[("SSS", "other")])
    r1 = "tukee" if alc["dev"] > 0 and alc["percentile"] >= 0.95 else "kumoaa" if alc["dev"] <= 0 else "ei-ratkea"
    t1 = {"id": "katkos", "design": "luonnollinen", "result": r1, "date": str(date.today()),
          "summary": f"Alkoholikuolleisuus 2004–2007 {alc['pct']:+.0f} % vuosien 1992–2003 trendistä; suurempi kuin {alc['above']}:ssä {alc['placebo']} lumejaksosta",
          "detail": alc}
    if oth["dev"] >= alc["dev"]:
        r2_ = "kumoaa"
    elif alc["percentile"] >= 0.95 and oth["percentile"] < 0.95:
        r2_ = "tukee"
    else:
        r2_ = "ei-ratkea"
    t2 = {"id": "kontrolli", "design": "tasmallisyys", "result": r2_, "date": str(date.today()),
          "summary": f"Muut taudit 2004–2007 {oth['pct']:+.1f} % trendistä (persentiili {oth['percentile'] * 100:.0f}); alkoholi {alc['pct']:+.0f} %",
          "detail": oth}
    sales = {}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if k == "nordics2.alcohol_sales_1960_2024" and g_ == "FI" and v is not None and kind in ("observed", "estimate"):
            sales[int(y)] = float(v)
    ps = prewhiten(changes(sales, True))
    pm = prewhiten(changes({y: v for y, v in ser[("SSS", "41")].items() if y <= 2024}, True))
    lc = lead_corr(ps, pm, lags=(0, 1))
    r3 = "tukee" if lc["r"] > 0 and lc["p"] < 0.05 else "kumoaa" if lc["r"] <= 0 else "ei-ratkea"
    t3 = {"id": "myynti", "design": "ajoitus", "result": r3, "date": str(date.today()),
          "summary": f"Alkoholin myynnin muutos → alkoholikuolleisuuden muutos r = {r2(lc['r'])} (viive {lc['lag']} v, p = {lc['p']:.3f}, n = {lc['n']})",
          "detail": {**lc, "sales": sorted(sales.items())}}
    # T4–T5: alkoholijuomien reaalihinta (StatFin 15b5)
    idk, kd = px("khi/15b5.px", [("timeperiod_m", "*"), ("coicop_46_20231201", ["SSS", "021"]), ("contentscode", ["ip_khi"])])
    im, ico = idk.index("timeperiod_m"), idk.index("coicop_46_20231201")
    months = {}
    for k, v in kd.items():
        if v is not None:
            months.setdefault((k[ico], int(k[im][:4])), []).append(v)
    full = {key: sum(v) / len(v) for key, v in months.items() if len(v) == 12}
    real = {y: full[("021", y)] / full[("SSS", y)] for (c, y) in full if c == "021" and ("SSS", y) in full}
    pr = prewhiten(changes(real, True))
    mort = {y: v for y, v in ser[("SSS", "41")].items() if y >= 1995}
    pmo = prewhiten(changes(mort, True))
    lc4 = lead_corr(pr, pmo, lags=(0, 1))
    r4 = "tukee" if lc4["r"] < 0 and lc4["p"] < 0.05 else "kumoaa" if lc4["r"] >= 0 else "ei-ratkea"
    pr_no04 = {y: v for y, v in pr.items() if y != 2004}
    lc4b = lead_corr(pr_no04, pmo, lags=(0, 1))
    psales = prewhiten(changes({y: v for y, v in sales.items() if y >= 1995}, True))
    lc4s = lead_corr(pr, psales, lags=(0, 1))
    t4 = {"id": "hinta", "design": "ajoitus", "result": r4, "date": str(date.today()),
          "summary": f"Alkoholin reaalihinnan muutos → alkoholikuolleisuuden muutos r = {r2(lc4['r'])} (viive {lc4['lag']} v, p = {lc4['p']:.3f}, n = {lc4['n']}); ilman vuotta 2004 r = {r2(lc4b['r'])}",
          "detail": {**lc4, "without2004": lc4b, "sales": lc4s,
                     "realPrice": sorted((y, round(v * 100, 1)) for y, v in real.items())}}
    dprice = changes(real, True); dmort = changes(mort, True)
    cand = [y for y in range(2005, 2025) if y in dprice and y + 1 in dmort]
    events = [y for y in cand if dprice[y] >= math.log(1.03)]
    nxt = {y: dmort[y + 1] for y in cand}
    diff = lambda ev: float(np.mean([nxt[y] for y in ev]) - np.mean([nxt[y] for y in cand if y not in ev]))
    obs5 = diff(events)
    rng = random.Random(4); R = 5000
    le = sum(1 for _ in range(R) if diff(rng.sample(cand, len(events))) <= obs5)
    p5 = (le + 1) / (R + 1)
    r5 = "tukee" if obs5 < 0 and p5 < 0.05 else "kumoaa" if obs5 >= 0 else "ei-ratkea"
    t5 = {"id": "korotukset", "design": "ajoitus", "result": r5, "date": str(date.today()),
          "summary": (f"Korotusvuodet (reaalihinta +3 % tai enemmän): {', '.join(map(str, events))}. Kuolleisuus muuttui seuraavana vuonna "
                      f"{(math.exp(np.mean([nxt[y] for y in events])) - 1) * 100:+.1f} %, muina vuosina {(math.exp(np.mean([nxt[y] for y in cand if y not in events])) - 1) * 100:+.1f} % (p = {p5:.3f})"),
          "detail": {"events": events, "diff": round(obs5, 4), "p": round(p5, 4), "years": cand,
                     "priceChange": {y: round((math.exp(dprice[y]) - 1) * 100, 1) for y in cand},
                     "nextMortChange": {y: round((math.exp(nxt[y]) - 1) * 100, 1) for y in cand}}}
    extra = {"homicide": {k: v for k, v in katkos(ser[("SSS", "51")]).items() if k != "series"},
             "men": {k: v for k, v in katkos(ser[("1", "41")]).items() if k != "series"},
             "women": {k: v for k, v in katkos(ser[("2", "41")]).items() if k != "series"}}
    return {"tests": [t1, t2, t3, t4, t5], "predictions": [], "extra": extra}


HVA_TO_MK = {"HVA01": "MK01", "HVA02": "MK01", "HVA03": "MK01", "HVA04": "MK01", "HVA90": "MK01", "HVA05": "MK02",
             "HVA06": "MK04", "HVA07": "MK05", "HVA08": "MK06", "HVA09": "MK07", "HVA10": "MK08", "HVA11": "MK09",
             "HVA12": "MK10", "HVA13": "MK11", "HVA14": "MK12", "HVA15": "MK13", "HVA16": "MK14", "HVA17": "MK15",
             "HVA18": "MK16", "HVA19": "MK17", "HVA20": "MK18", "HVA21": "MK19"}


def h7():
    """H7 (docs/naytto-rekisteri.md): työttömyys → itsemurhat. Annos–vaste maakunnittain ja koko maan ajoitus."""
    ids, d = px("ksyyt/13u5.px", [("alue_23_20260101", list(HVA_TO_MK)), ("kuolinsyyt_1_20210101", ["50"]), ("contentscode", ["ksyylkm"]), ("timeperiod_y", "*")])
    ia, iy = ids.index("alue_23_20260101"), ids.index("timeperiod_y")
    deaths = {}
    for k, v in d.items():
        mk = HVA_TO_MK[k[ia]]
        deaths.setdefault(mk, {}).setdefault(int(k[iy]), 0)
        deaths[mk][int(k[iy])] += v or 0
    ids_w, pop = px("tyokay/115w.px", [("alue_28_20250101", sorted(set(HVA_TO_MK.values()))), ("timeperiod_y", "*"),
                                      ("paaasial_toimin_3_20180101", ["SSS", "11+12", "12"]), ("ikaryhma_10_20180101", ["SSS"]), ("sukupuoli_9_20180101", ["SSS"])])
    ra, ry, rt = ids_w.index("alue_28_20250101"), ids_w.index("timeperiod_y"), ids_w.index("paaasial_toimin_3_20180101")
    P = {}
    for k, v in pop.items():
        P.setdefault(k[ra], {}).setdefault(int(k[ry]), {})[k[rt]] = v
    regions = sorted(r for r in P if r in deaths)
    une = {r: {y: 100 * x["12"] / x["11+12"] for y, x in P[r].items()} for r in regions}
    rate = {r: {y: math.log(deaths[r][y] / P[r][y]["SSS"] * 1e5) for y in P[r] if deaths[r].get(y)} for r in regions}
    years = [t for t in range(1988, 2025) if all(t in rate[r] and t - 1 in une[r] for r in regions)]

    def fe(U):
        rows = [(r, t, rate[r][t], U[r][t - 1]) for r in regions for t in years]
        a = np.array([[x[2], x[3]] for x in rows])
        ri = [regions.index(x[0]) for x in rows]; ti = [years.index(x[1]) for x in rows]
        for col in (0, 1):
            v = a[:, col].copy()
            for _ in range(20):
                for idx, n in ((ri, len(regions)), (ti, len(years))):
                    s_ = np.bincount(idx, v, n) / np.maximum(np.bincount(idx, None, n), 1)
                    v = v - s_[idx]
            a[:, col] = v
        return float((a[:, 0] @ a[:, 1]) / (a[:, 1] @ a[:, 1])), len(rows)

    b, n = fe(une)
    rng = random.Random(5); R = 2000; ge = 0
    for _ in range(R):
        perm = regions[:]; rng.shuffle(perm)
        if fe({r: une[p_] for r, p_ in zip(regions, perm)})[0] >= b:
            ge += 1
    p = (ge + 1) / (R + 1)
    pct = (math.exp(b) - 1) * 100
    r1 = "tukee" if b > 0 and p < 0.05 else "kumoaa" if b <= 0 else "ei-ratkea"
    chk, r1 = panel_checks(rate, une, regions, years, b, 1, 1, r1, 71)
    pctf = lambda v: f"{(math.exp(v) - 1) * 100:+.1f} %"
    t1 = {"id": "annos", "design": "annos", "result": r1, "date": str(date.today()),
          "summary": f"1 %-yks. suurempi työttömyys kuin muualla → itsemurhat {pct:+.1f} % seuraavana vuonna (p = {p:.3f}, {len(regions)} maakuntaa, {years[0]}–{years[-1]})." + checks_text(chk, pctf),
          "detail": {"b": round(b, 5), "pctPerPoint": round(pct, 2), "p": round(p, 4), "n": n, "regions": len(regions), "years": [years[0], years[-1]], "checks": chk}}

    # T2 koko maa
    ids2, s2 = px("ksyyt/11by.px", [("ikaryhma_10_20180101", ["25-44", "45-64"]), ("timeperiod_y", "*"), ("sukupuoli_9_20180101", ["SSS", "1", "2"])])
    a2, y2, sx2 = ids2.index("ikaryhma_10_20180101"), ids2.index("timeperiod_y"), ids2.index("sukupuoli_9_20180101")
    sui = {}
    for k, v in s2.items():
        sui.setdefault(k[sx2], {}).setdefault(int(k[y2]), 0)
        sui[k[sx2]][int(k[y2])] += v or 0
    U = {}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if k == "fi.histlabour.lfs2019.unemployment_rate" and v is not None and kind in ("observed", "estimate"):
            U[int(y)] = float(v)
    pu = prewhiten(changes({y: v for y, v in U.items() if 1959 <= y <= 2018}, False))
    out = {}
    for sx in ("SSS", "1", "2"):
        ps_ = prewhiten(changes({y: v for y, v in sui[sx].items() if 1959 <= y <= 2018}, True))
        out[sx] = lead_corr(pu, ps_, lags=(0, 1))
    lc = out["SSS"]
    r2_ = "tukee" if lc["r"] > 0 and lc["p"] < 0.05 else "kumoaa" if lc["r"] <= 0 else "ei-ratkea"
    t2 = {"id": "ajoitus", "design": "ajoitus", "result": r2_, "date": str(date.today()),
          "summary": f"Koko maa 1960–2018: työttömyyden muutos → itsemurhien (25–64 v) muutos r = {r2(lc['r'])} (viive {lc['lag']} v, p = {lc['p']:.3f}, n = {lc['n']})",
          "detail": {**lc, "men": out["1"], "women": out["2"],
                     "series": sorted((y, v) for y, v in sui["SSS"].items() if 1975 <= y <= 2025),
                     "unemployment": sorted((y, v) for y, v in U.items() if 1975 <= y <= 2018)}}
    return {"tests": [t1, t2], "predictions": []}


def break_2004(series):
    """Sama katkostesti kuin H6:n T1: trendi 1992–2003, poikkeama 2004–2007, lumejaksot."""
    def dev(start):
        pre = [(y, math.log(series[y])) for y in range(start - 12, start) if y in series]
        if len(pre) < 10 or not all(y in series for y in range(start, start + 4)):
            return None
        b = np.polyfit([p_[0] for p_ in pre], [p_[1] for p_ in pre], 1)
        return float(np.mean([math.log(series[y]) - np.polyval(b, y) for y in range(start, start + 4)]))
    starts = [s_ for s_ in range(1983, 2023) if s_ + 3 <= 2025 and (s_ + 3 < 2004 or s_ - 12 > 2007)]
    obs = dev(2004)
    plac = [v for v in (dev(s_) for s_ in starts) if v is not None]
    return {"dev": round(obs, 4), "pct": round((math.exp(obs) - 1) * 100, 1), "above": sum(1 for v in plac if v < obs),
            "placebo": len(plac), "percentile": round(sum(1 for v in plac if v < obs) / len(plac), 3),
            "series": sorted((y, round(v, 1)) for y, v in series.items())}


def nordic_suicides(cs):
    """Eurostat: ikävakioitu itsemurhakuolleisuus 1994–2010 ja 2011–2023. Palauttaa log-muutokset ilman saumaa."""
    geos = "&".join(f"geo={c}" for c in cs)
    old = eurostat_annual("hlth_cd_asdr", f"{geos}&icd10=X60-X84_Y870&sex=T&age=TOTAL&unit=RT")
    new = eurostat_annual("hlth_cd_asdr2", f"{geos}&icd10=X60-X84_Y870&sex=T&age=TOTAL&unit=RT")
    out, levels = {}, {}
    for c in cs:
        ch = {}
        for part in (old.get(c, {}), new.get(c, {})):
            ch.update({y: math.log(part[y]) - math.log(part[y - 1]) for y in part if y - 1 in part and part[y] > 0 and part[y - 1] > 0})
        out[c] = ch
        levels[c] = sorted({**old.get(c, {}), **new.get(c, {})}.items())
    return out, levels


def h8_h9():
    """H8 alkoholi → itsemurhat; H9 masennuslääkkeet → itsemurhat (docs/naytto-rekisteri.md)."""
    sales = {c: {} for c in COUNTRIES}; ad = {c: {} for c in COUNTRIES}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if g_ in COUNTRIES and v is not None and kind in ("observed", "estimate"):
            if k == "nordics2.alcohol_sales_1960_2024":
                sales[g_][int(y)] = float(v)
            elif k == "nordics.antidepressants_2000_2023":
                ad[g_][int(y)] = float(v)
    ids2, s2 = px("ksyyt/11by.px", [("ikaryhma_10_20180101", ["25-44", "45-64"]), ("timeperiod_y", "*"), ("sukupuoli_9_20180101", ["SSS"])])
    y2 = ids2.index("timeperiod_y")
    sui = {}
    for k, v in s2.items():
        sui[int(k[y2])] = sui.get(int(k[y2]), 0) + (v or 0)
    t1lc = lead_corr(prewhiten(changes({y: v for y, v in sales["FI"].items()}, True)),
                     prewhiten(changes({y: v for y, v in sui.items() if 1960 <= y <= 2024}, True)), lags=(0, 1))
    res = lambda lc, sign: ("tukee" if (lc["r"] > 0 if sign > 0 else lc["r"] < 0) and lc["p"] < 0.05
                            else "kumoaa" if (lc["r"] <= 0 if sign > 0 else lc["r"] >= 0) else "ei-ratkea")
    t1 = {"id": "ajoitus", "design": "ajoitus", "result": res(t1lc, 1), "date": str(date.today()),
          "summary": f"Suomi 1961–2024: alkoholin myynnin muutos → itsemurhien (25–64 v) muutos r = {r2(t1lc['r'])} (viive {t1lc['lag']} v, p = {t1lc['p']:.3f}, n = {t1lc['n']})",
          "detail": t1lc}
    sch, slev = nordic_suicides(COUNTRIES)
    ps = {c: prewhiten(sch[c]) for c in COUNTRIES}
    pa = {c: prewhiten(changes(sales[c], True)) for c in COUNTRIES}
    rep = pooled_lead(pa, ps, ["SE", "NO", "DK"], lags=(0, 1))
    t2 = {"id": "toisto", "design": "toisto", "result": res(rep, 1), "date": str(date.today()),
          "summary": f"Ruotsi, Norja ja Tanska 1995–2023: alkoholin myynnin muutos → itsemurhakuolleisuuden muutos r = {r2(rep['r'])} (viive {rep['lag']} v, p = {rep['p']:.3f}, n = {rep['n']})",
          "detail": {**rep, "countries": {c: lead_corr(pa[c], ps[c], lags=(0, 1)) for c in COUNTRIES}}}
    ids3, d3 = px("ksyyt/11ay.px", [("sukupuoli_9_20180101", ["SSS"]), ("kuolinsyyt_1_20210101", ["50"]), ("contentscode", ["ksyyikav"]), ("timeperiod_y", "*")])
    y3 = ids3.index("timeperiod_y")
    br = break_2004({int(k[y3]): v for k, v in d3.items() if v})
    t3 = {"id": "katkos", "design": "luonnollinen", "result": "tukee" if br["dev"] > 0 and br["percentile"] >= 0.95 else "kumoaa" if br["dev"] <= 0 else "ei-ratkea",
          "date": str(date.today()),
          "summary": f"Itsemurhat 2004–2007 {br['pct']:+.0f} % vuosien 1992–2003 trendistä; suurempi kuin {br['above']}:ssä {br['placebo']} lumejaksosta",
          "detail": br}
    pd_ = {c: prewhiten(changes(ad[c], True)) for c in COUNTRIES}
    rep9 = pooled_lead(pd_, ps, COUNTRIES, lags=(0, 1))
    t9 = {"id": "toisto", "design": "toisto", "result": res(rep9, -1), "date": str(date.today()),
          "summary": f"Neljä Pohjoismaata 2001–2023: masennuslääkkeiden käytön muutos → itsemurhakuolleisuuden muutos r = {r2(rep9['r'])} (viive {rep9['lag']} v, p = {rep9['p']:.3f}, n = {rep9['n']})",
          "detail": {**rep9, "countries": {c: lead_corr(pd_[c], ps[c], lags=(0, 1)) for c in COUNTRIES},
                     "levels": {"antidepressants": {c: sorted(ad[c].items()) for c in COUNTRIES}, "suicides": slev}}}
    return {"tests": [t1, t2, t3], "predictions": []}, {"tests": [t9], "predictions": []}


def h10():
    """H10 (docs/naytto-rekisteri.md): oppivelvollisuuden laajennus → NEET-osuus 18-vuotiailla."""
    ids, d = px("tyokay/115c.px", [("paaasial_toimin_3_20180101", ["SSS", "12", "99", "22"]), ("sukupuoli_9_20180101", ["SSS", "1", "2"]),
                                  ("ikaryhma_10_20180101", ["018", "019", "021"]), ("timeperiod_y", "*")])
    ia, isx, iy, it = (ids.index(x) for x in ("ikaryhma_10_20180101", "sukupuoli_9_20180101", "timeperiod_y", "paaasial_toimin_3_20180101"))
    tab = {(k[isx], int(k[ia]), int(k[iy]), k[it]): v for k, v in d.items()}
    years = sorted({k[2] for k in tab})
    neet = lambda sx, a: {y: 100 * (tab[(sx, a, y, "12")] + tab[(sx, a, y, "99")]) / tab[(sx, a, y, "SSS")] for y in years}
    stud = lambda sx, a: {y: 100 * tab[(sx, a, y, "22")] / tab[(sx, a, y, "SSS")] for y in years}

    def dev(series, start):
        pre = [(y, series[y]) for y in range(start - 12, start) if y in series]
        if len(pre) < 12 or not all(y in series for y in (start, start + 1)):
            return None
        b = np.polyfit([p_[0] for p_ in pre], [p_[1] for p_ in pre], 1)
        return float(np.mean([series[y] - np.polyval(b, y) for y in (start, start + 1)]))

    def test(series):
        obs = dev(series, 2023)
        plac = [v for v in (dev(series, s_) for s_ in range(1999, 2022)) if v is not None]
        below = sum(1 for v in plac if v > obs)  # kuinka monessa lumejaksossa poikkeama oli suurempi (vähemmän lasku)
        return {"dev": round(obs, 3), "below": below, "placebo": len(plac), "share": round(below / len(plac), 3),
                "series": sorted((y, round(v, 2)) for y, v in series.items())}

    a18, a21 = test(neet("SSS", 18)), test(neet("SSS", 21))
    r1 = "tukee" if a18["dev"] < 0 and a18["share"] >= 0.95 else "kumoaa" if a18["dev"] >= 0 else "ei-ratkea"
    t1 = {"id": "katkos", "design": "luonnollinen", "result": r1, "date": str(date.today()),
          "summary": f"18-vuotiaat, jotka eivät opiskele eivätkä ole töissä: 2023–2024 {a18['dev']:+.1f} %-yks. vuosien 2011–2022 trendistä; {a18['below']}/{a18['placebo']} lumejaksossa poikkeama oli suurempi (tukeminen vaatisi laskun, joka on suurempi kuin 95 %:ssa)",
          "detail": a18}
    if a21["dev"] <= a18["dev"]:
        r2_ = "kumoaa"
    elif r1 == "tukee" and a21["share"] < 0.95:
        r2_ = "tukee"
    else:
        r2_ = "ei-ratkea"
    t2 = {"id": "vertailu", "design": "tasmallisyys", "result": r2_, "date": str(date.today()),
          "summary": f"21-vuotiaat (eivät uudistuksen piirissä): {a21['dev']:+.1f} %-yks. trendistä; {a21['below']}/{a21['placebo']} lumejaksossa poikkeama oli suurempi",
          "detail": a21}
    extra = {"students18": test(stud("SSS", 18)), "boys18": {k: v for k, v in test(neet("1", 18)).items() if k != "series"},
             "girls18": {k: v for k, v in test(neet("2", 18)).items() if k != "series"},
             "age19_2024": {"value": round(neet("SSS", 19)[2024], 2), "prev": round(neet("SSS", 19)[2023], 2)}}
    return {"tests": [t1, t2], "predictions": [], "extra": extra}


def fe_panel(Y, X, regions, years, lag=1, trends=False):
    """Kaksisuuntainen kiinteä vaikutus: Y[r][t] ~ X[r][t − lag]. trends=True lisää alueiden omat lineaariset trendit."""
    rows = [(r, t, Y[r][t], X[r][t - lag]) for r in regions for t in years]
    a = np.array([[x[2], x[3]] for x in rows], float)
    ri = np.array([regions.index(x[0]) for x in rows]); ti = np.array([years.index(x[1]) for x in rows])
    tt = np.array([x[1] for x in rows], float)
    for col in (0, 1):
        v = a[:, col].copy()
        for _ in range(60 if trends else 20):
            for idx, n in ((ri, len(regions)), (ti, len(years))):
                s_ = np.bincount(idx, v, n) / np.maximum(np.bincount(idx, None, n), 1)
                v = v - s_[idx]
            if trends:
                for r in range(len(regions)):
                    m = ri == r
                    tc = tt[m] - tt[m].mean()
                    v[m] = v[m] - tc * (tc @ v[m]) / (tc @ tc)
        a[:, col] = v
    return float((a[:, 0] @ a[:, 1]) / (a[:, 1] @ a[:, 1])), len(rows)


def perm_p(Y, X, regions, years, b, side, seed, R=2000, lag=1, trends=False):
    rng = random.Random(seed); hits = 0
    for _ in range(R):
        perm = regions[:]; rng.shuffle(perm)
        bb, _ = fe_panel(Y, {r: X[p_] for r, p_ in zip(regions, perm)}, regions, years, lag=lag, trends=trends)
        if (bb <= b) if side < 0 else (bb >= b):
            hits += 1
    return (hits + 1) / (R + 1)


def panel_checks(Y, X, regions, years, b, lag, side, result, seed):
    """Vakiotarkistukset (docs/naytto-rekisteri.md, sääntölisäys): ennakkotesti ja aluekohtaiset trendit.
    side = ennustettu etumerkki (+1 / −1). Palauttaa tarkistukset ja mahdollisesti muutetun tuloksen."""
    lead_years = [t for t in years if all(t + 2 in X[r] for r in regions)]
    bl, _ = fe_panel(Y, X, regions, lead_years, lag=-2)
    pl = perm_p(Y, X, regions, lead_years, bl, -1 if bl < 0 else 1, seed, R=1000, lag=-2)
    bt, _ = fe_panel(Y, X, regions, years, lag=lag, trends=True)
    pt = perm_p(Y, X, regions, years, bt, side, seed + 1, R=1000, lag=lag, trends=True)
    lead_fail = bl * b > 0 and pl < 0.05 and abs(bl) >= 0.5 * abs(b)
    trend_support = bt * side > 0 and pt < 0.05
    new = result
    if result == "tukee" and (lead_fail or not trend_support):
        new = "ei-ratkea"
    elif result == "kumoaa" and trend_support:
        new = "ei-ratkea"
    checks = {"lead": {"b": round(bl, 5), "p": round(pl, 6), "fails": bool(lead_fail)},
              "trends": {"b": round(bt, 5), "p": round(pt, 6), "supports": bool(trend_support)},
              "original": result, "changed": new != result}
    return checks, new


def checks_text(c, scale=lambda v: f"{v:+.4f}"):
    return (f" Vakiotarkistukset: ennakkotesti {scale(c['lead']['b'])} (p = {c['lead']['p']:.3f}), aluekohtaiset trendit {scale(c['trends']['b'])} "
            f"(p = {c['trends']['p']:.3f})" + (f"; tulos muuttui ({c['original']} → ei ratkea)." if c["changed"] else "; tulos ei muuttunut."))


def h12():
    """H12 (docs/naytto-rekisteri.md): työttömyys → liikennekuolemat."""
    res = lambda lc: "tukee" if lc["r"] < 0 and lc["p"] < 0.05 else "kumoaa" if lc["r"] >= 0 else "ei-ratkea"
    # T1 Suomi
    ids, d = px("ksyyt/11ay.px", [("sukupuoli_9_20180101", ["SSS"]), ("kuolinsyyt_1_20210101", ["42"]), ("contentscode", ["ksyyikav"]), ("timeperiod_y", "*")])
    iy = ids.index("timeperiod_y")
    road = {int(k[iy]): v for k, v in d.items() if v}
    U = {}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if k == "fi.histlabour.lfs2019.unemployment_rate" and v is not None and kind in ("observed", "estimate"):
            U[int(y)] = float(v)
    lc1 = lead_corr(prewhiten(changes({y: v for y, v in U.items() if 1970 <= y <= 2018}, False)),
                    prewhiten(changes({y: v for y, v in road.items() if y <= 2018}, True)), lags=(0, 1))
    t1 = {"id": "ajoitus", "design": "ajoitus", "result": res(lc1), "date": str(date.today()),
          "summary": f"Suomi 1972–2018: työttömyyden muutos → liikennekuolleisuuden muutos r = {r2(lc1['r'])} (viive {lc1['lag']} v, p = {lc1['p']:.3f}, n = {lc1['n']})",
          "detail": {**lc1, "series": sorted((y, round(v, 2)) for y, v in road.items()), "unemployment": sorted(U.items())}}
    # T2 Pohjoismaat
    geos = "&".join(f"geo={c}" for c in COUNTRIES)
    une = eurostat_annual("lfsa_urgan", f"{geos}&age=Y15-74&sex=T&citizen=TOTAL&unit=PC")
    rd = eurostat_annual("tran_sf_roadus", f"{geos}&sex=T&age=TOTAL&unit=P_MHAB&pers_cat=TOTAL")
    pu = {c: prewhiten(changes(une[c], False)) for c in COUNTRIES}
    pr = {c: prewhiten(changes(rd[c], True)) for c in COUNTRIES}
    rep = pooled_lead(pu, pr, ["SE", "NO", "DK"], lags=(0, 1))
    t2 = {"id": "toisto", "design": "toisto", "result": res(rep), "date": str(date.today()),
          "summary": f"Ruotsi, Norja ja Tanska 2000–2024: työttömyyden muutos → tieliikennekuolemien muutos r = {r2(rep['r'])} (viive {rep['lag']} v, p = {rep['p']:.3f}, n = {rep['n']})",
          "detail": {**rep, "countries": {c: lead_corr(pu[c], pr[c], lags=(0, 1)) for c in COUNTRIES}}}
    # T3 maakunnat
    idr, dr = px("ksyyt/13u5.px", [("alue_23_20260101", list(HVA_TO_MK)), ("kuolinsyyt_1_20210101", ["42"]), ("contentscode", ["ksyylkm"]), ("timeperiod_y", "*")])
    ia, iyr = idr.index("alue_23_20260101"), idr.index("timeperiod_y")
    deaths = {}
    for k, v in dr.items():
        mk = HVA_TO_MK[k[ia]]
        deaths.setdefault(mk, {}).setdefault(int(k[iyr]), 0)
        deaths[mk][int(k[iyr])] += v or 0
    ids_w, pop = px("tyokay/115w.px", [("alue_28_20250101", sorted(set(HVA_TO_MK.values()))), ("timeperiod_y", "*"),
                                      ("paaasial_toimin_3_20180101", ["SSS", "11+12", "12"]), ("ikaryhma_10_20180101", ["SSS"]), ("sukupuoli_9_20180101", ["SSS"])])
    ra, ry, rt = ids_w.index("alue_28_20250101"), ids_w.index("timeperiod_y"), ids_w.index("paaasial_toimin_3_20180101")
    P = {}
    for k, v in pop.items():
        P.setdefault(k[ra], {}).setdefault(int(k[ry]), {})[k[rt]] = v
    regions = sorted(r for r in P if r in deaths)
    un = {r: {y: 100 * x["12"] / x["11+12"] for y, x in P[r].items()} for r in regions}
    rate = {r: {y: math.log((deaths[r].get(y, 0) + 1) / P[r][y]["SSS"] * 1e5) for y in P[r] if y in deaths[r]} for r in regions}
    years = [t for t in range(1988, 2025) if all(t in rate[r] and t in un[r] for r in regions)]
    b, n = fe_panel(rate, un, regions, years, lag=0)
    p = perm_p(rate, un, regions, years, b, -1, 121, R=2000, lag=0)
    r3 = "tukee" if b < 0 and p < 0.05 else "kumoaa" if b >= 0 else "ei-ratkea"
    chk, r3 = panel_checks(rate, un, regions, years, b, 0, -1, r3, 122)
    pctf = lambda v: f"{(math.exp(v) - 1) * 100:+.1f} %"
    t3 = {"id": "annos", "design": "annos", "result": r3, "date": str(date.today()),
          "summary": f"1 %-yks. suurempi työttömyys kuin muualla → liikennekuolemat {pctf(b)} samana vuonna (p = {p:.3f}, {len(regions)} maakuntaa, {years[0]}–{years[-1]})." + checks_text(chk, pctf),
          "detail": {"b": round(b, 5), "pctPerPoint": round((math.exp(b) - 1) * 100, 2), "p": round(p, 6), "n": n, "regions": len(regions), "years": [years[0], years[-1]], "checks": chk}}
    return {"tests": [t1, t2, t3], "predictions": []}


def h13():
    """H13 (docs/naytto-rekisteri.md): talouskasvun ja päästöjen irtikytkentä."""
    co2, gdp = {}, {}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if v is None or kind not in ("observed", "estimate"):
            continue
        if k == "owid.finland.annual-co2-emissions-per-country.v20261026":
            co2[int(y)] = float(v)
        elif k == "owid.finland.gdp-maddison-project-database.v20261026":
            gdp[int(y)] = float(v)
    dl = lambda d, y: math.log(d[y]) - math.log(d[y - 1])

    def slope(rows):
        a = np.array(rows, float)
        x, y = a[:, 0] - a[:, 0].mean(), a[:, 1] - a[:, 1].mean()
        return float(x @ y / (x @ x))

    def boot(groups_before, groups_after, seed, R=5000):
        """groups_*: lista vuosittaisia ryhmiä [(x, y) …]; lohkot 3 vuotta, slope demeanattuna ryhmän sisällä."""
        rng = np.random.default_rng(seed)
        def resample(groups):
            n = len(groups); out = []
            while len(out) < n:
                st = int(rng.integers(0, n - 2))
                out.extend(groups[st:st + 3])
            return out[:n]
        diffs = []
        for _ in range(R):
            b_ = [r for g in resample(groups_before) for r in g]
            a_ = [r for g in resample(groups_after) for r in g]
            diffs.append(slope(a_) - slope(b_))
        return diffs

    yrs = [y for y in range(1961, 2023) if y in co2 and y - 1 in co2 and y in gdp and y - 1 in gdp]
    before = [[(dl(gdp, y), dl(co2, y))] for y in yrs if y <= 2004]
    after = [[(dl(gdp, y), dl(co2, y))] for y in yrs if y >= 2005]
    e_b, e_a = slope([r for g in before for r in g]), slope([r for g in after for r in g])
    diffs = boot(before, after, 131)
    p1 = float(np.mean([d_ >= 0 for d_ in diffs]))
    res = lambda eb, ea, p_: "tukee" if ea < eb and p_ < 0.05 else "kumoaa" if ea >= eb else "ei-ratkea"
    t1 = {"id": "suomi", "design": "ajoitus", "result": res(e_b, e_a, p1), "date": str(date.today()),
          "summary": f"Suomi: päästöjen jousto BKT:n suhteen 1961–2004 {e_b:.2f}, 2005–2022 {e_a:.2f} (yksisuuntainen p = {p1:.3f})",
          "detail": {"before": round(e_b, 3), "after": round(e_a, 3), "p": round(p1, 4),
                     "co2": sorted((y, round(v / 1e6, 2)) for y, v in co2.items() if y >= 1950),
                     "gdp": sorted((y, round(v / 1e9, 1)) for y, v in gdp.items() if y >= 1950)}}
    # T2 ja T3: Eurostat
    geos = "&".join(f"geo={c}" for c in COUNTRIES)
    _, gg = eurostat_multi("env_air_gge", f"{geos}&airpol=GHG&src_crf=TOTX4_MEMO&unit=THS_T")
    ghg = {k[-1]: v for k, v in gg.items()}
    gdpe = eurostat_annual("nama_10_gdp", f"{geos}&na_item=B1GQ&unit=CLV10_MNAC")
    def groups(cs, lo, hi):
        out = []
        for y in range(lo, hi + 1):
            g = []
            for c in cs:
                if all(t in ghg.get(c, {}) and t in gdpe.get(c, {}) for t in (y, y - 1)):
                    g.append((c, dl(gdpe[c], y), dl(ghg[c], y)))
            if g:
                out.append(g)
        return out
    def demean(groups_):
        # maakohtaiset vakiot: keskiarvot pois maittain koko jakson yli
        rows = [r for g in groups_ for r in g]
        mx = {c: np.mean([r[1] for r in rows if r[0] == c]) for c in {r[0] for r in rows}}
        my = {c: np.mean([r[2] for r in rows if r[0] == c]) for c in mx}
        return [[(r[1] - mx[r[0]], r[2] - my[r[0]]) for r in g] for g in groups_]
    cs = ["SE", "NO", "DK"]
    gb, ga = demean(groups(cs, 1996, 2004)), demean(groups(cs, 2005, 2024))
    e2b, e2a = slope([r for g in gb for r in g]), slope([r for g in ga for r in g])
    p2 = float(np.mean([d_ >= 0 for d_ in boot(gb, ga, 132)]))
    t2 = {"id": "toisto", "design": "toisto", "result": res(e2b, e2a, p2), "date": str(date.today()),
          "summary": f"Ruotsi, Norja ja Tanska: jousto 1996–2004 {e2b:.2f}, 2005–2024 {e2a:.2f} (yksisuuntainen p = {p2:.3f})",
          "detail": {"before": round(e2b, 3), "after": round(e2a, 3), "p": round(p2, 4)}}
    chg = {}
    for c in COUNTRIES:
        last = max(y for y in ghg[c] if y in gdpe[c])
        chg[c] = {"gdp": round((gdpe[c][last] / gdpe[c][2005] - 1) * 100, 2), "ghg": round((ghg[c][last] / ghg[c][2005] - 1) * 100, 2), "last": last}
    up = sum(1 for c in COUNTRIES if chg[c]["ghg"] > 0)
    ok = all(chg[c]["gdp"] > 0 and chg[c]["ghg"] < 0 for c in COUNTRIES)
    r3 = "tukee" if ok else "kumoaa" if up >= 2 else "ei-ratkea"
    t3 = {"id": "absoluuttinen", "design": "tasmallisyys", "result": r3, "date": str(date.today()),
          "summary": "2005 → " + str(chg["FI"]["last"]) + ": " + "; ".join(f"{ {'FI': 'Suomi', 'SE': 'Ruotsi', 'NO': 'Norja', 'DK': 'Tanska'}[c]} BKT {chg[c]['gdp']:+.0f} %, päästöt {chg[c]['ghg']:+.0f} %" for c in COUNTRIES),
          "detail": {"countries": chg}}
    return {"tests": [t1, t2, t3], "predictions": []}


def break_test(series, start, length, excl, first=1960, last=2021, pre=12):
    """Katkos lineaarisesta log-trendistä (pre vuotta ennen) ja lumejaksot, jotka eivät osu väliin excl (esijakso mukaan)."""
    def dev(st):
        pp = [(y, math.log(series[y])) for y in range(st - pre, st) if y in series and series[y] > 0]
        if len(pp) < pre - 2 or not all(y in series for y in range(st, st + length)):
            return None
        b = np.polyfit([q[0] for q in pp], [q[1] for q in pp], 1)
        return float(np.mean([math.log(series[y]) - np.polyval(b, y) for y in range(st, st + length)]))
    obs = dev(start)
    starts = [st for st in range(first, last + 1) if st + length - 1 <= max(series) and (st + length - 1 < excl[0] or st - pre > excl[1])]
    plac = [v for v in (dev(st) for st in starts) if v is not None]
    above = sum(1 for v in plac if v < obs)
    return {"dev": round(obs, 4), "pct": round((math.exp(obs) - 1) * 100, 1), "above": above, "placebo": len(plac),
            "percentile": round(above / len(plac), 3)}


def h14():
    """H14 (docs/naytto-rekisteri.md): avioerolain uudistus 1988."""
    ids, d = px("ssaaty/121v.px", [("timeperiod_y", "*"), ("contentscode", ["ssaaty-vm3136_as", "ssaaty-vm2126_as", "ssaaty-vaesto"])])
    iy, ic = ids.index("timeperiod_y"), ids.index("contentscode")
    T = {}
    for k, v in d.items():
        if v is not None:
            T.setdefault(k[ic], {})[int(k[iy])] = v
    pop = T["ssaaty-vaesto"]
    rate = lambda key: {y: T[key][y] / pop[y] * 1000 for y in T[key] if y in pop and pop[y] and y >= 1900}
    div, mar = rate("ssaaty-vm3136_as"), rate("ssaaty-vm2126_as")
    a, m = break_test(div, 1988, 4, (1988, 1991)), break_test(mar, 1988, 4, (1988, 1991))
    r1 = "tukee" if a["dev"] > 0 and a["percentile"] >= 0.95 else "kumoaa" if a["dev"] <= 0 else "ei-ratkea"
    r2_ = "kumoaa" if m["dev"] >= a["dev"] else "tukee" if r1 == "tukee" and m["percentile"] < 0.95 else "ei-ratkea"
    t1 = {"id": "katkos", "design": "luonnollinen", "result": r1, "date": str(date.today()),
          "summary": f"Avioerot 1988–1991 {a['pct']:+.0f} % vuosien 1976–1987 trendistä; suurempi kuin {a['above']}:ssä {a['placebo']} lumejaksosta",
          "detail": {**a, "series": sorted((y, round(v, 3)) for y, v in div.items() if y >= 1950)}}
    t2 = {"id": "kontrolli", "design": "tasmallisyys", "result": r2_, "date": str(date.today()),
          "summary": f"Solmitut avioliitot 1988–1991 {m['pct']:+.0f} % trendistä; suurempi kuin {m['above']}:ssä {m['placebo']} lumejaksosta",
          "detail": {**m, "series": sorted((y, round(v, 3)) for y, v in mar.items() if y >= 1950)}}
    # lisätieto: pysyvyys 1992–1999 saman trendin jatkeena
    pp = [(y, math.log(div[y])) for y in range(1976, 1988)]
    bb = np.polyfit([q[0] for q in pp], [q[1] for q in pp], 1)
    later = float(np.mean([math.log(div[y]) - np.polyval(bb, y) for y in range(1992, 2000)]))
    return {"tests": [t1, t2], "predictions": [], "extra": {"dev1992_1999pct": round((math.exp(later) - 1) * 100, 1)}}


def h15():
    """H15 (docs/naytto-rekisteri.md): euron käyttöönotto 2002 → hinnat (ero vertailumaihin, lumevuodet)."""
    geos = "&".join(f"geo={c}" for c in COUNTRIES)
    _, d = eurostat_multi("prc_hicp_aind", f"{geos}&coicop=CP00&coicop=CP111&unit=RCH_A_AVG")
    # avaimet: (unit, coicop, geo)
    ser = {}
    for k, v in d.items():
        ser.setdefault((k[-2], k[-1]), v)
    def test(cp):
        diff = {y: ser[(cp, "FI")][y] - np.mean([ser[(cp, c)][y] for c in ("SE", "DK", "NO")]) for y in range(1997, 2026)
                if all(y in ser[(cp, c)] for c in COUNTRIES)}
        plac = [diff[y] for y in range(1997, 2020) if y not in (2001, 2002, 2003)]
        obs = diff[2002]
        above = sum(1 for v in plac if v < obs)
        res = "tukee" if obs > 0 and above / len(plac) >= 0.95 else "kumoaa" if obs <= 0 else "ei-ratkea"
        return res, {"diff2002": round(obs, 2), "diff2001": round(diff[2001], 2), "diff2003": round(diff[2003], 2), "above": above, "placebo": len(plac),
                     "placeboMax": round(max(plac), 2), "fi2002": ser[(cp, "FI")][2002],
                     "others2002": {c: ser[(cp, c)][2002] for c in ("SE", "DK", "NO")},
                     "diff": sorted((y, round(v, 2)) for y, v in diff.items())}
    r1, d1 = test("CP00"); r2_, d2 = test("CP111")
    t1 = {"id": "kokonais", "design": "luonnollinen", "result": r1, "date": str(date.today()),
          "summary": f"Kuluttajahinnat 2002: Suomi {d1['fi2002']:.1f} %, vertailumaat keskimäärin {np.mean(list(d1['others2002'].values())):.1f} %; ero {d1['diff2002']:+.1f} %-yks., suurempi kuin {d1['above']}:ssä {d1['placebo']} lumevuodesta",
          "detail": d1}
    t2 = {"id": "ravintolat", "design": "tasmallisyys", "result": r2_, "date": str(date.today()),
          "summary": f"Ravintolat ja kahvilat 2002: Suomi {d2['fi2002']:.1f} %, vertailumaat keskimäärin {np.mean(list(d2['others2002'].values())):.1f} %; ero {d2['diff2002']:+.1f} %-yks., suurempi kuin {d2['above']}:ssä {d2['placebo']} lumevuodesta",
          "detail": d2}
    return {"tests": [t1, t2], "predictions": []}


def h16():
    """H16 (docs/naytto-rekisteri.md): kieltolain kumoaminen 1932 → henkirikokset ja pahoinpitelyt."""
    cnt = {}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if k in ("crime.hcs.fi.police_murder", "crime.hcs.fi.police_manslaughter", "crime.hcs.fi.police_assault") and v is not None and kind in ("observed", "estimate"):
            cnt.setdefault(k.split("_")[-1], {})[int(y)] = float(v)
    ids, d = px("ssaaty/121v.px", [("timeperiod_y", "*"), ("contentscode", ["ssaaty-vaesto"])])
    iy = ids.index("timeperiod_y")
    pop = {int(k[iy]): v for k, v in d.items() if v}
    hom = {y: (cnt["murder"][y] + cnt["manslaughter"][y]) / pop[y] * 1e5 for y in cnt["murder"] if y in cnt["manslaughter"] and y in pop}
    ass = {y: cnt["assault"][y] / pop[y] * 1e5 for y in cnt["assault"] if y in pop}

    def change(series, t):
        a = [series.get(y) for y in range(t - 5, t)]; b = [series.get(y) for y in range(t + 1, t + 6)] if t == 1932 else [series.get(y) for y in range(t, t + 5)]
        if None in a or None in b:
            return None
        return math.log(np.mean(b)) - math.log(np.mean(a))

    def test(series):
        obs = change(series, 1932)
        plac = [v for v in (change(series, t) for t in range(1954, 2019)) if v is not None]
        below = sum(1 for v in plac if v > obs)
        res = "tukee" if obs < 0 and below / len(plac) >= 0.95 else "kumoaa" if obs >= 0 else "ei-ratkea"
        return res, {"pct": round((math.exp(obs) - 1) * 100, 1), "below": below, "placebo": len(plac),
                     "placeboMin": round((math.exp(min(plac)) - 1) * 100, 1),
                     "series": sorted((y, round(v, 2)) for y, v in series.items())}
    r1, d1 = test(hom); r2_, d2 = test(ass)
    t1 = {"id": "kumoaminen", "design": "luonnollinen", "result": r1, "date": str(date.today()),
          "summary": f"Tapot ja murhat 100 000 asukasta kohden: 1927–1931 → 1933–1937 {d1['pct']:+.0f} %; jyrkempi lasku kuin {d1['below']}:ssä {d1['placebo']} tavallisesta jaksosta (jyrkin {d1['placeboMin']:+.0f} %)",
          "detail": d1}
    t2 = {"id": "pahoinpitelyt", "design": "tasmallisyys", "result": r2_, "date": str(date.today()),
          "summary": f"Pahoinpitelyt: 1927–1931 → 1933–1937 {d2['pct']:+.0f} %; {d2['below']}/{d2['placebo']} tavallisessa jaksossa muutos oli suurempi",
          "detail": d2}
    return {"tests": [t1, t2], "predictions": []}


def h17():
    """H17 (docs/naytto-rekisteri.md): neuvolalaki 1944 → imeväis- ja äitiyskuolleisuus."""
    imr, mat = {}, {}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if v is None or kind not in ("observed", "estimate"):
            continue
        if k == "statfin.12aq.v20261019.imr.sexSSS":
            imr[int(y)] = float(v)
        elif k == "owid.finland.maternal-mortality.v20261026":
            mat[int(y)] = float(v)
    ids, d = px("ssaaty/121v.px", [("timeperiod_y", "*"), ("contentscode", ["ssaaty-vm01", "ssaaty-vm11", "ssaaty-vaesto"])])
    iy, ic = ids.index("timeperiod_y"), ids.index("contentscode")
    T = {}
    for k, v in d.items():
        if v:
            T.setdefault(k[ic], {})[int(k[iy])] = v
    births, deaths, pop = T["ssaaty-vm01"], T["ssaaty-vm11"], T["ssaaty-vaesto"]
    other = {y: (deaths[y] - imr[y] / 1000 * births[y]) / pop[y] * 1000 for y in imr if y in births and y in deaths and y in pop}
    WARS = [(1914, 1922), (1939, 1951)]

    def dev(series, s0):
        pre = [(y, math.log(series[y])) for y in range(s0 - 19, s0 - 7) if y in series and series[y] > 0]
        if len(pre) < 10 or not all(y in series for y in range(s0, s0 + 6)):
            return None
        b = np.polyfit([q[0] for q in pre], [q[1] for q in pre], 1)
        return float(np.mean([math.log(series[y]) - np.polyval(b, y) for y in range(s0, s0 + 6)]))

    starts = [s0 for s0 in range(1880, 2011) if all(s0 + 5 < a or s0 - 19 > b for a, b in WARS)]

    def test(series):
        obs = dev(series, 1946)
        plac = [v for v in (dev(series, s0) for s0 in starts) if v is not None]
        steeper = sum(1 for v in plac if v > obs)
        return {"dev": round(obs, 4), "pct": round((math.exp(obs) - 1) * 100, 1), "steeper": steeper, "placebo": len(plac),
                "series": sorted((y, round(v, 2)) for y, v in series.items() if 1900 <= y <= 1975)}
    a, m, c = test(imr), test(mat), test(other)
    res = lambda x: "tukee" if x["dev"] < 0 and x["steeper"] / x["placebo"] >= 0.95 else "kumoaa" if x["dev"] >= 0 else "ei-ratkea"
    r1, r2_ = res(a), res(m)
    if c["dev"] <= a["dev"]:
        r3 = "kumoaa"
    elif r1 == "tukee" and c["steeper"] / c["placebo"] < 0.95:
        r3 = "tukee"
    else:
        r3 = "ei-ratkea"
    txt = lambda name, x: f"{name} 1946–1951 {x['pct']:+.0f} % vuosien 1927–1938 trendistä; jyrkempi kuin {x['steeper']}:ssä {x['placebo']} lumejaksosta"
    t1 = {"id": "imevaiset", "design": "luonnollinen", "result": r1, "date": str(date.today()), "summary": txt("Imeväiskuolleisuus", a), "detail": a}
    t2 = {"id": "aidit", "design": "tasmallisyys", "result": r2_, "date": str(date.today()), "summary": txt("Äitiyskuolleisuus", m), "detail": m}
    t3 = {"id": "kontrolli", "design": "tasmallisyys", "result": r3, "date": str(date.today()), "summary": txt("Muun väestön kuolleisuus", c), "detail": c}
    return {"tests": [t1, t2, t3], "predictions": []}


def h18():
    """H18 (docs/naytto-rekisteri.md): Ruotsiin muutto, työntö (FI työttömyys) ja veto (SE BKT)."""
    to_se, from_se, U = {}, {}, {}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if v is None:
            continue
        if k == "fi.korkiasaari1993.table3.to_sweden":
            to_se[int(y)] = float(v)
        elif k == "fi.korkiasaari1993.table3.from_sweden":
            from_se[int(y)] = float(v)
        elif k == "fi.histlabour.lfs2019.unemployment_rate" and kind in ("observed", "estimate"):
            U[int(y)] = float(v)
    url = "https://raw.githubusercontent.com/open-numbers/ddf--gapminder--fasttrack/master/countries_etc_datapoints/ddf--datapoints--gdp_pcap--by--country--time.csv"
    with urllib.request.urlopen(url, timeout=120) as r:
        rows = r.read().decode().splitlines()[1:]
    se = {int(t): float(x) for c, t, x in (row.split(",") for row in rows) if c == "swe"}
    win = lambda d: {y: v for y, v in d.items() if 1958 <= y <= 1992}
    pu = prewhiten(changes(win(U), False))
    pg = prewhiten(changes(win(se), True))
    pt = prewhiten(changes(win(to_se), True))
    pf = prewhiten(changes(win(from_se), True))
    l1, l2, l3 = lead_corr(pu, pt, lags=(0, 1)), lead_corr(pg, pt, lags=(0, 1)), lead_corr(pu, pf, lags=(0, 1))
    pos = lambda lc: "tukee" if lc["r"] > 0 and lc["p"] < 0.05 else "kumoaa" if lc["r"] <= 0 else "ei-ratkea"
    neg = lambda lc: "tukee" if lc["r"] < 0 and lc["p"] < 0.05 else "kumoaa" if lc["r"] >= 0 else "ei-ratkea"
    fmt = lambda name, lc: f"{name} r = {r2(lc['r'])} (viive {lc['lag']} v, p = {lc['p']:.3f}, n = {lc['n']})"
    t1 = {"id": "tyonto", "design": "ajoitus", "result": pos(l1), "date": str(date.today()),
          "summary": fmt("Suomen työttömyyden muutos → muutto Ruotsiin:", l1),
          "detail": {**l1, "toSweden": sorted(to_se.items()), "fromSweden": sorted(from_se.items()), "unemployment": sorted((y, v) for y, v in U.items() if y <= 1995)}}
    t2 = {"id": "veto", "design": "ajoitus", "result": pos(l2), "date": str(date.today()), "summary": fmt("Ruotsin BKT:n kasvu → muutto Ruotsiin:", l2), "detail": l2}
    t3 = {"id": "paluu", "design": "tasmallisyys", "result": neg(l3), "date": str(date.today()), "summary": fmt("Suomen työttömyyden muutos → paluumuutto Ruotsista:", l3), "detail": l3}
    return {"tests": [t1, t2, t3], "predictions": []}


def h19():
    """H19 (docs/naytto-rekisteri.md): yleinen nopeusrajoitus 1973 → liikennekuolemat ja vakavuus."""
    ids, d = px("ton/11bh.px", [("contentscode", ["ton-kuol", "ton-louk"]), ("timeperiod_y", "*")])
    ic, iy = ids.index("contentscode"), ids.index("timeperiod_y")
    T = {}
    for k, v in d.items():
        if v:
            T.setdefault(k[ic], {})[int(k[iy])] = float(v)
    kuol, louk = T["ton-kuol"], T["ton-louk"]
    leth = {y: kuol[y] / louk[y] * 100 for y in kuol if y in louk}
    a, b = break_test(kuol, 1973, 4, (1961, 1976)), break_test(leth, 1973, 4, (1961, 1976))
    res = lambda x: "tukee" if x["dev"] < 0 and x["percentile"] <= 0.05 else "kumoaa" if x["dev"] >= 0 else "ei-ratkea"
    t1 = {"id": "katkos", "design": "luonnollinen", "result": res(a), "date": str(date.today()),
          "summary": f"Kuolleet 1973–1976 {a['pct']:+.0f} % vuosien 1961–1972 trendistä; pienempi kuin {a['placebo'] - a['above']}:ssä {a['placebo']} lumejaksosta",
          "detail": {**a, "deaths": sorted(kuol.items()), "injured": sorted(louk.items())}}
    t2 = {"id": "vakavuus", "design": "tasmallisyys", "result": res(b), "date": str(date.today()),
          "summary": f"Kuolleita sataa loukkaantunutta kohden 1973–1976 {b['pct']:+.0f} % trendistä; pienempi kuin {b['placebo'] - b['above']}:ssä {b['placebo']} lumejaksosta",
          "detail": {**b, "lethality": sorted((y, round(v, 3)) for y, v in leth.items())}}
    return {"tests": [t1, t2], "predictions": []}


def h20():
    """H20 (docs/naytto-rekisteri.md): keskiolut ruokakauppoihin 1969 → myynti, pahoinpitelyt; kontrolli petokset."""
    sales, cnt = {}, {}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if v is None or kind not in ("observed", "estimate"):
            continue
        if k == "nordics2.alcohol_sales_1960_2024":
            sales.setdefault(g_, {})[int(y)] = float(v)
        elif k in ("crime.hcs.fi.police_assault", "crime.hcs.fi.police_fraud"):
            cnt.setdefault(k.split("_")[-1], {})[int(y)] = float(v)
    ids, d = px("ssaaty/121v.px", [("timeperiod_y", "*"), ("contentscode", ["ssaaty-vaesto"])])
    iy = ids.index("timeperiod_y")
    pop = {int(k[iy]): v for k, v in d.items() if v}
    rate = {n: {y: c[y] / pop[y] * 1e5 for y in c if y in pop} for n, c in cnt.items()}

    def placebo(ch, y0, y1):
        obs = ch[1969]
        plac = [ch[y] for y in range(y0, y1 + 1) if y != 1969 and y in ch]
        above = sum(1 for v in plac if v < obs)
        return {"change": round(obs, 4), "pct": round((math.exp(obs) - 1) * 100, 1), "above": above, "placebo": len(plac),
                "percentile": round(above / len(plac), 3)}
    lch = lambda s_: {y: math.log(s_[y]) - math.log(s_[y - 1]) for y in s_ if y - 1 in s_ and s_[y] > 0 and s_[y - 1] > 0}
    chs = {c: lch(sales[c]) for c in ("FI", "SE", "NO", "DK")}
    diff = {y: chs["FI"][y] - np.mean([chs[c][y] for c in ("SE", "NO", "DK")]) for y in chs["FI"] if all(y in chs[c] for c in ("SE", "NO", "DK"))}
    a = placebo(diff, 1961, 2024)
    a["countries"] = {c: round((math.exp(chs[c][1969]) - 1) * 100, 1) for c in chs}
    b = placebo(lch(rate["assault"]), 1950, 2022)
    f = placebo(lch(rate["fraud"]), 1950, 2022)
    res = lambda x: "tukee" if x["change"] > 0 and x["percentile"] >= 0.95 else "kumoaa" if x["change"] <= 0 else "ei-ratkea"
    r1, r2_ = res(a), res(b)
    r3 = "kumoaa" if f["change"] >= b["change"] else "tukee" if r2_ == "tukee" and f["percentile"] < 0.95 else "ei-ratkea"
    t1 = {"id": "myynti", "design": "luonnollinen", "result": r1, "date": str(date.today()),
          "summary": f"Alkoholin myynti 1968→1969: Suomi {a['countries']['FI']:+.0f} %, Ruotsi {a['countries']['SE']:+.0f} %, Norja {a['countries']['NO']:+.0f} %, Tanska {a['countries']['DK']:+.0f} %; ero suurempi kuin {a['above']}:ssä {a['placebo']} lumevuodesta",
          "detail": {**a, "series": {c: sorted(sales[c].items()) for c in ("FI", "SE", "NO", "DK")}}}
    t2 = {"id": "pahoinpitelyt", "design": "tasmallisyys", "result": r2_, "date": str(date.today()),
          "summary": f"Pahoinpitelyt 1968→1969 {b['pct']:+.0f} %; suurempi kuin {b['above']}:ssä {b['placebo']} lumevuodesta",
          "detail": {**b, "assault": sorted((y, round(v, 2)) for y, v in rate["assault"].items() if y >= 1950), "fraud": sorted((y, round(v, 2)) for y, v in rate["fraud"].items() if y >= 1950)}}
    t3 = {"id": "kontrolli", "design": "tasmallisyys", "result": r3, "date": str(date.today()),
          "summary": f"Petokset 1968→1969 {f['pct']:+.0f} %; suurempi kuin {f['above']}:ssä {f['placebo']} lumevuodesta",
          "detail": f}
    return {"tests": [t1, t2, t3], "predictions": []}


def h21():
    """H21 (docs/naytto-rekisteri.md): vankiluvun muutos → ryöstöt ja pahoinpitelyt (eristysvaikutus)."""
    cnt = {}
    for line in open(os.path.join(D, "values.ndjson")):
        k, y, g_, v, kind = json.loads(line)
        if v is not None and k in ("crime.hcs.fi.prison_all_daily_average", "crime.hcs.fi.police_robbery", "crime.hcs.fi.police_assault"):
            cnt.setdefault(k.split(".")[-1], {})[int(y)] = float(v)
    ids, d = px("ssaaty/121v.px", [("timeperiod_y", "*"), ("contentscode", ["ssaaty-vaesto"])])
    iy = ids.index("timeperiod_y")
    pop = {int(k[iy]): v for k, v in d.items() if v}
    rate = {n: {y: c[y] / pop[y] * 1e5 for y in c if y in pop and 1948 <= y <= 2019} for n, c in cnt.items()}
    pp = prewhiten(changes(rate["prison_all_daily_average"], True))
    out = []
    for tid, key, name in (("ryostot", "police_robbery", "ryöstöjen"), ("pahoinpitelyt", "police_assault", "pahoinpitelyjen")):
        lc = lead_corr(pp, prewhiten(changes(rate[key], True)), lags=(1, 2))
        res = "tukee" if lc["r"] < 0 and lc["p"] < 0.05 else "kumoaa" if lc["r"] >= 0 else "ei-ratkea"
        out.append({"id": tid, "design": "ajoitus", "result": res, "date": str(date.today()),
                    "summary": f"Vankiluvun muutos → {name} muutos: r = {r2(lc['r'])} (viive {lc['lag']} v, p = {lc['p']:.3f}, n = {lc['n']})",
                    "detail": {**lc, "prison": sorted((y, round(v, 1)) for y, v in rate["prison_all_daily_average"].items()),
                               "crime": sorted((y, round(v, 1)) for y, v in rate[key].items())}})
    return {"tests": out, "predictions": []}


def h22():
    """H22 (docs/naytto-rekisteri.md): EU-jäsenyys 1995 → ruoan suhteellinen hinta (vs. Tanska, Norja)."""
    _, d = eurostat_multi("nama_10_co3_p3", "geo=FI&geo=SE&geo=NO&geo=DK&coicop=CP011&coicop=TOTAL&unit=CP_MNAC&unit=CLV15_MNAC")
    rel = {}
    for c in ("FI", "SE", "NO", "DK"):
        g = lambda co, u: d[(u, co, c)]
        defl = lambda co: {y: g(co, "CP_MNAC")[y] / g(co, "CLV15_MNAC")[y] for y in g(co, "CP_MNAC") if y in g(co, "CLV15_MNAC")}
        f, t = defl("CP011"), defl("TOTAL")
        rel[c] = {y: math.log(f[y] / t[y]) for y in f if y in t}

    def gap(y0, y1):
        if not all(y0 in rel[c] and y1 in rel[c] for c in ("FI", "DK", "NO")):
            return None
        ch = {c: rel[c][y1] - rel[c][y0] for c in ("FI", "DK", "NO")}
        return ch["FI"] - (ch["DK"] + ch["NO"]) / 2

    def test(k):
        obs = gap(1994, 1994 + k)
        plac = [v for v in (gap(y, y + k) for y in range(1975, 2030) if not (y < 1995 <= y + k)) if v is not None]
        below = sum(1 for v in plac if v > obs)
        res = "tukee" if obs < 0 and below / len(plac) >= 0.95 else "kumoaa" if obs >= 0 else "ei-ratkea"
        return res, {"gap": round(obs, 4), "pct": round((math.exp(obs) - 1) * 100, 1), "below": below, "placebo": len(plac),
                     "percentile": round(below / len(plac), 3), "placeboMin": round(min(plac), 4)}
    r1, a = test(1)
    r2_, b = test(5)
    one = {c: round((math.exp(rel[c][1995] - rel[c][1994]) - 1) * 100, 1) for c in rel}
    idx = {c: sorted((y, round(math.exp(rel[c][y] - rel[c][1994]) * 100, 1)) for y in rel[c]) for c in rel}
    t1 = {"id": "vuosi", "design": "luonnollinen", "result": r1, "date": str(date.today()),
          "summary": f"Ruoan suhteellinen hinta 1994→1995: Suomi {one['FI']:+.1f} %, Tanska {one['DK']:+.1f} %, Norja {one['NO']:+.1f} % (Ruotsi {one['SE']:+.1f} %); Suomen ero {a['pct']:+.1f} %, pienempi kuin {a['below']}:ssä {a['placebo']} lumevuodesta",
          "detail": {**a, "countries": one, "index": idx}}
    t2 = {"id": "pysyvyys", "design": "luonnollinen", "result": r2_, "date": str(date.today()),
          "summary": f"Sama ero viidessä vuodessa 1994→1999: {b['pct']:+.1f} %, pienempi kuin {b['below']}:ssä {b['placebo']} viiden vuoden lumejaksosta",
          "detail": b}
    return {"tests": [t1, t2], "predictions": []}


GMD_URL = "https://gmd-releases.s3.ap-southeast-2.amazonaws.com/data/distribute/GMD_2026_09.dta"


def gmd_series(iso, var):
    """Global Macro Database 2026_09 (ladataan välimuistiin GMD_DTA tai /tmp)."""
    path = os.environ.get("GMD_DTA", os.path.join("/tmp", "GMD_2026_09.dta"))
    if not os.path.exists(path):
        urllib.request.urlretrieve(GMD_URL, path)
    import pandas as pd
    d = pd.read_stata(path, columns=["ISO3", "year", var])
    d = d[(d["ISO3"] == iso) & d[var].notna()]
    return {int(y): float(v) for y, v in zip(d["year"], d[var])}


def h24e():
    """H24e (docs/naytto-rekisteri.md): valuuttakriisit muissa maissa; reaalinen vs. pelkkä nimellinen heikkeneminen → vienti/BKT."""
    import pandas as pd
    path = os.environ.get("GMD_DTA", os.path.join("/tmp", "GMD_2026_09.dta"))
    if not os.path.exists(path):
        urllib.request.urlretrieve(GMD_URL, path)
    d = pd.read_stata(path, columns=["ISO3", "countryname", "year", "CurrencyCrisis", "REER", "exports_GDP", "infl"])
    d = d[d["year"].between(1950, 2025)]
    ev = []
    for iso, g in d.groupby("ISO3"):
        if iso == "FIN":
            continue
        g = g.set_index("year")
        cc, R, X, I = g["CurrencyCrisis"].to_dict(), g["REER"].to_dict(), g["exports_GDP"].to_dict(), g["infl"].to_dict()
        for t in range(1960, 2016):
            if cc.get(t) == 1 and cc.get(t - 1) == 0 and all(cc.get(s_) != 1 for s_ in range(t - 5, t)):
                win = range(t - 1, t + 6)
                if all(pd.notna(R.get(s_)) and pd.notna(X.get(s_)) and R.get(s_) > 0 and X.get(s_) > 0 for s_ in win) and \
                   all(pd.notna(I.get(s_)) and I.get(s_) < 25 for s_ in win):
                    ev.append({"iso": iso, "country": str(g["countryname"].iloc[0]), "t": t,
                               "x": math.log(R[t + 5] / R[t - 1]), "y": math.log(X[t + 5] / X[t]), "i": math.log(R[t + 1] / R[t - 1])})
    rng = np.random.default_rng(1)
    def rank(v):
        o = np.argsort(v, kind="stable"); r = np.empty(len(v)); r[o] = np.arange(len(v)); return r
    xs, ys = np.array([e["x"] for e in ev]), np.array([e["y"] for e in ev])
    rx, ry = rank(xs), rank(ys)
    rho = float(np.corrcoef(rx, ry)[0, 1])
    perm = np.array([np.corrcoef(rx, rng.permutation(ry))[0, 1] for _ in range(10000)])
    p1 = float(np.mean(perm <= rho))
    r1 = "tukee" if rho < 0 and p1 < 0.05 else "kumoaa" if rho >= 0 else "ei-ratkea"
    real = [e["y"] for e in ev if e["i"] <= math.log(0.90)]
    nom = [e["y"] for e in ev if e["i"] > math.log(0.95)]
    diff = float(np.median(real) - np.median(nom))
    pool = np.array(real + nom); k = len(real)
    pd_ = []
    for _ in range(10000):
        q = rng.permutation(pool)
        pd_.append(np.median(q[:k]) - np.median(q[k:]))
    p2 = float(np.mean(np.array(pd_) >= diff))
    r2x = "tukee" if diff > 0 and p2 < 0.05 else "kumoaa" if diff <= 0 else "ei-ratkea"
    pc = lambda v: round((math.exp(v) - 1) * 100, 1)
    t1 = {"id": "annos", "design": "annos", "result": r1, "date": str(date.today()),
          "summary": f"{len(ev)} valuuttakriisiä {len({e['iso'] for e in ev})} maassa (ei Suomea): jäljelle jäänyt reaalinen muutos t0−1 → t0+5 vs. viennin osuuden muutos t0 → t0+5, rho = {rho:.2f} (permutaatio-p = {p1:.4f})",
          "detail": {"rho": round(rho, 3), "p": round(p1, 4), "n": len(ev), "countries": len({e['iso'] for e in ev}),
                     "events": [{"iso": e["iso"], "country": e["country"], "t": e["t"], "x": pc(e["x"]), "y": pc(e["y"]), "i": pc(e["i"])} for e in ev]}}
    t2 = {"id": "vainjos", "design": "tasmallisyys", "result": r2x, "date": str(date.today()),
          "summary": f"Viennin osuuden muutos viidessä vuodessa: välitön reaalinen heikkeneminen t0−1 → t0+1 ≥ 10 % (n = {len(real)}) mediaani {pc(float(np.median(real))):+.1f} %, pelkkä nimellinen (alle 5 %, n = {len(nom)}) mediaani {pc(float(np.median(nom))):+.1f} %; permutaatio-p = {p2:.4f}",
          "detail": {"realN": len(real), "nomN": len(nom), "realMedian": pc(float(np.median(real))), "nomMedian": pc(float(np.median(nom))), "p": round(p2, 4)}}
    return {"tests": [t1, t2], "predictions": []}


def h24f():
    """H24f (docs/naytto-rekisteri.md): kriisin jälkeinen vientiosuuden nousu = E − G; poikkeamat maan tavallisista jaksoista."""
    import pandas as pd
    path = os.environ.get("GMD_DTA", os.path.join("/tmp", "GMD_2026_09.dta"))
    if not os.path.exists(path):
        urllib.request.urlretrieve(GMD_URL, path)
    d = pd.read_stata(path, columns=["ISO3", "year", "CurrencyCrisis", "REER", "exports_GDP", "exports", "deflator", "rGDP", "infl"])
    d = d[d["year"].between(1950, 2025)]
    ok = lambda v: v is not None and pd.notna(v) and v > 0
    rows, dropped = [], 0
    for iso, g in d.groupby("ISO3"):
        if iso == "FIN":
            continue
        g = g.set_index("year")
        cc, R, X, I = g["CurrencyCrisis"].to_dict(), g["REER"].to_dict(), g["exports_GDP"].to_dict(), g["infl"].to_dict()
        EX, DF, RG = g["exports"].to_dict(), g["deflator"].to_dict(), g["rGDP"].to_dict()
        lowinf = lambda win: all(pd.notna(I.get(s_)) and I.get(s_) < 25 for s_ in win)
        EG = lambda t: (math.log(EX[t + 5] / DF[t + 5]) - math.log(EX[t] / DF[t]), math.log(RG[t + 5] / RG[t])) \
            if all(ok(EX.get(s_)) and ok(DF.get(s_)) and ok(RG.get(s_)) for s_ in (t, t + 5)) else None
        events = [t for t in range(1960, 2016) if cc.get(t) == 1 and cc.get(t - 1) == 0 and all(cc.get(s_) != 1 for s_ in range(t - 5, t))
                  and all(ok(R.get(s_)) and ok(X.get(s_)) for s_ in range(t - 1, t + 6)) and lowinf(range(t - 1, t + 6))]
        if not events:
            continue
        normal = [eg for s0 in range(1960, 2016) if all(cc.get(s_) == 0 for s_ in range(s0 - 1, s0 + 6)) and lowinf(range(s0 - 1, s0 + 6)) and (eg := EG(s0))]
        for t in events:
            eg = EG(t)
            if eg is None or len(normal) < 5:
                dropped += 1
                continue
            e_dev = eg[0] - float(np.median([q[0] for q in normal]))
            g_dev = eg[1] - float(np.median([q[1] for q in normal]))
            rows.append({"iso": iso, "t": t, "E": eg[0], "G": eg[1], "Edev": e_dev, "Gdev": g_dev})
    def sign_test(vals):
        n = len(vals); k = sum(1 for v in vals if v > 0)
        p_ = sum(math.comb(n, j) for j in range(k, n + 1)) / 2 ** n
        return k, n, p_
    E_dev = [r_["Edev"] for r_ in rows]; S = [r_["Edev"] + r_["Gdev"] for r_ in rows]; G_dev = [r_["Gdev"] for r_ in rows]
    k1, n1, p1 = sign_test(E_dev); k2, n2, p2 = sign_test(S)
    m1, m2, mg = float(np.median(E_dev)), float(np.median(S)), float(np.median(G_dev))
    res = lambda m, p_: "tukee" if m > 0 and p_ < 0.05 else "kumoaa" if m <= 0 else "ei-ratkea"
    pc = lambda v: round((math.exp(v) - 1) * 100, 1)
    t1 = {"id": "vienti", "design": "luonnollinen", "result": res(m1, p1), "date": str(date.today()),
          "summary": f"{n1} kriisiä: viennin arvo (BKT-deflaattorilla) kasvoi viidessä vuodessa maan tavallista enemmän {k1}/{n1} tapauksessa, mediaanipoikkeama {pc(m1):+.1f} % (merkkitesti p = {p1:.4f})",
          "detail": {"k": k1, "n": n1, "p": round(p1, 6), "medianPct": pc(m1), "dropped": dropped}}
    t2 = {"id": "hajotelma", "design": "tasmallisyys", "result": res(m2, p2), "date": str(date.today()),
          "summary": f"Viennin lisäkasvu ylitti BKT:n vajeen {k2}/{n2} tapauksessa, mediaani {pc(m2):+.1f} % (p = {p2:.4f}); BKT:n mediaanipoikkeama {pc(mg):+.1f} %",
          "detail": {"k": k2, "n": n2, "p": round(p2, 6), "medianPct": pc(m2), "gdpMedianPct": pc(mg),
                     "events": [{"iso": r_["iso"], "t": r_["t"], "e": pc(r_["Edev"]), "g": pc(r_["Gdev"])} for r_ in rows]}}
    return {"tests": [t1, t2], "predictions": []}


def h25():
    """H25 korkopreemio ja H25b sopeutuminen finanssikriisiin (docs/naytto-rekisteri.md), Global Macro Database 2026_09."""
    import pandas as pd
    path = os.environ.get("GMD_DTA", os.path.join("/tmp", "GMD_2026_09.dta"))
    if not os.path.exists(path):
        urllib.request.urlretrieve(GMD_URL, path)
    d = pd.read_stata(path, columns=["ISO3", "year", "ltrate", "REER", "rGDP_pc"])
    S = {iso: g.set_index("year") for iso, g in d.groupby("ISO3")}
    NAMES_ = {"FIN": "Suomi", "SWE": "Ruotsi", "NOR": "Norja", "DNK": "Tanska", "AUS": "Australia", "CAN": "Kanada", "CHE": "Sveitsi",
              "GBR": "Iso-Britannia", "ISL": "Islanti", "JPN": "Japani", "NZL": "Uusi-Seelanti", "USA": "Yhdysvallat", "AUT": "Itävalta",
              "BEL": "Belgia", "DEU": "Saksa", "ESP": "Espanja", "FRA": "Ranska", "GRC": "Kreikka", "IRL": "Irlanti", "ITA": "Italia",
              "LUX": "Luxemburg", "NLD": "Alankomaat", "PRT": "Portugali"}
    # H25
    lt = lambda c, y: S[c]["ltrate"].get(y)
    spread = lambda c, ys: float(np.mean([lt(c, y) - lt("DEU", y) for y in ys]))
    COMP = ["AUS", "CAN", "CHE", "GBR", "JPN", "NOR", "NZL", "SWE", "USA"]
    pre, post = range(1990, 1996), range(1999, 2008)
    ch = {c: spread(c, post) - spread(c, pre) for c in COMP + ["FIN"]}
    fin = ch["FIN"]
    r1 = "tukee" if all(fin < ch[c] for c in COMP) else "kumoaa" if fin >= float(np.median([ch[c] for c in COMP])) else "ei-ratkea"
    fs, ss = spread("FIN", post), spread("SWE", post)
    r2 = "tukee" if fs - ss < 0 else "kumoaa"
    sp_series = {c: sorted((int(y), round(lt(c, y) - lt("DEU", y), 2)) for y in range(1985, 2020) if pd.notna(lt(c, y)) and pd.notna(lt("DEU", y))) for c in ("FIN", "SWE", "DNK", "ITA")}
    a1 = {"id": "korkoero", "design": "luonnollinen", "result": r1, "date": str(date.today()),
          "summary": f"Korkoero Saksaan, muutos 1990–95 → 1999–2007: Suomi {fin:+.2f} %-yks. ({spread('FIN', pre):.2f} → {spread('FIN', post):.2f}); vertailumaiden mediaani {float(np.median([ch[c] for c in COMP])):+.2f}, suurin pieneneminen {NAMES_[min(COMP, key=lambda c: ch[c])]} {min(ch[c] for c in COMP):+.2f}",
          "detail": {"changes": {NAMES_[c]: round(v, 2) for c, v in sorted(ch.items(), key=lambda kv: kv[1])}, "spreads": sp_series,
                     "finPre": round(spread("FIN", pre), 2), "finPost": round(fs, 2)}}
    a2 = {"id": "ruotsi", "design": "tasmallisyys", "result": r2, "date": str(date.today()),
          "summary": f"Korkoero Saksaan 1999–2007: Suomi {fs:.2f}, Ruotsi {ss:.2f} %-yks.; ero {fs - ss:+.2f} (1990–95: Suomi {spread('FIN', pre):.2f}, Ruotsi {spread('SWE', pre):.2f})",
          "detail": {"fin": round(fs, 2), "swe": round(ss, 2), "finPre": round(spread("FIN", pre), 2), "swePre": round(spread("SWE", pre), 2)}}
    # H25b
    EURO = ["AUT", "BEL", "DEU", "ESP", "FRA", "GRC", "IRL", "ITA", "LUX", "NLD", "PRT"]
    FLOAT = ["AUS", "CAN", "CHE", "GBR", "ISL", "JPN", "NOR", "NZL", "SWE", "USA"]
    reer = {c: math.log(S[c]["REER"][2009] / S[c]["REER"][2007]) for c in EURO + FLOAT + ["FIN", "DNK"]}
    gdp = {c: math.log(S[c]["rGDP_pc"][2015] / S[c]["rGDP_pc"][2007]) for c in EURO + FLOAT + ["FIN", "DNK"]}
    rng = np.random.default_rng(1)
    def group_test(v, lower, higher):
        diff = float(np.median([v[c] for c in higher]) - np.median([v[c] for c in lower]))
        pool = [v[c] for c in lower + higher]; k = len(lower)
        draws = []
        for _ in range(10000):
            q = rng.permutation(pool); draws.append(np.median(q[k:]) - np.median(q[:k]))
        return diff, float(np.mean(np.array(draws) >= diff))
    d1, p1 = group_test(reer, FLOAT, EURO)   # odotus: omavaluuttaisten REER laski enemmän (pienempi)
    d2, p2 = group_test(gdp, EURO, FLOAT)    # odotus: euromaiden kasvu pienempi
    rb1 = "tukee" if d1 > 0 and p1 < 0.05 else "kumoaa" if d1 <= 0 else "ei-ratkea"
    rb2 = "tukee" if d2 > 0 and p2 < 0.05 else "kumoaa" if d2 <= 0 else "ei-ratkea"
    allc = EURO + FLOAT
    def rk(v):
        o = np.argsort(v, kind="stable"); r_ = np.empty(len(v)); r_[o] = np.arange(len(v)); return r_
    rx, ry = rk(np.array([reer[c] for c in allc])), rk(np.array([gdp[c] for c in allc]))
    rho = float(np.corrcoef(rx, ry)[0, 1])
    p3 = float(np.mean(np.array([np.corrcoef(rx, rng.permutation(ry))[0, 1] for _ in range(10000)]) <= rho))
    rb3 = "tukee" if rho < 0 and p3 < 0.05 else "kumoaa" if rho >= 0 else "ei-ratkea"
    pc = lambda v: round((math.exp(v) - 1) * 100, 1)
    med = lambda v, g: pc(float(np.median([v[c] for c in g])))
    pts = [{"iso": c, "name": NAMES_[c], "group": "euro" if c in EURO else "oma" if c in FLOAT else c, "reer": pc(reer[c]), "gdp": pc(gdp[c])} for c in allc + ["FIN", "DNK"]]
    b1 = {"id": "kurssi", "design": "tasmallisyys", "result": rb1, "date": str(date.today()),
          "summary": f"Reaalikurssi 2007 → 2009: omavaluuttaiset mediaani {med(reer, FLOAT):+.1f} %, euromaat {med(reer, EURO):+.1f} % (p = {p1:.4f}); Suomi {pc(reer['FIN']):+.1f} %",
          "detail": {"p": round(p1, 4), "floatMedian": med(reer, FLOAT), "euroMedian": med(reer, EURO), "fin": pc(reer["FIN"]), "dnk": pc(reer["DNK"])}}
    b2 = {"id": "kasvu", "design": "luonnollinen", "result": rb2, "date": str(date.today()),
          "summary": f"BKT asukasta kohden 2007 → 2015: euromaat mediaani {med(gdp, EURO):+.1f} %, omavaluuttaiset {med(gdp, FLOAT):+.1f} % (p = {p2:.4f}); Suomi {pc(gdp['FIN']):+.1f} %, Tanska {pc(gdp['DNK']):+.1f} %",
          "detail": {"p": round(p2, 4), "euroMedian": med(gdp, EURO), "floatMedian": med(gdp, FLOAT), "fin": pc(gdp["FIN"]), "dnk": pc(gdp["DNK"]), "points": pts}}
    b3 = {"id": "annos", "design": "annos", "result": rb3, "date": str(date.today()),
          "summary": f"21 maata: reaalikurssin muutos 2007 → 2009 vs. BKT asukasta kohden 2007 → 2015, rho = {rho:.2f} (permutaatio-p = {p3:.4f})",
          "detail": {"rho": round(rho, 3), "p": round(p3, 4), "n": len(allc)}}
    return {"tests": [a1, a2], "predictions": []}, {"tests": [b1, b2, b3], "predictions": []}


def h25cd():
    """H25c yhteinen korko → asuntohinnat ja H25d ydineuromaat vs. omavaluuttaiset (docs/naytto-rekisteri.md)."""
    import pandas as pd
    path = os.environ.get("GMD_DTA", os.path.join("/tmp", "GMD_2026_09.dta"))
    if not os.path.exists(path):
        urllib.request.urlretrieve(GMD_URL, path)
    d = pd.read_stata(path, columns=["ISO3", "year", "strate", "infl", "rHPI", "ltrate", "rGDP_pc"])
    S = {iso: g.set_index("year") for iso, g in d.groupby("ISO3")}
    NM = {"FIN": "Suomi", "SWE": "Ruotsi", "AUT": "Itävalta", "BEL": "Belgia", "DEU": "Saksa", "ESP": "Espanja", "FRA": "Ranska",
          "GRC": "Kreikka", "IRL": "Irlanti", "ITA": "Italia", "LUX": "Luxemburg", "NLD": "Alankomaat", "PRT": "Portugali"}
    EURO12 = ["AUT", "BEL", "DEU", "ESP", "FRA", "GRC", "IRL", "ITA", "LUX", "NLD", "PRT", "FIN"]
    rng = np.random.default_rng(1)
    rr = lambda c: float(np.mean([S[c]["strate"][y] - S[c]["infl"][y] for y in range(1999, 2008)]))
    hp = lambda c: math.log(S[c]["rHPI"][2007] / S[c]["rHPI"][1998])
    pc = lambda v: round((math.exp(v) - 1) * 100, 1)
    def rk(v):
        o = np.argsort(v, kind="stable"); r_ = np.empty(len(v)); r_[o] = np.arange(len(v)); return r_
    X, Y = np.array([rr(c) for c in EURO12]), np.array([hp(c) for c in EURO12])
    rx, ry = rk(X), rk(Y)
    rho = float(np.corrcoef(rx, ry)[0, 1])
    p1 = float(np.mean(np.array([np.corrcoef(rx, rng.permutation(ry))[0, 1] for _ in range(10000)]) <= rho))
    c1r = "tukee" if rho < 0 and p1 < 0.05 else "kumoaa" if rho >= 0 else "ei-ratkea"
    fr, sr, fh, sh = rr("FIN"), rr("SWE"), hp("FIN"), hp("SWE")
    c2r = "ei-ratkea" if fr >= sr else "tukee" if fh > sh else "kumoaa"
    pts = [{"iso": c, "name": NM[c], "rr": round(rr(c), 2), "hp": pc(hp(c))} for c in EURO12]
    c1 = {"id": "annos", "design": "annos", "result": c1r, "date": str(date.today()),
          "summary": f"12 euromaata: reaalikorko 1999–2007 vs. asuntojen reaalihinnan muutos 1998 → 2007, rho = {rho:.2f} (permutaatio-p = {p1:.4f})",
          "detail": {"rho": round(rho, 3), "p": round(p1, 4), "points": pts}}
    c2 = {"id": "ruotsi", "design": "tasmallisyys", "result": c2r, "date": str(date.today()),
          "summary": f"Reaalikorko 1999–2007: Suomi {fr:.2f} %, Ruotsi {sr:.2f} %; asuntojen reaalihinnat 1998 → 2007: Suomi {pc(fh):+.0f} %, Ruotsi {pc(sh):+.0f} %",
          "detail": {"finRate": round(fr, 2), "sweRate": round(sr, 2), "finHp": pc(fh), "sweHp": pc(sh)}}
    # H25d
    EURO = ["AUT", "BEL", "DEU", "ESP", "FRA", "GRC", "IRL", "ITA", "LUX", "NLD", "PRT"]
    FLOAT = ["AUS", "CAN", "CHE", "GBR", "ISL", "JPN", "NOR", "NZL", "SWE", "USA"]
    maxspread = {c: max(S[c]["ltrate"][y] - S["DEU"]["ltrate"][y] for y in range(2010, 2013)) for c in EURO + ["FIN"]}
    core = [c for c in EURO if c == "DEU" or maxspread[c] <= 1.5]
    crisis = [c for c in EURO if c not in core]
    gdp = {c: math.log(S[c]["rGDP_pc"][2015] / S[c]["rGDP_pc"][2007]) for c in EURO + FLOAT + ["FIN"]}
    diff = float(np.median([gdp[c] for c in FLOAT]) - np.median([gdp[c] for c in core]))
    pool = [gdp[c] for c in core + FLOAT]; k = len(core)
    draws = []
    for _ in range(10000):
        q = rng.permutation(pool); draws.append(np.median(q[k:]) - np.median(q[:k]))
    p2 = float(np.mean(np.array(draws) >= diff))
    d1r = "tukee" if diff > 0 and p2 < 0.05 else "kumoaa" if diff <= 0 else "ei-ratkea"
    med = lambda g: pc(float(np.median([gdp[c] for c in g])))
    names = lambda g: ", ".join(NM.get(c, c) for c in g)
    d1 = {"id": "ydinmaat", "design": "luonnollinen", "result": d1r, "date": str(date.today()),
          "summary": f"BKT asukasta kohden 2007 → 2015: ydineuromaat ({names(core)}) mediaani {med(core):+.1f} %, omavaluuttaiset {med(FLOAT):+.1f} % (p = {p2:.4f}); velkakriisimaat {med(crisis):+.1f} %, Suomi {pc(gdp['FIN']):+.1f} %",
          "detail": {"core": core, "crisis": crisis, "p": round(p2, 4), "coreMedian": med(core), "floatMedian": med(FLOAT), "crisisMedian": med(crisis),
                     "fin": pc(gdp["FIN"]), "finMaxSpread": round(maxspread["FIN"], 2),
                     "maxSpread": {NM[c]: round(float(v), 2) for c, v in maxspread.items()}, "gdp": {NM.get(c, c): pc(v) for c, v in gdp.items()}}}
    return {"tests": [c1, c2], "predictions": []}, {"tests": [d1], "predictions": []}


def pension_age(c):
    """Alin vanhuuseläkeikä vuosina syntymävuoden mukaan (vuoden 2017 uudistus)."""
    if c <= 1954:
        return 63.0
    if c <= 1961:
        return 63.0 + 0.25 * (c - 1954)
    if c <= 1964:
        return 65.0
    return 65.0 + {1965: 2, 1966: 3, 1967: 4}.get(c, 4) / 12


def fe_ols(rows, key):
    """y ~ x + ikä + vuosi (kiinteät vaikutukset), HC1-keskivirhe. rows: (ikä, vuosi, x, y)."""
    ages, years = sorted({r[0] for r in rows}), sorted({r[1] for r in rows})
    X = np.array([[r[2]] + [1.0] + [float(r[0] == a) for a in ages[1:]] + [float(r[1] == t) for t in years[1:]] for r in rows])
    Y = np.array([r[3] for r in rows])
    XtXi = np.linalg.pinv(X.T @ X)
    beta = XtXi @ X.T @ Y
    e = Y - X @ beta
    n, k = X.shape
    V = XtXi @ (X.T * e ** 2) @ X @ XtXi * n / (n - k)
    se = math.sqrt(V[0, 0])
    p = math.erfc(abs(beta[0] / se) / math.sqrt(2))  # normaaliapproksimaatio (vapausasteita ~100)
    return {"b": round(float(beta[0]), 3), "se": round(se, 3), "p": round(p, 6), "n": n}


def h23():
    """H23 (docs/naytto-rekisteri.md): eläkeiän nosto 2017 → 63–65-vuotiaiden työllisyys (annos, kiinteät vaikutukset)."""
    ages = [f"{a:03d}" for a in range(60, 68)]
    ids, d = px("tyokay/115c.px", [("paaasial_toimin_3_20180101", ["SSS", "11", "24+29"]), ("sukupuoli_9_20180101", ["SSS"]),
                                    ("ikaryhma_10_20180101", ages), ("timeperiod_y", [str(y) for y in range(2005, 2025)])])
    ia, ii, iy = ids.index("paaasial_toimin_3_20180101"), ids.index("ikaryhma_10_20180101"), ids.index("timeperiod_y")
    T = {}
    for k, v in d.items():
        T[(k[ia], int(k[ii]), int(k[iy]))] = v
    clamp = lambda v: min(max(v, 0.0), 1.0)
    dose = lambda a, t: clamp(pension_age(t - a) - a) - clamp(63 - a)
    share = lambda code, a, t: T[(code, a, t)] / T[("SSS", a, t)] * 100
    rows = lambda code, lead, y0, y1: [(a, t, dose(a, t + lead), share(code, a, t)) for a in range(60, 68) for t in range(y0, y1 + 1)]
    emp = fe_ols(rows("11", 0, 2010, 2024), "emp")
    pen = fe_ols(rows("24+29", 0, 2010, 2024), "pen")
    pre = fe_ols(rows("11", 3, 2010, 2017), "pre")
    pre_bad = pre["b"] > 0 and pre["p"] < 0.05
    r1 = "kumoaa" if emp["b"] <= 0 else "tukee" if emp["p"] < 0.05 and not pre_bad else "ei-ratkea"
    r2_ = "kumoaa" if pen["b"] >= 0 else "tukee" if pen["p"] < 0.05 else "ei-ratkea"
    grid = {a: [(t, round(share("11", a, t), 1)) for t in range(2005, 2025)] for a in range(60, 68)}
    doses = {a: [(t, round(dose(a, t), 2)) for t in range(2010, 2025)] for a in range(60, 68)}
    t1 = {"id": "tyolliset", "design": "annos", "result": r1, "date": str(date.today()),
          "summary": f"Työllisten osuus: täysi annos (koko ikäryhmä ei vielä eläkeiässä) b = {emp['b']:+.1f} %-yks. (p {'< 0.0001' if emp['p'] < 0.0001 else '= ' + format(emp['p'], '.4f')}, {emp['n']} ikä–vuosi-solua); esitrenditarkistus b = {pre['b']:+.1f} (p = {pre['p']:.3f})",
          "detail": {**emp, "pre": pre, "employment": grid, "dose": doses}}
    t2 = {"id": "elakelaiset", "design": "tasmallisyys", "result": r2_, "date": str(date.today()),
          "summary": f"Eläkeläisten osuus: täysi annos b = {pen['b']:+.1f} %-yks. (p {'< 0.0001' if pen['p'] < 0.0001 else '= ' + format(pen['p'], '.4f')}, {pen['n']} solua)",
          "detail": pen}
    # E1 (rekisteri 27.11.2026): 64-vuotiaiden työllisyysaste 2025, lukitaan; toteutunut täytetään kun 115c sisältää 2025.
    E = {a: dict(v) for a, v in grid.items()}
    ctrl = lambda t: float(np.mean([E[a][t] - E[a][t - 1] for a in (60, 61, 62)]))
    def one_step(a, t, yrs):
        return E[a][t - 1] + emp["b"] * (dose(a, t) - dose(a, t - 1)) + float(np.mean([ctrl(s) for s in yrs]))
    errs = [E[a][t] - one_step(a, t, range(max(2006, t - 10), t)) for a in range(60, 68) for t in range(2011, 2025)]
    q10, q90 = (float(v) for v in np.quantile(errs, [0.1, 0.9]))
    pt = one_step(64, 2025, range(2015, 2025)) if 2024 in E[64] else None
    actual = None
    try:
        ids2, d2 = px("tyokay/115c.px", [("paaasial_toimin_3_20180101", ["SSS", "11"]), ("sukupuoli_9_20180101", ["SSS"]),
                                         ("ikaryhma_10_20180101", ["064"]), ("timeperiod_y", ["2025"])])
        v2 = {k[ids2.index("paaasial_toimin_3_20180101")]: v for k, v in d2.items()}
        actual = round(v2["11"] / v2["SSS"] * 100, 1)
    except Exception:
        pass
    pred = {"id": "h23-tyollisyys64-2025", "target": "64-vuotiaiden työllisyysaste, %", "year": 2025,
            "point": round(pt, 1), "lo": round(pt + q10, 1), "hi": round(pt + q90, 1), "registered": "2026-11-27",
            "basis": f"Vuoden 2024 arvo {E[64][2024]:.1f} + b {emp['b']:.1f} × annoksen nousu 0.25 + yhteinen trendi; 80 %:n väli {len(errs)} takautuvan ennusteen virheistä. Ilman vaikutusta (b = 0) ennuste olisi {pt - emp['b'] * 0.25:.1f}.",
            "actual": actual}
    return {"tests": [t1, t2], "predictions": [pred]}


def h24():
    """H24 (docs/naytto-rekisteri.md): devalvaatiot 1957–1991 → viennin osuus ja nettovienti (määrät)."""
    ids, d = px("ntp/15ai.px", [("toimiala_79_20180101", ["SSS"]), ("taloustoimi_1_20180101", ["B1GMH", "P6K", "P7R"]),
                                 ("contentscode", ["ntp-CP1860", "ntp-CP1948", "ntp-CP1960", "ntp-CP1975", "ntp-R2015P"]), ("timeperiod_y", "*")])
    it, ic, iy = ids.index("taloustoimi_1_20180101"), ids.index("contentscode"), ids.index("timeperiod_y")
    V = {}
    for k, v in d.items():
        if v:
            V.setdefault((k[it], k[ic]), {})[int(k[iy])] = float(v)
    share = {}
    for code, y0, y1 in (("ntp-CP1948", 1948, 1959), ("ntp-CP1960", 1960, 1974), ("ntp-CP1975", 1975, 2025)):
        for y in range(y0, y1 + 1):
            gcode = "ntp-CP1860" if code == "ntp-CP1948" else code  # BKT 1948–1959 on sarjassa CP1860 (sama yksikkö)
            if y in V.get(("P6K", code), {}) and y in V.get(("B1GMH", gcode), {}):
                share[y] = V[("P6K", code)][y] / V[("B1GMH", gcode)][y]
    ex, im = V[("P6K", "ntp-R2015P")], V[("P7R", "ntp-R2015P")]
    net = {y: math.log(ex[y]) - math.log(im[y]) for y in ex if y in im}
    lsh = {y: math.log(v) for y, v in share.items()}
    rng = np.random.default_rng(1)

    def test(series, events, first):
        ch = lambda t: series[t + 2] - series[t] if t in series and t + 2 in series else None
        obs = [ch(t) for t in events]
        plac = [c for t in range(first, 2024) if (c := ch(t)) is not None and all(t + 2 < e or t > e + 2 for e in events)]
        m = float(np.mean(obs))
        draws = np.array([np.mean(rng.choice(plac, len(events), replace=False)) for _ in range(20000)])
        pct = float(np.mean(draws < m))
        med = float(np.median(plac))
        return {"mean": round(m, 4), "pctChange": round((math.exp(m) - 1) * 100, 1), "percentile": round(pct, 3),
                "placebo": len(plac), "events": {str(t): round((math.exp(o) - 1) * 100, 1) for t, o in zip(events, obs)},
                "aboveMedian": sum(1 for o in obs if o > med), "placeboMedianPct": round((math.exp(med) - 1) * 100, 1)}
    E5, E3 = [1957, 1967, 1977, 1982, 1991], [1977, 1982, 1991]
    a = test(lsh, E5, 1953)
    c = test(net, E3, 1976)
    # Jälkikäteinen herkkyystarkistus (ei rekisteröity): ilman vuotta 1991; lumeikkunat samat kuin päätestissä.
    def without(series, events, all_events, first):
        ch = lambda t: series[t + 2] - series[t] if t in series and t + 2 in series else None
        plac = [cc for t in range(first, 2024) if (cc := ch(t)) is not None and all(t + 2 < e or t > e + 2 for e in all_events)]
        m = float(np.mean([ch(t) for t in events]))
        draws = np.array([np.mean(rng.choice(plac, len(events), replace=False)) for _ in range(20000)])
        return {"pctChange": round((math.exp(m) - 1) * 100, 1), "percentile": round(float(np.mean(draws < m)), 3)}
    a["no1991"] = without(lsh, E5[:-1], E5, 1953)
    c["no1991"] = without(net, E3[:-1], E3, 1976)
    res = lambda x: "tukee" if x["mean"] > 0 and x["percentile"] >= 0.95 else "kumoaa" if x["mean"] <= 0 else "ei-ratkea"
    k = a["aboveMedian"]
    r2_ = "tukee" if k == 5 else "kumoaa" if k <= 2 else "ei-ratkea"
    ev = lambda x: ", ".join(f"{t} {v:+.0f} %" for t, v in x["events"].items())
    t1 = {"id": "osuus", "design": "luonnollinen", "result": res(a), "date": str(date.today()),
          "summary": f"Viennin BKT-osuus kahdessa vuodessa devalvaatiosta: keskimäärin {a['pctChange']:+.1f} % ({ev(a)}); suurempi kuin {a['percentile'] * 100:.0f} %:ssa lumejoukoista ({a['placebo']} lumeikkunaa)",
          "detail": {**a, "share": sorted((y, round(v * 100, 2)) for y, v in share.items())}}
    t2 = {"id": "toisto", "design": "toisto", "result": r2_, "date": str(date.today()),
          "summary": f"{k}/5 devalvaatiota ylitti lumeikkunoiden mediaanin ({a['placeboMedianPct']:+.1f} %)", "detail": {"above": k, "of": 5}}
    t3 = {"id": "maarat", "design": "tasmallisyys", "result": res(c), "date": str(date.today()),
          "summary": f"Viennin määrä suhteessa tuonnin määrään kahdessa vuodessa: keskimäärin {c['pctChange']:+.1f} % ({ev(c)}); suurempi kuin {c['percentile'] * 100:.0f} %:ssa lumejoukoista ({c['placebo']} lumeikkunaa)",
          "detail": c}
    # H24b (rekisteri 27.11.2026): kesto t0 → t0+5 ja kuluminen t0+2 → t0+5.
    def window(series, events, start_off, k, first=1953, last=2020):
        ch = lambda t, a, b: series[t + b] - series[t + a] if t + a in series and t + b in series else None
        obs = [ch(t, start_off, start_off + k) for t in events]
        plac = [c for t in range(first, last + 1) if (c := ch(t, 0, k)) is not None and not any(t <= e <= t + k for e in E5)]
        m = float(np.mean(obs))
        draws = np.array([np.mean(rng.choice(plac, len(events), replace=False)) for _ in range(20000)])
        return {"mean": round(m, 4), "pctChange": round((math.exp(m) - 1) * 100, 1), "percentile": round(float(np.mean(draws < m)), 3),
                "placebo": len(plac), "placeboMedianPct": round((math.exp(float(np.median(plac))) - 1) * 100, 1),
                "events": {str(t): round((math.exp(o) - 1) * 100, 1) for t, o in zip(events, obs)}}
    kd = window(lsh, E5, 0, 5)
    kl = window(lsh, E5, 2, 3)
    kd["no1991"] = {k_: v for k_, v in window(lsh, E5[:-1], 0, 5).items() if k_ in ("pctChange", "percentile")}  # jälkikäteinen, ei rekisteröity
    rk = "tukee" if kd["mean"] > 0 and kd["percentile"] >= 0.95 else "kumoaa" if kd["mean"] <= 0 else "ei-ratkea"
    rl = "tukee" if kl["mean"] >= 0 else "kumoaa" if kl["percentile"] <= 0.05 else "ei-ratkea"
    evs = lambda x: ", ".join(f"{t} {v:+.0f} %" for t, v in x["events"].items())
    b1 = {"id": "kesto", "design": "luonnollinen", "result": rk, "date": str(date.today()),
          "summary": f"Viennin BKT-osuus viidessä vuodessa devalvaatiosta: keskimäärin {kd['pctChange']:+.1f} % ({evs(kd)}); suurempi kuin {kd['percentile'] * 100:.0f} %:ssa lumejoukoista ({kd['placebo']} lumeikkunaa, mediaani {kd['placeboMedianPct']:+.1f} %)",
          "detail": kd}
    b2 = {"id": "kuluminen", "design": "tasmallisyys", "result": rl, "date": str(date.today()),
          "summary": f"Muutos vuodesta t0+2 vuoteen t0+5: keskimäärin {kl['pctChange']:+.1f} % ({evs(kl)}); suurempi kuin {kl['percentile'] * 100:.0f} %:ssa lumejoukoista ({kl['placebo']} lumeikkunaa, mediaani {kl['placeboMedianPct']:+.1f} %)",
          "detail": kl}
    # H24c (rekisteri 27.11.2026): inflaatio ja palkat t0 → t0+3 vs. kuluminen t0+2 → t0+5 (Spearman, tarkka p).
    ids_c, d_c = px("khi/11xp.px", [("timeperiod_y", "*"), ("contentscode", ["khi-pisteluku"])])
    cpi = {int(k[ids_c.index("timeperiod_y")]): v for k, v in d_c.items() if v}
    wage = {}
    for line in open(os.path.join(D, "values.ndjson")):
        k_, y_, g_, v_, kind_ = json.loads(line)
        if k_ == "fi.historical20261026.jst.wage" and v_ is not None:
            wage[int(y_)] = float(v_)
    wear = [lsh[t + 5] - lsh[t + 2] for t in E5]
    import itertools
    def ranks(v):
        o = sorted(range(len(v)), key=lambda i: v[i]); r = [0] * len(v)
        for pos, i in enumerate(o):
            r[i] = pos
        return r
    def spearman(xv, yv):
        rx, ry = ranks(xv), ranks(yv)
        return float(np.corrcoef(rx, ry)[0, 1])
    def rank_test(expo):
        rho = spearman(expo, wear)
        perms = [spearman(expo, [wear[i] for i in pp]) for pp in itertools.permutations(range(len(wear)))]
        p_ = sum(1 for r_ in perms if r_ <= rho + 1e-12) / len(perms)
        res = "tukee" if rho <= -0.9 + 1e-9 else "kumoaa" if rho >= 0 else "ei-ratkea"
        return res, {"rho": round(rho, 2), "p": round(p_, 3), "n": len(E5),
                     "rows": [{"event": t, "exposurePct": round((math.exp(e) - 1) * 100, 1), "wearPct": round((math.exp(w) - 1) * 100, 1)} for t, e, w in zip(E5, expo, wear)]}
    infl = [math.log(cpi[t + 3] / cpi[t]) for t in E5]
    wg = [math.log(wage[t + 3] / wage[t]) for t in E5]
    rc1, dc1 = rank_test(infl)
    rc2, dc2 = rank_test(wg)
    rowtxt = lambda dd: ", ".join(f"{r_['event']} {r_['exposurePct']:.0f} %" for r_ in dd["rows"])
    c1 = {"id": "inflaatio", "design": "annos", "result": rc1, "date": str(date.today()),
          "summary": f"Hintojen nousu kolmessa vuodessa devalvaatiosta ({rowtxt(dc1)}) vs. viennin osuuden kuluminen: rho = {dc1['rho']:.2f} (tarkka p = {dc1['p']:.3f}, n = 5)",
          "detail": dc1}
    c2 = {"id": "palkat", "design": "annos", "result": rc2, "date": str(date.today()),
          "summary": f"Palkkojen nousu kolmessa vuodessa devalvaatiosta ({rowtxt(dc2)}) vs. viennin osuuden kuluminen: rho = {dc2['rho']:.2f} (tarkka p = {dc2['p']:.3f}, n = 5)",
          "detail": dc2}
    # H24d (rekisteri 27.11.2026): reaalinen efektiivinen valuuttakurssi (Global Macro Database 2026_09).
    reer = gmd_series("FIN", "REER")
    ru = lambda xv, yv: rank_test_xy(xv, yv)
    def rank_test_xy(xv, yv):
        rho = spearman(xv, yv)
        perms = [spearman(xv, [yv[i] for i in pp]) for pp in itertools.permutations(range(len(yv)))]
        p_ = sum(1 for r_ in perms if r_ <= rho + 1e-12) / len(perms)
        return ("tukee" if rho <= -0.9 + 1e-9 else "kumoaa" if rho >= 0 else "ei-ratkea"), round(rho, 2), round(p_, 3)
    rw = [math.log(reer[t + 5] / reer[t + 2]) for t in E5]
    rc = [math.log(reer[t + 5] / reer[t - 1]) for t in E5]
    ri = [math.log(reer[t + 1] / reer[t - 1]) for t in E5]
    five = [lsh[t + 5] - lsh[t] for t in E5]
    rd1, rho1, p1 = ru(rw, wear)
    rd2, rho2, p2 = ru(rc, five)
    lc = lead_corr(prewhiten(changes({y: v for y, v in reer.items() if 1950 <= y <= 2020}, True)),
                   prewhiten(changes({y: v for y, v in share.items() if 1950 <= y <= 2020}, True)), lags=(1, 2))
    rd3 = "tukee" if lc["r"] < 0 and lc["p"] < 0.05 else "kumoaa" if lc["r"] >= 0 else "ei-ratkea"
    pc = lambda v: round((math.exp(v) - 1) * 100, 1)
    rows_d = [{"event": t, "impact": pc(a_), "after": pc(b_), "total": pc(c_), "wear": pc(w_), "five": pc(f_)} for t, a_, b_, c_, w_, f_ in zip(E5, ri, rw, rc, wear, five)]
    txt = lambda key: ", ".join(f"{r_['event']} {r_[key]:+.0f} %" for r_ in rows_d)
    d1 = {"id": "kuluminen", "design": "annos", "result": rd1, "date": str(date.today()),
          "summary": f"Reaalisen kurssin vahvistuminen t0+2 → t0+5 ({txt('after')}) vs. viennin osuuden kuluminen: rho = {rho1:.2f} (tarkka p = {p1:.3f}, n = 5)",
          "detail": {"rho": rho1, "p": p1, "rows": rows_d, "reer": sorted((y, round(v, 1)) for y, v in reer.items() if 1950 <= y <= 2020)}}
    d2 = {"id": "kokonais", "design": "annos", "result": rd2, "date": str(date.today()),
          "summary": f"Jäljelle jäänyt reaalinen heikkeneminen t0−1 → t0+5 ({txt('total')}) vs. viennin osuuden muutos t0 → t0+5: rho = {rho2:.2f} (tarkka p = {p2:.3f}, n = 5)",
          "detail": {"rho": rho2, "p": p2}}
    d3 = {"id": "vuosittain", "design": "ajoitus", "result": rd3, "date": str(date.today()),
          "summary": f"Kaikki vuodet 1951–2020: reaalisen kurssin muutos → viennin osuuden muutos r = {r2(lc['r'])} (viive {lc['lag']} v, p = {lc['p']:.3f}, n = {lc['n']})",
          "detail": lc}
    return {"tests": [t1, t2, t3], "predictions": [], "kesto": {"tests": [b1, b2], "predictions": []},
            "kierre": {"tests": [c1, c2], "predictions": []}, "reaali": {"tests": [d1, d2, d3], "predictions": [], "impact": {str(t): pc(v) for t, v in zip(E5, ri)}}}


def h11():
    """H11 (docs/naytto-rekisteri.md): ulkomaan kansalaisten osuus → Suomen kansalaisten työllisyys ja työttömyys."""
    regions = ["MK01", "MK02", "MK04", "MK05", "MK06", "MK07", "MK08", "MK09", "MK10", "MK11", "MK12", "MK13", "MK14", "MK15", "MK16", "MK17", "MK18", "MK19"]
    ids, d = px("tyokay/115f.px", [("alue_28_20250101", regions + ["SSS"]), ("paaasial_toimin_3_20180101", ["SSS", "11", "12"]),
                                  ("kansalaisuus_26_20170101", ["SSS", "246"]), ("sukupuoli_9_20180101", ["SSS"]), ("ikaryhma_10_20180101", ["18-64"]),
                                  ("timeperiod_y", "*")])
    ir, it, ik, iy = (ids.index(x) for x in ("alue_28_20250101", "paaasial_toimin_3_20180101", "kansalaisuus_26_20170101", "timeperiod_y"))
    T = {(k[ir], k[it], k[ik], int(k[iy])): v for k, v in d.items()}
    yrs = sorted({k[3] for k in T})
    share = {r: {y: 100 * (1 - T[(r, "SSS", "246", y)] / T[(r, "SSS", "SSS", y)]) for y in yrs} for r in regions + ["SSS"]}
    emp = {r: {y: 100 * T[(r, "11", "246", y)] / T[(r, "SSS", "246", y)] for y in yrs} for r in regions + ["SSS"]}
    une = {r: {y: 100 * T[(r, "12", "246", y)] / (T[(r, "11", "246", y)] + T[(r, "12", "246", y)]) for y in yrs} for r in regions + ["SSS"]}
    years = [y for y in yrs if y - 1 in yrs]
    b1, n = fe_panel(emp, share, regions, years)
    p1 = perm_p(emp, share, regions, years, b1, -1, 6)
    b2, _ = fe_panel(une, share, regions, years)
    p2 = perm_p(une, share, regions, years, b2, 1, 7)
    r1 = "tukee" if b1 < 0 and p1 < 0.05 else "kumoaa" if b1 >= 0 else "ei-ratkea"
    r2_ = "tukee" if b2 > 0 and p2 < 0.05 else "kumoaa" if b2 <= 0 else "ei-ratkea"
    # Tarkistukset (kirjattu päätestien jälkeen, ennen tarkistusten laskentaa)
    lead_years = [y for y in years if y + 2 in yrs]
    bl, _ = fe_panel(emp, share, regions, lead_years, lag=-2)
    pl = perm_p(emp, share, regions, lead_years, bl, -1 if bl < 0 else 1, 8, R=1000, lag=-2)
    r1_fail = bl * b1 > 0 and pl < 0.05 and abs(bl) >= 0.5 * abs(b1)
    bt, _ = fe_panel(emp, share, regions, years, trends=True)
    pt = perm_p(emp, share, regions, years, bt, -1, 9, R=1000, trends=True)
    r2_fail = not (bt < 0 and pt < 0.05)
    excl = [y for y in years if y not in (2015, 2016, 2017, 2022, 2023, 2024)]
    bx, _ = fe_panel(emp, share, regions, excl)
    px_ = perm_p(emp, share, regions, excl, bx, -1, 10, R=1000)
    checks = {"lead": {"b": round(bl, 4), "p": round(pl, 6), "fails": bool(r1_fail)},
              "trends": {"b": round(bt, 4), "p": round(pt, 6), "fails": bool(r2_fail)},
              "excluded": {"b": round(bx, 4), "p": round(px_, 6), "years": excl}}
    downgraded = r1_fail or r2_fail
    if downgraded:
        if r1 == "tukee":
            r1 = "ei-ratkea"
        if r2_fail is False and r1_fail and r2_ == "tukee":
            r2_ = "ei-ratkea"
        if r1_fail and r2_ == "tukee":
            r2_ = "ei-ratkea"
    t1 = {"id": "annos", "design": "annos", "result": r1, "date": str(date.today()),
          "summary": (f"1 %-yks. suurempi ulkomaan kansalaisten osuuden kasvu kuin muualla → Suomen kansalaisten työllisyysaste {b1:+.2f} %-yks. seuraavana vuonna (p = {p1:.3f}, 18 maakuntaa, {years[0]}–{years[-1]})"
                      + (f". Tarkistukset: osuus kaksi vuotta myöhemmin ennustaa yhtä vahvasti ({bl:+.2f}), ja aluekohtaisten trendien jälkeen kerroin on {bt:+.2f} (p = {pt:.2f})" if downgraded else "")),
          "detail": {"b": round(b1, 4), "p": round(p1, 6), "n": n, "years": [years[0], years[-1]], "checks": checks, "downgraded": downgraded}}
    t2 = {"id": "tyottomyys", "design": "tasmallisyys", "result": r2_, "date": str(date.today()),
          "summary": f"Sama asetelma, Suomen kansalaisten työttömyysaste: {b2:+.2f} %-yks. (p = {p2:.3f})" + (". Merkitty ei ratkea saman ennakkotestin perusteella" if downgraded and r1_fail else ""),
          "detail": {"b": round(b2, 4), "p": round(p2, 4)}}
    span = {r: (round(share[r][yrs[0]], 1), round(share[r][yrs[-1]], 1)) for r in regions + ["SSS"]}
    return {"tests": [t1, t2], "predictions": [], "describe": {"shareSpan": span,
            "national": {"share": sorted((y, round(v, 2)) for y, v in share["SSS"].items()), "emp": sorted((y, round(v, 2)) for y, v in emp["SSS"].items())}}}


def h1_regional():
    ids_t, tf = px("synt/12du.px", [("alue_23_20260101", "*"), ("contentscode", ["tfr"]), ("timeperiod_y", "*")])
    ids_w, pop = px("tyokay/115w.px", [("alue_28_20250101", "*"), ("timeperiod_y", "*"), ("paaasial_toimin_3_20180101", ["11+12", "12"]), ("ikaryhma_10_20180101", ["25-29", "30-34"]),
                                  ("sukupuoli_9_20180101", ["2"])])
    regions = sorted({k[0] for k in tf if k[0].startswith("MK") and k[0] != "MK21"})
    yi = ids_t.index("timeperiod_y")
    tfr = {r: {int(k[yi]): v for k, v in tf.items() if k[0] == r} for r in regions}
    une = {}
    for r in regions:
        u = {}
        for k, v in pop.items():
            if k[0] != r:
                continue
            y = int(k[ids_w.index("timeperiod_y")]); u.setdefault(y, [0, 0])
            u[y][0 if k[ids_w.index("paaasial_toimin_3_20180101")] == "12" else 1] += v
        une[r] = {y: 100 * a / b for y, (a, b) in u.items() if b}
    regions = [r for r in regions if une.get(r)]

    def fe_coef(U, years):
        # kaksisuuntainen kiinteä vaikutus: alue- ja vuosikeskiarvot pois, sitten kulmakerroin
        rows = [(r, t, math.log(tfr[r][t]), U[r][t - 2]) for r in regions for t in years if t in tfr[r] and t - 2 in U[r]]
        a = np.array([[x[2], x[3]] for x in rows])
        ri = [regions.index(x[0]) for x in rows]; ti = [years.index(x[1]) for x in rows]
        for col in (0, 1):
            v = a[:, col].copy()
            for _ in range(20):  # vuorottelevat keskiarvopoistot (tasapainoinen paneeli konvergoi heti)
                for idx, n in ((ri, len(regions)), (ti, len(years))):
                    s = np.bincount(idx, v, n) / np.maximum(np.bincount(idx, None, n), 1)
                    v = v - s[idx]
            a[:, col] = v
        return float((a[:, 0] @ a[:, 1]) / (a[:, 1] @ a[:, 1])), len(rows)

    years = [t for t in range(1992, 2025) if all(t in tfr[r] and t - 2 in une[r] for r in regions)]
    b, n = fe_coef(une, years)
    rng = random.Random(1)
    ge = 0; R = 2000
    for _ in range(R):
        perm = regions[:]; rng.shuffle(perm)
        bb, _ = fe_coef({r: une[p] for r, p in zip(regions, perm)}, years)
        if bb <= b:
            ge += 1
    p = (ge + 1) / (R + 1)
    result = "tukee" if b < 0 and p < 0.05 else "kumoaa" if b >= 0 else "ei-ratkea"
    pct = (math.exp(b) - 1) * 100
    Ylog = {r: {t: math.log(v) for t, v in tfr[r].items()} for r in regions}
    chk, result = panel_checks(Ylog, une, regions, years, b, 2, -1, result, 11)
    pctf = lambda v: f"{(math.exp(v) - 1) * 100:+.2f} %"
    return {"result": result, "b": round(b, 5), "pctPerPoint": round(pct, 2), "p": round(p, 4), "n": n,
            "regions": len(regions), "years": [years[0], years[-1]], "checks": chk,
            "summary": f"1 %-yks. suurempi työttömyysnousu kuin muualla → syntyvyys {pct:+.2f} % kahden vuoden päästä (p = {p:.3f}, {len(regions)} maakuntaa)." + checks_text(chk, pctf)}


# ——— H3: kansanterveystyö 1972 ———

def h3():
    ids, d = px("ksyyt/13u5.px", [("alue_23_20260101", "*"), ("kuolinsyyt_1_20210101", ["00-41", "27-30"]), ("contentscode", ["ksyylkm"]),
                                 ("timeperiod_y", [str(y) for y in range(1969, 1987)])])
    regions = sorted({k[0] for k in d if k[0].startswith("HVA")})
    def ratio(r, years):
        cvd = sum(d.get((r, "27-30", str(y), "ksyylkm"), 0) for y in years)
        allc = sum(d.get((r, "00-41", str(y), "ksyylkm"), 0) for y in years)
        return math.log(cvd / (allc - cvd))
    pre, post = range(1969, 1972), range(1977, 1987)
    did = {r: ratio(r, post) - ratio(r, pre) for r in regions}
    order = sorted(regions, key=lambda r: did[r])
    rank = order.index("HVA14") + 1
    result = "tukee" if rank <= 2 else "kumoaa" if rank > len(regions) / 2 else "ei-ratkea"
    names = {"HVA14": "Pohjois-Karjala", "HVA13": "Pohjois-Savo"}
    t2 = {"id": "annos", "design": "annos", "result": result,
          "summary": f"Pohjois-Karjala sijalla {rank}/{len(regions)} (verenkiertoelinten osuuden lasku); Pohjois-Savo sijalla {order.index('HVA13') + 1}",
          "detail": {"rank": rank, "of": len(regions), "did": {r: round(v, 3) for r, v in did.items()},
                     "pk": round(did["HVA14"], 3), "ps": round(did["HVA13"], 3), "median": round(float(np.median(list(did.values()))), 3)}}
    _, s = px("ksyyt/11ay.px", [("sukupuoli_9_20180101", ["SSS"]), ("kuolinsyyt_1_20210101", ["00-41", "27-30"]),
                               ("contentscode", ["ksyyikat"]), ("timeperiod_y", ["1972", "1982"])])
    g = lambda c, y: s[("SSS", c, str(y), "ksyyikat")]
    cvd = g("27-30", 1982) / g("27-30", 1972) - 1
    other = (g("00-41", 1982) - g("27-30", 1982)) / (g("00-41", 1972) - g("27-30", 1972)) - 1
    ratio_ = cvd / other if other < 0 else float("inf")
    t3res = "tukee" if cvd < 0 and ratio_ >= 1.5 else "kumoaa" if cvd > other else "ei-ratkea"
    t3 = {"id": "tasmallisyys", "design": "tasmallisyys", "result": t3res,
          "summary": f"15–64-v. ikävakioitu kuolleisuus 1972–1982: verenkiertoelinten sairaudet {cvd * 100:+.0f} %, muut taudit {other * 100:+.0f} %",
          "detail": {"cvd": round(cvd, 3), "other": round(other, 3)}}
    mj = json.load(open(os.path.join(ROOT, "src", "data", "mitajos.json")))
    e = next(x for x in mj["events"] if x["id"] == "terveys")
    gap82 = e["gap"][e["years"].index(1982)]
    t1 = {"id": "luonnollinen", "design": "luonnollinen", "result": "tukee" if e["rank"] <= 3 and gap82 > 0 else "ei-ratkea",
          "summary": f"Synteettinen Suomi: ero +{gap82:.1f} v vuonna 1982, Suomi {e['rank']}./{e['n']}",
          "detail": {"rank": e["rank"], "n": e["n"], "gap1982": gap82}, "date": "2026-11-26"}
    return {"tests": [t1, t2, t3], "predictions": []}


def h2():
    p = os.environ.get("H1990_RESULT")
    r = json.load(open(p)) if p and os.path.exists(p) else None
    tests = [
        {"id": "annos", "design": "annos", "result": "kumoaa", "date": "2026-11-25",
         "summary": "Teollisuuden ja rakentamisen osuus 1989 vs. työpaikkojen muutos 1989–93: rho −0,07, p 0,39 (20 maakuntaa)"},
        {"id": "rakenne", "design": "tasmallisyys", "result": "kumoaa", "date": "2026-11-25",
         "summary": "Toimialarakenteen mukainen odotus selitti 28 % alue-eroista, ilman Ahvenanmaata 8 %"},
    ]
    if r:
        tests[0]["detail"] = r
    return {"tests": tests, "predictions": []}


def h26():
    """H26–H26e kasvun menetys ja palautuminen (docs/naytto-rekisteri.md, kirjattu 29.11.2026)."""
    rng = np.random.default_rng(1)
    today = str(date.today())
    NM = {"FI": "Suomi", "SE": "Ruotsi", "DK": "Tanska", "AT": "Itävalta", "DE": "Saksa", "FR": "Ranska", "LU": "Luxemburg", "NL": "Alankomaat"}
    CORE = ["AT", "DE", "FR", "LU", "NL"]
    geos = "&".join(f"geo={c}" for c in NM)
    # ——— H26: kirjanpito ———
    _, vol = eurostat_multi("nama_10_a64", f"{geos}&nace_r2=TOTAL&nace_r2=C26&nace_r2=C17&na_item=B1G&unit=CLV15_MEUR&sinceTimePeriod=2007")
    _, cur = eurostat_multi("nama_10_a64", f"{geos}&nace_r2=TOTAL&nace_r2=C26&nace_r2=C17&na_item=B1G&unit=CP_MEUR&sinceTimePeriod=2007&untilTimePeriod=2007")
    def series(d, c, ind):
        return next((v for k, v in d.items() if c in k and ind in k), {})
    def account(c, end):
        G = series(vol, c, "TOTAL")[end] / series(vol, c, "TOTAL")[2007] - 1
        parts = {}
        for ind in ("C26", "C17"):
            v, n = series(vol, c, ind), series(cur, c, ind)
            if 2007 in v and end in v and 2007 in n:
                parts[ind] = {"share": n[2007] / series(cur, c, "TOTAL")[2007], "g": v[end] / v[2007] - 1}
        S = sum(p["share"] for p in parts.values())
        R = (G - sum(p["share"] * p["g"] for p in parts.values())) / (1 - S)
        return {"G": G, "R": R, "parts": parts}
    acc = {end: {c: account(c, end) for c in NM} for end in (2015, 2019)}
    def verdict(tot, rest):
        if tot >= 0:
            return "ei-ratkea"
        if abs(rest) < 0.5 * abs(tot):
            return "tukee"
        return "kumoaa" if rest <= tot else "ei-ratkea"
    a15 = acc[2015]
    tot_se, rest_se = a15["FI"]["G"] - a15["SE"]["G"], a15["FI"]["R"] - a15["SE"]["R"]
    core_G = float(np.median([a15[c]["G"] for c in CORE])); core_R = float(np.median([a15[c]["R"] for c in CORE]))
    tot_co, rest_co = a15["FI"]["G"] - core_G, a15["FI"]["R"] - core_R
    pp = lambda x: round(x * 100, 1)
    acc_out = {str(end): {NM[c]: {"G": pp(a["G"]), "R": pp(a["R"]), "parts": {k: {"share": pp(v["share"]), "g": pp(v["g"])} for k, v in a["parts"].items()}} for c, a in A.items()} for end, A in acc.items()}
    t26 = [
        {"id": "ruotsi", "design": "tasmallisyys", "result": verdict(tot_se, rest_se), "date": today,
         "summary": f"Arvonlisän kasvu 2007 → 2015: Suomi {pp(a15['FI']['G']):+.1f} %, Ruotsi {pp(a15['SE']['G']):+.1f} % (ero {pp(tot_se):+.1f} %-yks.); ilman elektroniikkaa ja paperia Suomi {pp(a15['FI']['R']):+.1f} %, Ruotsi {pp(a15['SE']['R']):+.1f} % (ero {pp(rest_se):+.1f})",
         "detail": {"total": pp(tot_se), "rest": pp(rest_se), "accounts": acc_out}},
        {"id": "ydinmaat", "design": "toisto", "result": verdict(tot_co, rest_co), "date": today,
         "summary": f"Suomi vs. ydineuromaiden mediaani 2007 → 2015: kokonaisero {pp(tot_co):+.1f} %-yks., ilman elektroniikkaa ja paperia {pp(rest_co):+.1f}",
         "detail": {"total": pp(tot_co), "rest": pp(rest_co), "coreG": pp(core_G), "coreR": pp(core_R)}},
    ]
    # ——— H26b–d: seutukunnat ———
    meta = json.load(urllib.request.urlopen(PX.replace("/StatFin/", "/StatFin/") + "vaerak/11ra.px", timeout=120))
    sks = [x for x in meta["variables"][0]["values"] if x.startswith("SK")]
    names = dict(zip(meta["variables"][0]["values"], meta["variables"][0]["valueTexts"]))
    meta2 = json.load(urllib.request.urlopen(PX + "tyokay/115h.px", timeout=120))
    codes = [v["code"] for v in meta2["variables"]]
    area, ind, yr, sex = codes[0], codes[1], codes[2], codes[3]
    years = ["2007", "2015", "2019", "2024"]
    body = json.dumps({"query": [
        {"code": area, "selection": {"filter": "agg:_Seutukunnat 2026.agg", "values": sks}},
        {"code": ind, "selection": {"filter": "item", "values": ["SSS", "17", "26"]}},
        {"code": yr, "selection": {"filter": "item", "values": years}},
        {"code": sex, "selection": {"filter": "item", "values": ["SSS"]}}], "response": {"format": "json-stat2"}}).encode()
    d = json.load(urllib.request.urlopen(urllib.request.Request(PX + "tyokay/115h.px", data=body, headers={"Content-Type": "application/json"}), timeout=180))
    ids, size = d["id"], d["size"]
    cats = [sorted(d["dimension"][i]["category"]["index"], key=d["dimension"][i]["category"]["index"].get) for i in ids]
    J = {}
    for pos, v in enumerate(d["value"]):
        idx, p = [], pos
        for s_ in reversed(size):
            idx.append(p % s_); p //= s_
        idx.reverse()
        k = {ids[j]: cats[j][idx[j]] for j in range(len(ids))}
        J[(k[area], k[ind], k[yr])] = v or 0
    regs = sorted({k[0] for k in J})
    rows = []
    for r in regs:
        tot = {y: J[(r, "SSS", y)] for y in years}
        ex = {y: J[(r, "17", y)] + J[(r, "26", y)] for y in years}
        if tot["2007"] <= 0:
            continue
        rows.append({"code": r, "name": names.get(r, r).replace(r + " ", ""), "jobs2007": tot["2007"], "exposure": ex["2007"] / tot["2007"],
                     "d0715": math.log(tot["2015"] / tot["2007"]), "other0715": math.log((tot["2015"] - ex["2015"]) / (tot["2007"] - ex["2007"])),
                     "d1519": math.log(tot["2019"] / tot["2015"]), "d1924": math.log(tot["2024"] / tot["2019"])})
    def rk(v):
        o = np.argsort(v, kind="stable"); r_ = np.empty(len(v)); r_[o] = np.arange(len(v)); return r_
    def spear(key):
        x, y = rk(np.array([r["exposure"] for r in rows])), rk(np.array([r[key] for r in rows]))
        rho = float(np.corrcoef(x, y)[0, 1])
        p = float(np.mean(np.array([np.corrcoef(x, rng.permutation(y))[0, 1] for _ in range(10000)]) <= rho))
        return rho, p
    def wls(key):
        x = np.array([r["exposure"] for r in rows]); y = np.array([r[key] for r in rows]); w = np.array([r["jobs2007"] for r in rows], float)
        X = np.column_stack([np.ones_like(x), x]); W = np.diag(w)
        b = np.linalg.solve(X.T @ W @ X, X.T @ W @ y)
        return float(b[1])
    pcl = lambda v: round((math.exp(v) - 1) * 100, 1)
    def dose(tid, key, label):
        rho, p = spear(key)
        res = "tukee" if rho < 0 and p < 0.05 else "kumoaa" if rho >= 0 else "ei-ratkea"
        slope = wls(key)
        return {"id": tid, "design": "annos", "result": res, "date": today,
                "summary": f"{len(rows)} seutukuntaa: elektroniikan ja paperin työpaikkaosuus 2007 vs. {label}, rho = {rho:.2f} (permutaatio-p = {p:.4f}); painotettu kulmakerroin: 10 %-yks. suurempi osuus ≈ {pcl(slope * 0.1):+.1f} %",
                "detail": {"rho": round(rho, 3), "p": round(p, 4), "n": len(rows), "slope10": pcl(slope * 0.1),
                           "points": [{"name": r["name"], "exposure": round(r["exposure"] * 100, 2), "change": pcl(r[key]), "jobs": r["jobs2007"]} for r in rows]}}
    t26b = dose("annos", "d0715", "työpaikkojen muutos 2007 → 2015")
    t26c = dose("annos", "other0715", "muiden työpaikkojen muutos 2007 → 2015")
    t26d = dose("annos", "d1519", "työpaikkojen muutos 2015 → 2019")
    later = spear("d1924")
    top = sorted(rows, key=lambda r: -r["exposure"])[:10]
    t26b["detail"]["top"] = [{"name": r["name"], "exposure": round(r["exposure"] * 100, 1), "d0715": pcl(r["d0715"]), "other0715": pcl(r["other0715"]), "d1519": pcl(r["d1519"]), "d1924": pcl(r["d1924"])} for r in top]
    t26d["detail"]["later"] = {"rho": round(later[0], 3), "p": round(later[1], 4)}
    # ——— H26e: kanava ———
    reer = eurostat_annual("ert_eff_ic_a", f"{geos}&exch_rt=REER_IC37_ULCT&unit=I15")
    exp_ = {k[-1]: v for k, v in eurostat_multi("nama_10_gdp", f"{geos}&na_item=P6&unit=CLV15_MEUR&sinceTimePeriod=2005")[1].items()}
    lc = lambda c: math.log(reer[c][2009] / reer[c][2007])
    fi_c, se_c = lc("FI"), lc("SE")
    e1 = "tukee" if se_c < math.log(0.95) and fi_c > 0 else "kumoaa" if fi_c <= se_c else "ei-ratkea"
    def tau_c(c):
        peak = max(reer[c][y] for y in range(2008, 2015))
        return next((y for y in range(2008, 2025) if y in reer[c] and reer[c][y] <= 0.95 * peak and y > max(range(2008, 2015), key=lambda q: reer[c][q])), None)
    tc = tau_c("FI")
    e2 = "tukee" if tc is None or tc >= 2015 else "kumoaa" if tc <= 2012 else "ei-ratkea"
    tx = next((y for y in range(2009, 2025) if exp_["FI"].get(y, 0) > exp_["FI"][2008]), None)
    e3 = "ei-ratkea" if tc is None or tx is None else "tukee" if tx >= tc else "kumoaa" if tx <= tc - 2 else "ei-ratkea"
    pct = lambda v: round((math.exp(v) - 1) * 100, 1)
    desc = {NM[c]: {"reer": sorted((y, round(v, 1)) for y, v in reer[c].items() if 2005 <= y <= 2024),
                    "exports": sorted((y, round(v / exp_[c][2008] * 100, 1)) for y, v in exp_[c].items() if 2005 <= y <= 2024),
                    "tauC": tau_c(c), "tauX": next((y for y in range(2009, 2025) if exp_[c].get(y, 0) > exp_[c][2008]), None)} for c in NM}
    t26e = [
        {"id": "kurssi", "design": "tasmallisyys", "result": e1, "date": today,
         "summary": f"Kustannuskurssi (yksikkötyökustannuksin) 2007 → 2009: Suomi {pct(fi_c):+.1f} %, Ruotsi {pct(se_c):+.1f} %",
         "detail": {"fin": pct(fi_c), "swe": pct(se_c)}},
        {"id": "viive", "design": "ajoitus", "result": e2, "date": today,
         "summary": f"Suomen kustannuskurssi oli ensimmäisen kerran 5 % alle vuosien 2008–2014 huippunsa vuonna {tc if tc else 'ei vuoteen 2024 mennessä'}",
         "detail": {"tauC": tc}},
        {"id": "vienti", "design": "ajoitus", "result": e3, "date": today,
         "summary": f"Viennin volyymi ylitti vuoden 2008 tason ensimmäisen kerran {tx if tx else 'ei vuoteen 2024 mennessä'}; kustannuskurssin käänne {tc if tc else '–'}",
         "detail": {"tauX": tx, "tauC": tc, "countries": desc}},
    ]
    return ({"tests": t26, "predictions": []}, {"tests": [t26b], "predictions": []}, {"tests": [t26c], "predictions": []},
            {"tests": [t26d], "predictions": []}, {"tests": t26e, "predictions": []})


def h27():
    """H27 ja H27b: missä Suomen muun talouden kasvuero Ruotsiin syntyi (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    SEC = ["TOTAL", "A", "B-E", "F", "G-I", "J", "K", "L", "M_N", "O-Q", "R-U"]
    q = "&".join(f"nace_r2={x}" for x in SEC)
    _, vol = eurostat_multi("nama_10_a10", f"geo=FI&geo=SE&{q}&na_item=B1G&unit=CLV15_MEUR&sinceTimePeriod=2007")
    _, cur = eurostat_multi("nama_10_a10", f"geo=FI&geo=SE&{q}&na_item=B1G&unit=CP_MEUR&sinceTimePeriod=2007&untilTimePeriod=2007")
    _, v64 = eurostat_multi("nama_10_a64", "geo=FI&geo=SE&nace_r2=C17&nace_r2=C26&na_item=B1G&unit=CLV15_MEUR&sinceTimePeriod=2007")
    _, c64 = eurostat_multi("nama_10_a64", "geo=FI&geo=SE&nace_r2=C17&nace_r2=C26&na_item=B1G&unit=CP_MEUR&sinceTimePeriod=2007&untilTimePeriod=2007")
    get = lambda d, c, i: next(v for k, v in d.items() if c in k and i in k)
    GROUPS = {"muu teollisuus ja energia": ["B-E*"], "kotimarkkina-alat": ["F", "G-I", "L", "O-Q", "R-U"], "muut palvelut": ["J", "K", "M_N"], "alkutuotanto": ["A"]}
    LABEL = {"A": "Alkutuotanto", "B-E*": "Muu teollisuus ja energia", "C17": "Paperi", "C26": "Elektroniikka", "F": "Rakentaminen", "G-I": "Kauppa, kuljetus, majoitus",
             "J": "Informaatio ja viestintä", "K": "Rahoitus", "L": "Kiinteistöt", "M_N": "Asiantuntija- ja hallintopalvelut", "O-Q": "Julkinen hallinto, koulutus, terveys", "R-U": "Muut palvelut"}
    def contrib(c, end):
        T07 = get(cur, c, "TOTAL")[2007]
        k = {}
        for i in SEC[1:]:
            k[i] = get(cur, c, i)[2007] / T07 * (get(vol, c, i)[end] / get(vol, c, i)[2007] - 1)
        for i in ("C17", "C26"):
            k[i] = get(c64, c, i)[2007] / T07 * (get(v64, c, i)[end] / get(v64, c, i)[2007] - 1)
        k["B-E*"] = k.pop("B-E") - k["C17"] - k["C26"]
        G = get(vol, c, "TOTAL")[end] / get(vol, c, "TOTAL")[2007] - 1
        return G, k
    out = {}
    for end in (2015, 2019):
        Gf, kf = contrib("FI", end); Gs, ks = contrib("SE", end)
        D = {i: kf[i] - ks[i] for i in kf}
        rest = sum(v for i, v in D.items() if i not in ("C17", "C26"))
        share = {g: sum(D[i] for i in m) / rest for g, m in GROUPS.items()}
        out[end] = {"gap": Gf - Gs, "rest": rest, "resid": (Gf - Gs) - sum(D.values()), "D": D, "share": share, "kf": kf, "ks": ks}
    def verdict(group, end):
        o = out[end]
        if o["rest"] >= 0:
            return "ei-ratkea"
        sh = o["share"][group]
        return "tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"
    pp = lambda x: round(x * 100, 1)
    rows = lambda end: [{"id": i, "label": LABEL[i], "fi": pp(out[end]["kf"][i]), "se": pp(out[end]["ks"][i]), "diff": pp(out[end]["D"][i])} for i in sorted(out[end]["D"], key=lambda i: out[end]["D"][i])]
    def test(group, end, tid, design):
        o = out[end]
        return {"id": tid, "design": design, "result": verdict(group, end), "date": today,
                "summary": f"2007 → {end}: muun talouden ero Ruotsiin {pp(o['rest']):+.1f} %-yks.; siitä {group} {round(o['share'][group] * 100)} % (muu teollisuus ja energia {round(o['share']['muu teollisuus ja energia'] * 100)} %, kotimarkkina-alat {round(o['share']['kotimarkkina-alat'] * 100)} %, muut palvelut {round(o['share']['muut palvelut'] * 100)} %)",
                "detail": {"gap": pp(o["gap"]), "rest": pp(o["rest"]), "resid": pp(o["resid"]), "shares": {g: round(v * 100, 1) for g, v in o["share"].items()}, "rows": rows(end)}}
    a = [test("muu teollisuus ja energia", 2015, "teollisuus", "tasmallisyys"), test("muu teollisuus ja energia", 2019, "toisto", "toisto")]
    b = [test("kotimarkkina-alat", 2015, "kotimarkkinat", "tasmallisyys"), test("kotimarkkina-alat", 2019, "toisto", "toisto")]
    return {"tests": a, "predictions": []}, {"tests": b, "predictions": []}


def io_matrix(dataset, geo, year):
    """Kotimainen panos–tuotostaulukko (DOM, MIO_NAC): lehtitason koodit, A, v, x ja loppukäyttösarakkeet."""
    ids, t = eurostat_multi(dataset, f"geo={geo}&unit=MIO_NAC&stk_flow=DOM&time={year}")
    keys = [i for i in ids if i not in ("time", "freq")]
    ia = next(j for j, i in enumerate(keys) if i.endswith("_ava")); iu = next(j for j, i in enumerate(keys) if i.endswith("_use"))
    cell = {}
    for k, v in t.items():
        cell[(k[ia], k[iu])] = v[year]  # (tarjonta, käyttö)
    strip = lambda c: c[4:] if c.startswith("CPA_") else c
    cols = {c for (_, c) in cell}; rows = {r for (r, _) in cell}
    codes = sorted(c for c in cols if c in rows and c not in ("TOTAL", "CPA_TOTAL") and strip(c)[:1].isalpha() and strip(c)[:1] in "ABCDEFGHIJKLMNOPQRSTU")
    leaf = [c for c in codes if not any(o != c and strip(o).startswith(strip(c)) for o in codes)]
    n = len(leaf)
    Z = np.array([[cell.get((r, c), 0.0) for c in leaf] for r in leaf])
    x = np.array([cell.get(("P1", c), 0.0) for c in leaf]); va = np.array([cell.get(("B1G", c), 0.0) for c in leaf])
    ok = x > 0
    A = np.where(ok[None, :], Z / np.where(ok, x, 1)[None, :], 0.0)
    v = np.where(ok, va / np.where(ok, x, 1), 0.0)
    fd = lambda k: np.array([cell.get((r, k), 0.0) for r in leaf])
    serv = np.array([strip(c)[:1] in "GHIJKLMNOPQRST" for c in leaf], dtype=bool)
    return {"codes": [strip(c) for c in leaf], "A": A, "v": v, "x": x, "va": va, "fd": fd, "serv": serv, "n": n}


def h28():
    """H28 ja H28b: vienti vai kotimainen kysyntä palvelujen kasvueron takana (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    CATS = {"vienti": ["P6"], "kotitaloudet": ["P31_S14", "P31_S15"], "julkinen kulutus": ["P3_S13"], "investoinnit": ["P51G"]}
    IOCOL = {"P6": "P6", "P31_S14": "P3_S14", "P31_S15": "P3_S15", "P3_S13": "P3_S13", "P51G": "P51G"}
    items = [i for v in CATS.values() for i in v]
    q = "&".join(f"na_item={i}" for i in items + ["B1G"])
    _, nat = eurostat_multi("nama_10_gdp", f"geo=FI&geo=SE&unit=CLV15_MNAC&{q}&sinceTimePeriod=2007")
    N = {(k[-1], k[-2]): v for k, v in nat.items()}  # (geo, na_item)
    def mult(io, geo):
        L = np.linalg.inv(np.eye(io["n"]) - io["A"])
        m = {}
        for i in items:
            f = io["fd"](IOCOL[i])
            induced = float((io["v"] * (L @ f))[io["serv"]].sum())
            m[i] = induced / N[(geo, i)][2015]
        return m
    io = {"FI": io_matrix("naio_10_cp1750", "FI", 2015), "SE": io_matrix("naio_10_cp1700", "SE", 2015)}
    M = {g: mult(io[g], g) for g in io}
    M_fi10 = None
    try:
        io10 = io_matrix("naio_10_cp1750", "FI", 2010)
        # 2010 kertoimet suhteutetaan vuoden 2010 loppukäyttöön käyvin hinnoin
        _, natc = eurostat_multi("nama_10_gdp", f"geo=FI&unit=CP_MNAC&{q}&time=2010")
        Nc = {k[-2]: v[2010] for k, v in natc.items()}
        L10 = np.linalg.inv(np.eye(io10["n"]) - io10["A"])
        M_fi10 = {i: float((io10["v"] * (L10 @ io10["fd"](IOCOL[i])))[io10["serv"]].sum()) / Nc[i] for i in items}
    except Exception as e:
        print("H28: vuoden 2010 taulukko ei saatavilla", e)
    def decomp(end, Mfi=None):
        res = {}
        for g in ("FI", "SE"):
            Mg = Mfi if (g == "FI" and Mfi) else M[g]
            base = N[(g, "B1G")][2007]
            res[g] = {c: sum(Mg[i] * (N[(g, i)][end] - N[(g, i)][2007]) for i in its) / base for c, its in CATS.items()}
        diff = {c: res["FI"][c] - res["SE"][c] for c in CATS}
        tot = sum(diff.values())
        return res, diff, tot
    pp = lambda x: round(x * 100, 1)
    def test(end, which, tid, design):
        res, diff, tot = decomp(end)
        exp_sh = diff["vienti"] / tot if tot < 0 else None
        dom_sh = (tot - diff["vienti"]) / tot if tot < 0 else None
        sh = exp_sh if which == "vienti" else dom_sh
        r_ = "ei-ratkea" if sh is None else "tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"
        sens = None
        if M_fi10:
            _, d10, t10 = decomp(end, M_fi10)
            sens = {"total": pp(t10), "exportShare": round(d10["vienti"] / t10 * 100, 1) if t10 < 0 else None}
        return {"id": tid, "design": design, "result": r_, "date": today,
                "summary": f"2007 → {end}: ennustettu palvelujen ero Ruotsiin {pp(tot):+.1f} %-yks.; vienti {pp(diff['vienti']):+.1f} ({round(exp_sh * 100) if exp_sh is not None else '–'} %), kotimainen kysyntä {pp(tot - diff['vienti']):+.1f} ({round(dom_sh * 100) if dom_sh is not None else '–'} %): kotitaloudet {pp(diff['kotitaloudet']):+.1f}, julkinen {pp(diff['julkinen kulutus']):+.1f}, investoinnit {pp(diff['investoinnit']):+.1f}",
                "detail": {"total": pp(tot), "diff": {c: pp(v) for c, v in diff.items()}, "fi": {c: pp(v) for c, v in res["FI"].items()}, "se": {c: pp(v) for c, v in res["SE"].items()},
                           "exportShare": round(exp_sh * 100, 1) if exp_sh is not None else None, "domesticShare": round(dom_sh * 100, 1) if dom_sh is not None else None,
                           "multipliers": {g: {i: round(v, 3) for i, v in M[g].items()} for g in M}, "fi2010": sens,
                           "volumes": {g: {i: round((N[(g, i)][end] / N[(g, i)][2007] - 1) * 100, 1) for i in items} for g in ("FI", "SE")}}}
    a = [test(2015, "vienti", "vienti", "tasmallisyys"), test(2019, "vienti", "toisto", "toisto")]
    b = [test(2015, "koti", "kotimainen", "tasmallisyys"), test(2019, "koti", "toisto", "toisto")]
    # Nokia-tarkistus: J- ja M–N-erot A64-tasolla (kuvaileva)
    subs = ["J58", "J59_J60", "J61", "J62_J63", "M69_M70", "M71", "M72", "M73", "M74_M75", "N77", "N78", "N79", "N80-N82", "J", "M_N", "TOTAL"]
    qs = "&".join(f"nace_r2={x}" for x in subs)
    _, v64 = eurostat_multi("nama_10_a64", f"geo=FI&geo=SE&{qs}&na_item=B1G&unit=CLV15_MNAC&sinceTimePeriod=2007")
    _, c64 = eurostat_multi("nama_10_a64", f"geo=FI&geo=SE&{qs}&na_item=B1G&unit=CP_MNAC&time=2007")
    def g64(d, c, i):
        return next((v for k, v in d.items() if c in k and i in k), None)
    nokia = []
    for i in subs[:-3]:
        row = {"id": i}
        for c in ("FI", "SE"):
            vv, cc, tt = g64(v64, c, i), g64(c64, c, i), g64(c64, c, "TOTAL")
            row[c] = pp(cc[2007] / tt[2007] * (vv[2015] / vv[2007] - 1)) if vv and cc and 2015 in vv and 2007 in vv else None
        row["diff"] = round(row["FI"] - row["SE"], 1) if row["FI"] is not None and row["SE"] is not None else None
        nokia.append(row)
    b[0]["detail"]["nokiaCheck"] = nokia
    return {"tests": a, "predictions": []}, {"tests": b, "predictions": []}


def h29():
    """H29–H29c: miksi kotitalouksien kulutus kasvoi Suomessa hitaasti (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    items = ["P3", "B8G", "B6G", "D1", "B2A3G", "D4", "D62", "D61", "D5", "D7"]
    q = "&".join(f"na_item={i}" for i in items)
    ids, t = eurostat_multi("nasa_10_nf_tr", f"geo=FI&geo=SE&sector=S14_S15&unit=CP_MNAC&{q}&sinceTimePeriod=2007")
    keys = [i for i in ids if i not in ("time", "freq")]
    jd, ji, jg = keys.index("direct"), keys.index("na_item"), keys.index("geo")
    S = {(k[jg], k[ji], k[jd]): v for k, v in t.items()}
    def val(g, i, y, d=None):
        if d:
            return S.get((g, i, d), {}).get(y)
        return next((S[(g, i, dd)][y] for dd in ("RECV", "PAID") if (g, i, dd) in S and y in S[(g, i, dd)]), None)
    _, pd_ = eurostat_multi("nama_10_gdp", "geo=FI&geo=SE&na_item=P31_S14&unit=PD15_NAC&sinceTimePeriod=2007")
    P = {k[-1]: v for k, v in pd_.items()}
    comp = {
        "palkat": lambda g, y: val(g, "D1", y, "RECV"),
        "yrittäjätulo ja toimintaylijäämä": lambda g, y: val(g, "B2A3G", y),
        "omaisuustulot netto": lambda g, y: (val(g, "D4", y, "RECV") or 0) - (val(g, "D4", y, "PAID") or 0),
        "sosiaalietuudet netto": lambda g, y: (val(g, "D62", y, "RECV") or 0) - (val(g, "D62", y, "PAID") or 0),
        "sosiaaliturvamaksut netto": lambda g, y: (val(g, "D61", y, "RECV") or 0) - (val(g, "D61", y, "PAID") or 0),
        "tuloverot": lambda g, y: -(val(g, "D5", y, "PAID") or 0) + (val(g, "D5", y, "RECV") or 0),
        "muut tulonsiirrot netto": lambda g, y: (val(g, "D7", y, "RECV") or 0) - (val(g, "D7", y, "PAID") or 0),
    }
    def cons(g, end):
        C0, C1 = val(g, "P3", 2007), val(g, "P3", end)
        Y0, Y1 = C0 + val(g, "B8G", 2007), C1 + val(g, "B8G", end)
        p0, p1 = P[g][2007], P[g][end]
        return {"dC": math.log(C1 / p1) - math.log(C0 / p0), "dY": math.log(Y1 / p1) - math.log(Y0 / p0), "dS": math.log(C1 / Y1) - math.log(C0 / Y0),
                "save0": 1 - C0 / Y0, "save1": 1 - C1 / Y1}
    def income(g, end):
        p0, p1 = P[g][2007], P[g][end]; B0 = val(g, "B6G", 2007) / p0
        c = {k: (f(g, end) / p1 - f(g, 2007) / p0) / B0 for k, f in comp.items()}
        total = val(g, "B6G", end) / p1 / B0 - 1
        return c, total
    pc = lambda v: round((math.exp(v) - 1) * 100, 1)
    pp = lambda v: round(v * 100, 1)
    res = {}
    for end in (2015, 2019):
        a, b = cons("FI", end), cons("SE", end)
        gC, gY, gS = a["dC"] - b["dC"], a["dY"] - b["dY"], a["dS"] - b["dS"]
        cf, tf = income("FI", end); cs, ts = income("SE", end)
        diff = {k: cf[k] - cs[k] for k in comp}
        res[end] = {"a": a, "b": b, "gC": gC, "gY": gY, "gS": gS, "cf": cf, "cs": cs, "diff": diff, "tf": tf, "ts": ts,
                    "resid": (tf - ts) - sum(diff.values())}
    def v_share(sh):
        return "tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"
    def t_cons(end, which, tid, design):
        r = res[end]
        if r["gC"] >= 0:
            out = "ei-ratkea"; sh = None
        else:
            sh = (r["gY"] if which == "tulot" else r["gS"]) / r["gC"]; out = v_share(sh)
        return {"id": tid, "design": design, "result": out, "date": today,
                "summary": f"2007 → {end}: reaalinen kulutus Suomi {pc(r['a']['dC']):+.1f} %, Ruotsi {pc(r['b']['dC']):+.1f} %; reaalitulot Suomi {pc(r['a']['dY']):+.1f} %, Ruotsi {pc(r['b']['dY']):+.1f} %; säästämisaste Suomi {pp(r['a']['save0']):.1f} → {pp(r['a']['save1']):.1f} %, Ruotsi {pp(r['b']['save0']):.1f} → {pp(r['b']['save1']):.1f} %. Kulutuksen erosta tulot {round(r['gY'] / r['gC'] * 100)} %, säästäminen {round(r['gS'] / r['gC'] * 100)} %",
                "detail": {"gapC": round(r["gC"] * 100, 1), "gapY": round(r["gY"] * 100, 1), "gapS": round(r["gS"] * 100, 1),
                           "incomeShare": round(r["gY"] / r["gC"] * 100, 1), "savingShare": round(r["gS"] / r["gC"] * 100, 1),
                           "fi": {"C": pc(r["a"]["dC"]), "Y": pc(r["a"]["dY"]), "save0": pp(r["a"]["save0"]), "save1": pp(r["a"]["save1"])},
                           "se": {"C": pc(r["b"]["dC"]), "Y": pc(r["b"]["dY"]), "save0": pp(r["b"]["save0"]), "save1": pp(r["b"]["save1"])}}}
    def t_inc(end, tid, design):
        r = res[end]; gap = sum(r["diff"].values())
        sh = r["diff"]["palkat"] / gap if gap < 0 else None
        out = "ei-ratkea" if sh is None else v_share(sh)
        rows = [{"id": k, "label": k[0].upper() + k[1:], "fi": pp(r["cf"][k]), "se": pp(r["cs"][k]), "diff": pp(v)} for k, v in sorted(r["diff"].items(), key=lambda kv: kv[1])]
        return {"id": tid, "design": design, "result": out, "date": today,
                "summary": f"2007 → {end}: reaaliset käytettävissä olevat tulot Suomi {pp(r['tf']):+.1f} %, Ruotsi {pp(r['ts']):+.1f} % (ero {pp(r['tf'] - r['ts']):+.1f} %-yks.); palkkasumma {pp(r['diff']['palkat']):+.1f} ({round(sh * 100) if sh is not None else '–'} % erien erosta), tuloverot {pp(r['diff']['tuloverot']):+.1f}, sosiaalietuudet {pp(r['diff']['sosiaalietuudet netto']):+.1f}, omaisuustulot {pp(r['diff']['omaisuustulot netto']):+.1f}",
                "detail": {"gap": pp(r["tf"] - r["ts"]), "sum": pp(gap), "resid": pp(r["resid"]), "wageShare": round(sh * 100, 1) if sh is not None else None, "rows": rows}}
    h = {"tests": [t_cons(2015, "tulot", "tulot", "tasmallisyys"), t_cons(2019, "tulot", "toisto", "toisto")], "predictions": []}
    hb = {"tests": [t_cons(2015, "saasto", "saastaminen", "tasmallisyys"), t_cons(2019, "saasto", "toisto", "toisto")], "predictions": []}
    hc = {"tests": [t_inc(2015, "palkat", "tasmallisyys"), t_inc(2019, "toisto", "toisto")], "predictions": []}
    # Kuvaileva: palkansaajat ja reaalipalkka, velka / tulot
    _, emp = eurostat_multi("nama_10_pe", "geo=FI&geo=SE&na_item=SAL_DC&unit=THS_PER&sinceTimePeriod=2007")
    E = {k[-1]: v for k, v in emp.items()}
    split = {}
    for g in ("FI", "SE"):
        split[g] = {}
        for end in (2015, 2019):
            n = E[g][end] / E[g][2007] - 1
            w = (val(g, "D1", end, "RECV") / P[g][end] / E[g][end]) / (val(g, "D1", 2007, "RECV") / P[g][2007] / E[g][2007]) - 1
            split[g][str(end)] = {"employees": pp(n), "realWage": pp(w)}
    debt = {}
    try:
        idsb, fb = eurostat_multi("nasa_10_f_bs", "geo=FI&geo=SE&sector=S14_S15&finpos=LIAB&na_item=F4&unit=MIO_NAC&co_nco=NCO&sinceTimePeriod=2005")
        for k, v in fb.items():
            g = k[-1]
            debt[g] = sorted((y, round(v[y] / val(g, "B6G", y) * 100, 1)) for y in v if val(g, "B6G", y))
    except Exception as e:
        print("H29: velkatietoja ei saatu", e)
    hc["tests"][0]["detail"]["split"] = split
    hc["tests"][0]["detail"]["debt"] = debt
    return h, hb, hc


def h30():
    """H30–H30c: reaalipalkan erot osiin (tuottavuus, palkkaosuus, hintakiila, rakenne), docs/naytto-rekisteri.md 29.11.2026."""
    today = str(date.today())
    g2 = "geo=FI&geo=SE&sinceTimePeriod=2007"
    def series(ds, q):
        ids, t = eurostat_multi(ds, f"{g2}&{q}")
        return {k[-1]: v for k, v in t.items()}
    Y = series("nama_10_gdp", "na_item=B1GQ&unit=CLV15_MNAC")
    Py = series("nama_10_gdp", "na_item=B1GQ&unit=PD15_NAC")
    Yn = series("nama_10_gdp", "na_item=B1GQ&unit=CP_MNAC")
    D1 = series("nama_10_gdp", "na_item=D1&unit=CP_MNAC")
    Pc = series("nama_10_gdp", "na_item=P31_S14&unit=PD15_NAC")
    Px = series("nama_10_gdp", "na_item=P6&unit=PD15_NAC")
    Pm = series("nama_10_gdp", "na_item=P7&unit=PD15_NAC")
    E = series("nama_10_pe", "na_item=EMP_DC&unit=THS_PER")
    Sal = series("nama_10_pe", "na_item=SAL_DC&unit=THS_PER")
    try:
        Hrs = series("nama_10_a10_e", "na_item=EMP_DC&unit=THS_HW&nace_r2=TOTAL")
    except Exception:
        Hrs = {}
    def parts(g, y):
        return {"tuottavuus": math.log(Y[g][y] / E[g][y]), "palkkaosuus": math.log(D1[g][y] / Yn[g][y]),
                "hintakiila": math.log(Py[g][y] / Pc[g][y]), "rakenne": math.log(E[g][y] / Sal[g][y]),
                "W": math.log(D1[g][y] / Sal[g][y] / Pc[g][y])}
    pc = lambda v: round((math.exp(v) - 1) * 100, 1)
    res = {}
    for end in (2015, 2019):
        ch = {g: {k: parts(g, end)[k] - parts(g, 2007)[k] for k in parts(g, 2007)} for g in ("FI", "SE")}
        gap = {k: ch["FI"][k] - ch["SE"][k] for k in ch["FI"]}
        res[end] = {"ch": ch, "gap": gap}
    LBL = {"tuottavuus": "Tuottavuus (BKT / työllinen)", "palkkaosuus": "Palkkojen osuus BKT:sta", "hintakiila": "Hintakiila (BKT-hinnat / kulutushinnat)", "rakenne": "Työllisten rakenne"}
    def test(end, part, tid, design):
        r = res[end]; gw = r["gap"]["W"]
        sh = r["gap"][part] / gw if gw < 0 else None
        out = "ei-ratkea" if sh is None else "tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"
        rows = [{"id": k, "label": LBL[k], "fi": pc(r["ch"]["FI"][k]), "se": pc(r["ch"]["SE"][k]), "diff": round(r["gap"][k] * 100, 1)} for k in sorted(LBL, key=lambda k: r["gap"][k])]
        shares = {k: round(r["gap"][k] / gw * 100, 1) for k in LBL}
        return {"id": tid, "design": design, "result": out, "date": today,
                "summary": f"2007 → {end}: reaalipalkka palkansaajaa kohden Suomi {pc(r['ch']['FI']['W']):+.1f} %, Ruotsi {pc(r['ch']['SE']['W']):+.1f} % (ero {r['gap']['W'] * 100:+.1f} log-%-yks.); tuottavuus {r['gap']['tuottavuus'] * 100:+.1f} ({round(shares['tuottavuus'])} %), palkkaosuus {r['gap']['palkkaosuus'] * 100:+.1f} ({round(shares['palkkaosuus'])} %), hintakiila {r['gap']['hintakiila'] * 100:+.1f} ({round(shares['hintakiila'])} %), rakenne {r['gap']['rakenne'] * 100:+.1f} ({round(shares['rakenne'])} %)",
                "detail": {"gapW": round(gw * 100, 1), "fiW": pc(r["ch"]["FI"]["W"]), "seW": pc(r["ch"]["SE"]["W"]), "shares": shares, "rows": rows}}
    h = {"tests": [test(2015, "tuottavuus", "tuottavuus", "tasmallisyys"), test(2019, "tuottavuus", "toisto", "toisto")], "predictions": []}
    hb = {"tests": [test(2015, "palkkaosuus", "palkkaosuus", "tasmallisyys"), test(2019, "palkkaosuus", "toisto", "toisto")], "predictions": []}
    hc = {"tests": [test(2015, "hintakiila", "hintakiila", "tasmallisyys"), test(2019, "hintakiila", "toisto", "toisto")], "predictions": []}
    tot = {g: {str(end): pc(math.log((Px[g][end] / Pm[g][end]) / (Px[g][2007] / Pm[g][2007]))) for end in (2015, 2019)} for g in ("FI", "SE")}
    hours = {}
    if Hrs:
        hours = {g: {str(end): pc(math.log((Hrs[g][end] / E[g][end]) / (Hrs[g][2007] / E[g][2007]))) for end in (2015, 2019)} for g in ("FI", "SE") if g in Hrs}
    # tuottavuus ilman elektroniikkaa ja paperia (H26:n kirjanpito, arvonlisä): työllisten muutos samana
    _, vol = eurostat_multi("nama_10_a64", "geo=FI&geo=SE&nace_r2=TOTAL&nace_r2=C26&nace_r2=C17&na_item=B1G&unit=CLV15_MNAC&sinceTimePeriod=2007")
    _, cur = eurostat_multi("nama_10_a64", "geo=FI&geo=SE&nace_r2=TOTAL&nace_r2=C26&nace_r2=C17&na_item=B1G&unit=CP_MNAC&time=2007")
    _, emp64 = eurostat_multi("nama_10_a64_e", "geo=FI&geo=SE&nace_r2=TOTAL&nace_r2=C26&nace_r2=C17&na_item=EMP_DC&unit=THS_PER&sinceTimePeriod=2007")
    gget = lambda d, g, i: next(v for k, v in d.items() if g in k and i in k)
    excl = {}
    for g in ("FI", "SE"):
        excl[g] = {}
        for end in (2015, 2019):
            T07 = gget(cur, g, "TOTAL")[2007]
            sh = {i: gget(cur, g, i)[2007] / T07 for i in ("C26", "C17")}
            gr = {i: gget(vol, g, i)[end] / gget(vol, g, i)[2007] - 1 for i in ("C26", "C17")}
            G = gget(vol, g, "TOTAL")[end] / gget(vol, g, "TOTAL")[2007] - 1
            R = (G - sum(sh[i] * gr[i] for i in sh)) / (1 - sum(sh.values()))
            e0 = gget(emp64, g, "TOTAL")[2007] - gget(emp64, g, "C26")[2007] - gget(emp64, g, "C17")[2007]
            e1 = gget(emp64, g, "TOTAL")[end] - gget(emp64, g, "C26")[end] - gget(emp64, g, "C17")[end]
            excl[g][str(end)] = {"all": pc(math.log((1 + G) / (gget(emp64, g, "TOTAL")[end] / gget(emp64, g, "TOTAL")[2007]))), "excl": pc(math.log((1 + R) / (e1 / e0)))}
    h["tests"][0]["detail"].update({"termsOfTrade": tot, "hoursPerWorker": hours, "productivityExcl": excl})
    return h, hb, hc


def h31():
    """H31–H31c: miksi tuottavuus laski Nokian ja paperin ulkopuolella (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    pc = lambda v: round((math.exp(v) - 1) * 100, 1)
    # ——— H31: kapasiteetin käyttöaste ———
    url = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ei_bsin_q_r2?geo=FI&geo=SE&indic=BS-ICU-PC&s_adj=SA&format=JSON&lang=en"
    d = json.load(urllib.request.urlopen(url, timeout=120))
    geo = {v: k for k, v in d["dimension"]["geo"]["category"]["index"].items()}
    tim = {v: k for k, v in d["dimension"]["time"]["category"]["index"].items()}
    nt = len(tim)
    cu = {}
    for pos, v in d["value"].items():
        p_ = int(pos); cu.setdefault(geo[p_ // nt], {})[tim[p_ % nt]] = float(v)
    avg = lambda g, y0, y1: float(np.mean([v for q, v in cu[g].items() if y0 <= int(q[:4]) <= y1]))
    drop = {g: avg(g, 2012, 2015) - avg(g, 2000, 2007) for g in ("FI", "SE")}
    gap = drop["FI"] - drop["SE"]
    r1 = "tukee" if gap <= -3 else "kumoaa" if gap >= 0 else "ei-ratkea"
    yearly = {g: sorted((y, round(float(np.mean([v for q, v in cu[g].items() if int(q[:4]) == y])), 1)) for y in sorted({int(q[:4]) for q in cu[g]}) if 2000 <= y <= 2024 and sum(1 for q in cu[g] if int(q[:4]) == y) == 4) for g in ("FI", "SE")}
    h = {"tests": [{"id": "kayttoaste", "design": "tasmallisyys", "result": r1, "date": today,
                    "summary": f"Teollisuuden kapasiteetin käyttöaste, keskiarvo 2012–2015 miinus 2000–2007: Suomi {drop['FI']:+.1f} %-yks. ({avg('FI', 2000, 2007):.1f} → {avg('FI', 2012, 2015):.1f} %), Ruotsi {drop['SE']:+.1f} ({avg('SE', 2000, 2007):.1f} → {avg('SE', 2012, 2015):.1f} %); ero {gap:+.1f}",
                    "detail": {"fi": round(drop["FI"], 1), "se": round(drop["SE"], 1), "gap": round(gap, 1), "yearly": yearly,
                               "levels": {g: [round(avg(g, 2000, 2007), 1), round(avg(g, 2012, 2015), 1)] for g in ("FI", "SE")}}}], "predictions": []}
    # ——— yhteiset: arvonlisä, työlliset ja pääoma ilman C17:ää ja C26:ta ———
    _, v64 = eurostat_multi("nama_10_a64", "geo=FI&geo=SE&nace_r2=TOTAL&nace_r2=C26&nace_r2=C17&na_item=B1G&unit=CLV15_MNAC&sinceTimePeriod=2007")
    _, c64 = eurostat_multi("nama_10_a64", "geo=FI&geo=SE&nace_r2=TOTAL&nace_r2=C26&nace_r2=C17&na_item=B1G&unit=CP_MNAC&sinceTimePeriod=2007")
    _, e64 = eurostat_multi("nama_10_a64_e", "geo=FI&geo=SE&nace_r2=TOTAL&nace_r2=C26&nace_r2=C17&na_item=EMP_DC&unit=THS_PER&sinceTimePeriod=2007")
    _, kst = eurostat_multi("nama_10_nfa_st", "geo=FI&geo=SE&asset10=N11N&unit=CLV15_MNAC&nace_r2=TOTAL&nace_r2=C26&nace_r2=C17&sinceTimePeriod=2007")
    _, d1 = eurostat_multi("nama_10_gdp", "geo=FI&geo=SE&na_item=D1&unit=CP_MNAC&sinceTimePeriod=2007")
    gg = lambda dd, g, i: next(v for k, v in dd.items() if g in k and i in k)
    D1 = {k[-1]: v for k, v in d1.items()}
    def rest_growth(g, end):
        T07 = gg(c64, g, "TOTAL")[2007]
        sh = {i: gg(c64, g, i)[2007] / T07 for i in ("C26", "C17")}
        gr = {i: gg(v64, g, i)[end] / gg(v64, g, i)[2007] - 1 for i in sh}
        G = gg(v64, g, "TOTAL")[end] / gg(v64, g, "TOTAL")[2007] - 1
        return (G - sum(sh[i] * gr[i] for i in sh)) / (1 - sum(sh.values()))
    def rest(dd, g, y):
        return gg(dd, g, "TOTAL")[y] - gg(dd, g, "C26")[y] - gg(dd, g, "C17")[y]
    acc = {}
    for end in (2015, 2019):
        acc[end] = {}
        for g in ("FI", "SE"):
            dY = math.log(1 + rest_growth(g, end)); dL = math.log(rest(e64, g, end) / rest(e64, g, 2007)); dK = math.log(rest(kst, g, end) / rest(kst, g, 2007))
            alpha = 1 - float(np.mean([D1[g][y] / gg(c64, g, "TOTAL")[y] for y in (2007, end)]))
            acc[end][g] = {"dP": dY - dL, "deep": alpha * (dK - dL), "tfp": dY - dL - alpha * (dK - dL), "alpha": alpha, "kl": dK - dL}
    def t_cap(end, tid, design):
        a, b = acc[end]["FI"], acc[end]["SE"]
        gP, gD = a["dP"] - b["dP"], a["deep"] - b["deep"]
        sh = gD / gP if gP < 0 else None
        out = "ei-ratkea" if sh is None else "tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"
        rows = [{"id": "deep", "label": "Pääoma työllistä kohden", "fi": round(a["deep"] * 100, 1), "se": round(b["deep"] * 100, 1), "diff": round(gD * 100, 1)},
                {"id": "tfp", "label": "Kokonaistuottavuus", "fi": round(a["tfp"] * 100, 1), "se": round(b["tfp"] * 100, 1), "diff": round((a["tfp"] - b["tfp"]) * 100, 1)}]
        return {"id": tid, "design": design, "result": out, "date": today,
                "summary": f"2007 → {end}, ilman elektroniikkaa ja paperia: tuottavuus Suomi {pc(a['dP']):+.1f} %, Ruotsi {pc(b['dP']):+.1f} % (ero {gP * 100:+.1f} log-%-yks.); pääoma työllistä kohden Suomi {pc(a['kl']):+.1f} %, Ruotsi {pc(b['kl']):+.1f} %; pääoman osuus erosta {round(sh * 100) if sh is not None else '–'} %, kokonaistuottavuuden {round((1 - sh) * 100) if sh is not None else '–'} %",
                "detail": {"gapP": round(gP * 100, 1), "capShare": round(sh * 100, 1) if sh is not None else None, "rows": rows,
                           "fi": {k: round(v * 100, 2) for k, v in a.items()}, "se": {k: round(v * 100, 2) for k, v in b.items()}}}
    hb = {"tests": [t_cap(2015, "paaoma", "tasmallisyys"), t_cap(2019, "toisto", "toisto")], "predictions": []}
    # ——— H31c: shift-share ———
    SEC = ["A", "B-E", "F", "G-I", "J", "K", "L", "M_N", "O-Q", "R-U"]
    q = "&".join(f"nace_r2={x}" for x in SEC)
    _, v10 = eurostat_multi("nama_10_a10", f"geo=FI&geo=SE&{q}&na_item=B1G&unit=CLV15_MNAC&sinceTimePeriod=2007")
    _, e10 = eurostat_multi("nama_10_a10_e", f"geo=FI&geo=SE&{q}&na_item=EMP_DC&unit=THS_PER&sinceTimePeriod=2007")
    def secs(g, y):
        out = {}
        for i in SEC:
            Y, L = gg(v10, g, i)[y], gg(e10, g, i)[y]
            if i == "B-E":
                Y -= gg(v64, g, "C26")[y] + gg(v64, g, "C17")[y]; L -= gg(e64, g, "C26")[y] + gg(e64, g, "C17")[y]
            out[i] = (Y, L)
        return out
    def shift(g, end):
        a, b = secs(g, 2007), secs(g, end)
        L0, L1 = sum(x[1] for x in a.values()), sum(x[1] for x in b.values())
        P0 = sum(x[0] for x in a.values()) / L0; P1 = sum(x[0] for x in b.values()) / L1
        p0 = {i: a[i][0] / a[i][1] for i in SEC}; p1 = {i: b[i][0] / b[i][1] for i in SEC}
        s0 = {i: a[i][1] / L0 for i in SEC}; s1 = {i: b[i][1] / L1 for i in SEC}
        within = sum(s0[i] * (p1[i] - p0[i]) for i in SEC) / P0
        between = sum((s1[i] - s0[i]) * p0[i] for i in SEC) / P0
        inter = sum((s1[i] - s0[i]) * (p1[i] - p0[i]) for i in SEC) / P0
        byind = {i: {"dp": round((p1[i] / p0[i] - 1) * 100, 1), "within": round(s0[i] * (p1[i] - p0[i]) / P0 * 100, 2), "between": round((s1[i] - s0[i]) * p0[i] / P0 * 100, 2)} for i in SEC}
        return {"total": P1 / P0 - 1, "within": within, "between": between, "inter": inter, "byind": byind}
    def t_shift(end, tid, design):
        a, b = shift("FI", end), shift("SE", end)
        gT = a["total"] - b["total"]; gS = (a["between"] + a["inter"]) - (b["between"] + b["inter"]); gW = a["within"] - b["within"]
        sh = gS / gT if gT < 0 else None
        out = "ei-ratkea" if sh is None else "tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"
        pp = lambda v: round(v * 100, 1)
        rows = [{"id": "within", "label": "Toimialojen sisäinen muutos", "fi": pp(a["within"]), "se": pp(b["within"]), "diff": pp(gW)},
                {"id": "shift", "label": "Työn siirtyminen alojen välillä", "fi": pp(a["between"] + a["inter"]), "se": pp(b["between"] + b["inter"]), "diff": pp(gS)}]
        return {"id": tid, "design": design, "result": out, "date": today,
                "summary": f"2007 → {end}, 10 toimialaa ilman elektroniikkaa ja paperia: tuottavuus Suomi {pp(a['total']):+.1f} %, Ruotsi {pp(b['total']):+.1f} %; ero {pp(gT):+.1f} %-yks., siitä toimialojen sisäinen {pp(gW):+.1f} ja siirtymä {pp(gS):+.1f} ({round(sh * 100) if sh is not None else '–'} %)",
                "detail": {"gap": pp(gT), "shiftShare": round(sh * 100, 1) if sh is not None else None, "rows": rows,
                           "byInd": {"FI": a["byind"], "SE": b["byind"]}}}
    hc = {"tests": [t_shift(2015, "siirtyma", "tasmallisyys"), t_shift(2019, "toisto", "toisto")], "predictions": []}
    return h, hb, hc


IO2A64 = {"C10-12": "C10-C12", "C13-15": "C13-C15", "C31_32": "C31_C32", "E37-39": "E37-E39", "J59_60": "J59_J60", "J62_63": "J62_J63",
          "M69_70": "M69_M70", "M74_75": "M74_M75", "N80-82": "N80-N82", "Q87_88": "Q87_Q88", "R90-92": "R90-R92", "D": "D35", "O": "O84", "P": "P85"}


def h32():
    """H32: seurasiko toimialojen tuottavuus niiden kysyntäaltistusta (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    rng = np.random.default_rng(1)
    CATS = {"vienti": ["P6"], "kotitaloudet": ["P31_S14", "P31_S15"], "julkinen": ["P3_S13"], "investoinnit": ["P51G"]}
    IOCOL = {"P6": ["P6"], "kotitaloudet": ["P3_S14", "P3_S15"], "julkinen": ["P3_S13"], "investoinnit": ["P51G"]}
    q = "&".join(f"na_item={i}" for v in CATS.values() for i in v)
    _, nat = eurostat_multi("nama_10_gdp", f"geo=FI&geo=SE&unit=CLV15_MNAC&{q}&sinceTimePeriod=2007")
    N = {(k[-1], k[-2]): v for k, v in nat.items()}
    def g_k(geo, end):
        return {c: sum(N[(geo, i)][end] for i in its) / sum(N[(geo, i)][2007] for i in its) - 1 for c, its in CATS.items()}
    EXCL = {"C26", "C17", "L68A", "L68B", "O84", "P85", "Q86", "Q87_Q88", "T", "U"}
    io = {"FI": io_matrix("naio_10_cp1750", "FI", 2015), "SE": io_matrix("naio_10_cp1700", "SE", 2015)}
    expo = {}
    for g, m in io.items():
        L = np.linalg.inv(np.eye(m["n"]) - m["A"])
        X = {"vienti": L @ m["fd"]("P6"), "kotitaloudet": L @ (m["fd"]("P3_S14") + m["fd"]("P3_S15")), "julkinen": L @ m["fd"]("P3_S13"), "investoinnit": L @ m["fd"]("P51G")}
        tot = sum(X.values())
        expo[g] = {IO2A64.get(c, c): {k: float(X[k][j] / tot[j]) for k in X} for j, c in enumerate(m["codes"]) if tot[j] > 0}
    _, va = eurostat_multi("nama_10_a64", "geo=FI&geo=SE&na_item=B1G&unit=CLV15_MNAC&sinceTimePeriod=2007")
    _, em = eurostat_multi("nama_10_a64_e", "geo=FI&geo=SE&na_item=EMP_DC&unit=THS_PER&sinceTimePeriod=2007")
    def bykey(d):
        out = {}
        for k, v in d.items():
            geo = k[-1]; code = [x for x in k if x not in ("FI", "SE", "B1G", "EMP_DC", "CLV15_MNAC", "THS_PER")][0]
            out[(geo, code)] = v
        return out
    VA, EM = bykey(va), bykey(em)
    def rows(end):
        R = []
        gk = {g: g_k(g, end) for g in ("FI", "SE")}
        for code in sorted(set(expo["FI"]) & set(expo["SE"])):
            if code in EXCL:
                continue
            ok = all((g, code) in VA and (g, code) in EM and all(y in VA[(g, code)] and y in EM[(g, code)] and VA[(g, code)][y] > 0 and EM[(g, code)][y] > 0 for y in (2007, end)) for g in ("FI", "SE"))
            if not ok:
                continue
            r = {"code": code}
            for g in ("FI", "SE"):
                r[g + "D"] = sum(expo[g][code][k] * gk[g][k] for k in CATS)
                r[g + "P"] = math.log(VA[(g, code)][end] / VA[(g, code)][2007]) - math.log(EM[(g, code)][end] / EM[(g, code)][2007])
                r[g + "L"] = EM[(g, code)][2007]
                r[g + "exp"] = expo[g][code]["vienti"]
            R.append(r)
        return R
    def rk(v):
        o = np.argsort(v, kind="stable"); r_ = np.empty(len(v)); r_[o] = np.arange(len(v)); return r_
    def spear(x, y):
        rx, ry = rk(np.array(x)), rk(np.array(y))
        rho = float(np.corrcoef(rx, ry)[0, 1])
        p = float(np.mean(np.array([np.corrcoef(rx, rng.permutation(ry))[0, 1] for _ in range(10000)]) >= rho))
        return rho, p
    verdict = lambda rho, p: "tukee" if rho > 0 and p < 0.05 else "kumoaa" if rho <= 0 else "ei-ratkea"
    pts = lambda R, xk, yk: [{"code": r["code"], "x": round(r[xk] * 100, 1) if isinstance(xk, str) else None, "y": round(r[yk] * 100, 1)} for r in R]
    out = {}
    for end in (2015, 2019):
        R = rows(end)
        fi = spear([r["FID"] for r in R], [r["FIP"] for r in R])
        se = spear([r["SED"] for r in R], [r["SEP"] for r in R])
        dD = [r["FID"] - r["SED"] for r in R]; dP = [r["FIP"] - r["SEP"] for r in R]
        df = spear(dD, dP)
        w = np.array([r["FIL"] for r in R], float); X = np.column_stack([np.ones(len(R)), dD]); W = np.diag(w)
        b = np.linalg.solve(X.T @ W @ X, X.T @ W @ np.array(dP))
        wP = float(np.average(dP, weights=w)); wD = float(np.average(dD, weights=w))
        out[end] = {"R": R, "fi": fi, "se": se, "df": df, "slope": float(b[1]), "wGap": wP, "pred": float(b[1]) * wD, "wD": wD}
    def test(end, tid, design, which):
        o = out[end]; rho, p = o[which]
        lab = {"fi": "Suomen toimialat", "se": "Ruotsin toimialat", "df": "erot Suomi − Ruotsi toimialoittain"}[which]
        R = o["R"]
        if which == "fi":
            P = [{"code": r["code"], "x": round(r["FID"] * 100, 1), "y": round(r["FIP"] * 100, 1), "exp": round(r["FIexp"] * 100)} for r in R]
        elif which == "se":
            P = [{"code": r["code"], "x": round(r["SED"] * 100, 1), "y": round(r["SEP"] * 100, 1), "exp": round(r["SEexp"] * 100)} for r in R]
        else:
            P = [{"code": r["code"], "x": round((r["FID"] - r["SED"]) * 100, 1), "y": round((r["FIP"] - r["SEP"]) * 100, 1)} for r in R]
        det = {"rho": round(rho, 3), "p": round(p, 4), "n": len(R), "points": P}
        if which == "df":
            det.update({"slope": round(o["slope"], 2), "wGap": round(o["wGap"] * 100, 1), "wD": round(o["wD"] * 100, 1), "pred": round(o["pred"] * 100, 1),
                        "predShare": round(o["pred"] / o["wGap"] * 100, 1) if o["wGap"] != 0 else None})
        return {"id": tid, "design": design, "result": verdict(rho, p), "date": today,
                "summary": f"2007 → {end}, {lab} ({len(R)}): kysyntäaltistus vs. tuottavuuden muutos, rho = {rho:.2f} (permutaatio-p = {p:.4f})" + ((f"; painotettu kulmakerroin {o['slope']:.2f}, altistusero ennustaa {round(o['pred'] / o['wGap'] * 100)} % toimialojen tuottavuuserosta ({o['wGap'] * 100:+.1f} log-%-yks.)" if o["slope"] > 0 else f"; painotettu kulmakerroin {o['slope']:.2f} on väärän suuntainen, joten altistusero ei ennusta toimialojen tuottavuuseroa ({o['wGap'] * 100:+.1f} log-%-yks.)") if which == "df" else ""),
                "detail": det}
    tests = [test(2015, "suomi", "annos", "fi"), test(2015, "ruotsi", "toisto", "se"), test(2015, "erot", "annos", "df")]
    later = {k: {"rho": round(out[2019][k][0], 3), "p": round(out[2019][k][1], 4)} for k in ("fi", "se", "df")}
    later["predShare"] = round(out[2019]["pred"] / out[2019]["wGap"] * 100, 1)
    tests[2]["detail"]["y2019"] = later
    tests[0]["detail"]["growth"] = {g: {k: round(v * 100, 1) for k, v in g_k(g, 2015).items()} for g in ("FI", "SE")}
    return {"tests": tests, "predictions": []}


def h33(h32res):
    """H33 ja H33b: suhteelliset hinnat ja toimialojen tuottavuus (docs/naytto-rekisteri.md, 29.11.2026). Toimialat ja vientiosuudet H32:sta."""
    today = str(date.today())
    rng = np.random.default_rng(1)
    pts = h32res["tests"][0]["detail"]["points"]
    codes = [p["code"] for p in pts]; expo = {p["code"]: p["exp"] for p in pts}
    _, vol = eurostat_multi("nama_10_a64", "geo=FI&geo=SE&na_item=B1G&unit=CLV15_MNAC&sinceTimePeriod=2007")
    _, cur = eurostat_multi("nama_10_a64", "geo=FI&geo=SE&na_item=B1G&unit=CP_MNAC&sinceTimePeriod=2007")
    _, em = eurostat_multi("nama_10_a64_e", "geo=FI&geo=SE&na_item=EMP_DC&unit=THS_PER&sinceTimePeriod=2007")
    _, gd = eurostat_multi("nama_10_gdp", "geo=FI&geo=SE&na_item=B1GQ&unit=PD15_NAC&sinceTimePeriod=2007")
    GD = {k[-1]: v for k, v in gd.items()}
    def bykey(d):
        out = {}
        for k, v in d.items():
            code = [x for x in k if x not in ("FI", "SE", "B1G", "EMP_DC", "CLV15_MNAC", "CP_MNAC", "THS_PER")][0]
            out[(k[-1], code)] = v
        return out
    V, C, E = bykey(vol), bykey(cur), bykey(em)
    def ind(g, c, end):
        r = math.log((C[(g, c)][end] / V[(g, c)][end]) / (C[(g, c)][2007] / V[(g, c)][2007])) - math.log(GD[g][end] / GD[g][2007])
        p = math.log(V[(g, c)][end] / V[(g, c)][2007]) - math.log(E[(g, c)][end] / E[(g, c)][2007])
        return r, p
    def rk(v):
        o = np.argsort(v, kind="stable"); r_ = np.empty(len(v)); r_[o] = np.arange(len(v)); return r_
    def spear(x, y, positive):
        rx, ry = rk(np.array(x)), rk(np.array(y))
        rho = float(np.corrcoef(rx, ry)[0, 1])
        draws = np.array([np.corrcoef(rx, rng.permutation(ry))[0, 1] for _ in range(10000)])
        p = float(np.mean(draws >= rho)) if positive else float(np.mean(draws <= rho))
        return rho, p
    res = {}
    for end in (2015, 2019):
        R = []
        for c in codes:
            try:
                rf, pf = ind("FI", c, end); rs, ps = ind("SE", c, end)
            except (KeyError, ValueError, ZeroDivisionError):
                continue
            R.append({"code": c, "rf": rf, "pf": pf, "rs": rs, "ps": ps, "L": E[("FI", c)][2007], "exp": expo[c]})
        ex = [r for r in R if r["exp"] >= 50]
        w = np.array([r["L"] for r in ex], float)
        agg = {k: float(np.average([r[k] for r in ex], weights=w)) for k in ("rf", "rs", "pf", "ps")}
        res[end] = {"R": R, "ex": ex, "agg": agg}
    pp = lambda v: round(v * 100, 1)
    def build(positive):
        R = res[2015]["R"]; agg = res[2015]["agg"]
        t1 = spear([r["rf"] for r in R], [r["pf"] for r in R], positive)
        t2 = spear([r["rf"] - r["rs"] for r in R], [r["pf"] - r["ps"] for r in R], positive)
        gap = agg["rf"] - agg["rs"]
        def v(rho, p):
            if positive:
                return "tukee" if rho > 0 and p < 0.05 else "kumoaa" if rho <= 0 else "ei-ratkea"
            return "tukee" if rho < 0 and p < 0.05 else "kumoaa" if rho >= 0 else "ei-ratkea"
        t3r = ("tukee" if gap < 0 else "kumoaa") if positive else ("tukee" if gap > 0 else "kumoaa")
        P1 = [{"code": r["code"], "x": pp(r["rf"]), "y": pp(r["pf"])} for r in R]
        P2 = [{"code": r["code"], "x": pp(r["rf"] - r["rs"]), "y": pp(r["pf"] - r["ps"])} for r in R]
        ag = {end: {"priceFI": pp(res[end]["agg"]["rf"]), "priceSE": pp(res[end]["agg"]["rs"]), "prodFI": pp(res[end]["agg"]["pf"]), "prodSE": pp(res[end]["agg"]["ps"]),
                    "valueFI": pp(res[end]["agg"]["rf"] + res[end]["agg"]["pf"]), "valueSE": pp(res[end]["agg"]["rs"] + res[end]["agg"]["ps"])} for end in (2015, 2019)}
        return {"tests": [
            {"id": "suomi", "design": "annos", "result": v(*t1), "date": today,
             "summary": f"2007 → 2015, Suomen toimialat ({len(R)}): suhteellisen hinnan muutos vs. tuottavuuden muutos, rho = {t1[0]:.2f} (permutaatio-p = {t1[1]:.4f})",
             "detail": {"rho": round(t1[0], 3), "p": round(t1[1], 4), "n": len(R), "points": P1}},
            {"id": "erot", "design": "annos", "result": v(*t2), "date": today,
             "summary": f"2007 → 2015, erot Suomi − Ruotsi toimialoittain ({len(R)}): rho = {t2[0]:.2f} (permutaatio-p = {t2[1]:.4f})",
             "detail": {"rho": round(t2[0], 3), "p": round(t2[1], 4), "n": len(R), "points": P2}},
            {"id": "vientialat", "design": "tasmallisyys", "result": t3r, "date": today,
             "summary": f"Vientialat ({len(res[2015]['ex'])}), painotettu 2007 → 2015: suhteellinen hinta Suomi {pp(agg['rf']):+.1f}, Ruotsi {pp(agg['rs']):+.1f} log-%-yks. (ero {pp(gap):+.1f}); volyymituottavuus Suomi {pp(agg['pf']):+.1f}, Ruotsi {pp(agg['ps']):+.1f}",
             "detail": {"gap": pp(gap), "nExport": len(res[2015]["ex"]), "aggregates": ag, "exportCodes": [r["code"] for r in res[2015]["ex"]]}}], "predictions": []}
    return build(True), build(False)


def h34(h33res, codes=None, posthoc=True):
    """H34: kruunun osuus vientialojen hintaerosta (docs/naytto-rekisteri.md, 29.11.2026). Vientialat H33:sta."""
    today = str(date.today())
    codes = codes or h33res["tests"][2]["detail"]["exportCodes"]
    G = ("FI", "SE", "DK")
    geos = "&".join(f"geo={g}" for g in G)
    q = "&".join(f"nace_r2={c}" for c in codes)
    _, vol = eurostat_multi("nama_10_a64", f"{geos}&{q}&na_item=B1G&unit=CLV15_MNAC&sinceTimePeriod=2000")
    _, cur = eurostat_multi("nama_10_a64", f"{geos}&{q}&na_item=B1G&unit=CP_MNAC&sinceTimePeriod=2000")
    _, gd = eurostat_multi("nama_10_gdp", f"{geos}&na_item=B1GQ&unit=PD15_NAC&sinceTimePeriod=2000")
    GD = {k[-1]: v for k, v in gd.items()}
    neer = eurostat_annual("ert_eff_ic_a", f"{geos}&exch_rt=NEER_IC37&unit=I15")
    def bykey(d):
        return {(k[-1], [x for x in k if x not in G + ("B1G", "CLV15_MNAC", "CP_MNAC")][0]): v for k, v in d.items()}
    V, C = bykey(vol), bykey(cur)
    def series(g):
        out = {2000: 0.0}; lvl = 0.0
        for t in range(2001, 2020):
            ok = [c for c in codes if (g, c) in V and (g, c) in C and all(y in V[(g, c)] and y in C[(g, c)] and V[(g, c)][y] > 0 for y in (t - 1, t))]
            tot = sum(C[(g, c)][t - 1] for c in ok)
            if not ok or tot <= 0:
                return None
            d = sum(C[(g, c)][t - 1] / tot * (math.log((C[(g, c)][t] / V[(g, c)][t]) / (C[(g, c)][t - 1] / V[(g, c)][t - 1])) - math.log(GD[g][t] / GD[g][t - 1])) for c in ok)
            lvl += d; out[t] = lvl
        return out
    S = {g: series(g) for g in G}
    yrs = list(range(2001, 2020))
    x = np.array([math.log(neer["SE"][t] / neer["SE"][t - 1]) for t in yrs]); y = np.array([S["SE"][t] - S["SE"][t - 1] for t in yrs])
    X = np.column_stack([np.ones_like(x), x]); b, *_ = np.linalg.lstsq(X, y, rcond=None)
    resid = y - X @ b; se_b = float(np.sqrt(resid @ resid / (len(y) - 2) / np.sum((x - x.mean()) ** 2)))
    beta = float(b[1])
    ch = lambda g: S[g][2015] - S[g][2007]
    gap = ch("SE") - ch("FI")
    dneer = math.log(neer["SE"][2015] / neer["SE"][2007])
    contrib = beta * dneer
    share = contrib / gap if gap > 0 else None
    t1 = "kumoaa" if beta >= 0 else ("ei-ratkea" if share is None else "tukee" if share >= 0.5 else "kumoaa" if share < 0.25 else "ei-ratkea")
    c0809 = beta * math.log(neer["SE"][2009] / neer["SE"][2007])
    dk = ch("DK") if S["DK"] else None
    t2 = "ei-ratkea" if dk is None else ("tukee" if abs(dk - ch("FI")) < abs(dk - ch("SE")) else "kumoaa")
    pp = lambda v: round(v * 100, 1)
    lines = {g: [[t, round(v * 100, 1)] for t, v in sorted(S[g].items())] for g in G if S[g]}
    nlines = {g: sorted((yy, round(v, 1)) for yy, v in neer[g].items() if 2000 <= yy <= 2024) for g in G}
    tests = [
        {"id": "lapimeno", "design": "tasmallisyys", "result": t1, "date": today,
         "summary": f"Läpimenokerroin (Ruotsi 2001–2019): β = {beta:.2f} (keskivirhe {se_b:.2f}); NEER 2007 → 2015 {pp(dneer):+.1f} %, 2007 → 2009 {pp(math.log(neer['SE'][2009] / neer['SE'][2007])):+.1f} %; kruunun osuus hintaerosta ({pp(gap):.1f} log-%-yks.) {round(share * 100) if share is not None else '–'} %",
         "detail": {"beta": round(beta, 3), "se": round(se_b, 3), "dneer": pp(dneer), "dneer0709": pp(math.log(neer["SE"][2009] / neer["SE"][2007])), "contrib": pp(contrib), "contrib0809": pp(c0809),
                    "gap": pp(gap), "share": round(share * 100, 1) if share is not None else None, "change": {g: pp(ch(g)) for g in G if S[g]}, "series": lines, "neer": nlines}},
        {"id": "tanska", "design": "toisto", "result": t2, "date": today,
         "summary": f"Vientialojen suhteellinen hinta 2007 → 2015: Suomi {pp(ch('FI')):+.1f}, Tanska {pp(dk) if dk is not None else '–':+}, Ruotsi {pp(ch('SE')):+.1f} log-%-yks.",
         "detail": {"fi": pp(ch("FI")), "dk": pp(dk) if dk is not None else None, "se": pp(ch("SE"))}},
    ]
    if posthoc:
        # Jälkikäteinen kuvaileva tarkistus (ei testi): ilman raaka-aine- ja merenkulkualoja
        ph = {}
        for name, drop in (("ilmanBjaC19", ("B", "C19")), ("ilmanBC19H50", ("B", "C19", "H50"))):
            sub = h34(None, [c for c in codes if c not in drop], posthoc=False)["tests"][0]["detail"]
            ph[name] = {"change": sub["change"], "share": sub["share"]}
        tests[0]["detail"]["posthoc"] = ph
    return {"tests": tests, "predictions": []}


def h35():
    """H35: kiinteän ja kelluvan kurssin maat, vientialojen hinnat (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    rng = np.random.default_rng(1)
    IND = ["A02", "C13-C15", "C16", "C22", "C24", "C25", "C27", "C28", "C29", "C30", "H51"]
    FIXED = ["AT", "BE", "DE", "EE", "EL", "ES", "FR", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PT", "SI", "CY", "BG"]
    FLOAT = ["UK", "PL", "CZ", "HU", "RO", "NO", "IS"]
    REF = ["FI", "SE", "DK"]
    ALL = FIXED + FLOAT + REF
    q = "&".join(f"nace_r2={c}" for c in IND)
    def fetch(ds, extra):
        out = {}
        for i in range(0, len(ALL), 10):
            geos = "&".join(f"geo={g}" for g in ALL[i:i + 10])
            try:
                ids, t = eurostat_multi(ds, f"{geos}&{extra}")
            except Exception as e:
                print("H35: haku epäonnistui", ds, ALL[i:i + 10], e); continue
            keys = [k for k in ids if k not in ("time", "freq")]
            ig = keys.index("geo"); ic = keys.index("nace_r2") if "nace_r2" in keys else None
            for k, v in t.items():
                out[(k[ig], k[ic] if ic is not None else None)] = v
        return out
    V = fetch("nama_10_a64", f"{q}&na_item=B1G&unit=CLV15_MNAC&sinceTimePeriod=2007")
    C = fetch("nama_10_a64", f"{q}&na_item=B1G&unit=CP_MNAC&sinceTimePeriod=2007")
    E = fetch("nama_10_a64_e", f"{q}&na_item=EMP_DC&unit=THS_PER&sinceTimePeriod=2007")
    GD = {g: v for (g, _), v in fetch("nama_10_gdp", "na_item=B1GQ&unit=PD15_NAC&sinceTimePeriod=2007").items()}
    neer = {}
    for i in range(0, len(ALL), 10):
        try:
            neer.update(eurostat_annual("ert_eff_ic_a", "&".join(f"geo={g}" for g in ALL[i:i + 10]) + "&exch_rt=NEER_IC37&unit=I15"))
        except Exception as e:
            print("H35: NEER puuttuu", ALL[i:i + 10], e)
    def full(g, c, end, need_emp=False):
        def ok(d):
            return (g, c) in d and all(y in d[(g, c)] and d[(g, c)][y] > 0 for y in range(2007, end + 1))
        return ok(V) and ok(C) and (not need_emp or ok(E)) and g in GD and all(y in GD[g] for y in range(2007, end + 1))
    def price(g, end):
        inds = [c for c in IND if full(g, c, end)]
        if len(inds) < 6:
            return None, inds
        lvl = 0.0
        for t in range(2008, end + 1):
            tot = sum(C[(g, c)][t - 1] for c in inds)
            lvl += sum(C[(g, c)][t - 1] / tot * (math.log((C[(g, c)][t] / V[(g, c)][t]) / (C[(g, c)][t - 1] / V[(g, c)][t - 1])) - math.log(GD[g][t] / GD[g][t - 1])) for c in inds)
        return lvl, inds
    def value_prod(g, end):
        inds = [c for c in IND if full(g, c, end, True)]
        if len(inds) < 6:
            return None
        w = np.array([E[(g, c)][2007] for c in inds], float)
        r = [math.log((C[(g, c)][end] / V[(g, c)][end]) / (C[(g, c)][2007] / V[(g, c)][2007])) - math.log(GD[g][end] / GD[g][2007]) for c in inds]
        p = [math.log(V[(g, c)][end] / V[(g, c)][2007]) - math.log(E[(g, c)][end] / E[(g, c)][2007]) for c in inds]
        return float(np.average(np.array(r) + np.array(p), weights=w))
    res = {}
    for end in (2015, 2019):
        res[end] = {}
        for g in ALL:
            pr, inds = price(g, end)
            res[end][g] = {"price": pr, "n": len(inds), "value": value_prod(g, end)}
    def group_test(key, end):
        fx = [res[end][g][key] for g in FIXED if res[end][g][key] is not None]
        fl = [res[end][g][key] for g in FLOAT if res[end][g][key] is not None]
        diff = float(np.median(fl) - np.median(fx))
        pool = fx + fl; k = len(fx); draws = []
        for _ in range(10000):
            q_ = rng.permutation(pool); draws.append(np.median(q_[k:]) - np.median(q_[:k]))
        p = float(np.mean(np.array(draws) >= diff))
        return diff, p, len(fx), len(fl), float(np.median(fx)), float(np.median(fl))
    pp = lambda v: None if v is None else round(v * 100, 1)
    d1, p1, nfx, nfl, mfx, mfl = group_test("price", 2015)
    r1 = "tukee" if d1 > 0 and p1 < 0.05 else "kumoaa" if d1 <= 0 else "ei-ratkea"
    tg = [g for g in FIXED + FLOAT if res[2015][g]["price"] is not None and g in neer and 2007 in neer[g] and 2009 in neer[g]]
    x = [math.log(neer[g][2009] / neer[g][2007]) for g in tg]; y = [res[2015][g]["price"] for g in tg]
    def rk(v):
        o = np.argsort(v, kind="stable"); r_ = np.empty(len(v)); r_[o] = np.arange(len(v)); return r_
    rx, ry = rk(np.array(x)), rk(np.array(y)); rho = float(np.corrcoef(rx, ry)[0, 1])
    p2 = float(np.mean(np.array([np.corrcoef(rx, rng.permutation(ry))[0, 1] for _ in range(10000)]) <= rho))
    r2_ = "tukee" if rho < 0 and p2 < 0.05 else "kumoaa" if rho >= 0 else "ei-ratkea"
    d3, p3, n3fx, n3fl, m3fx, m3fl = group_test("value", 2015)
    r3 = "tukee" if d3 > 0 and p3 < 0.05 else "kumoaa" if d3 <= 0 else "ei-ratkea"
    later = group_test("price", 2019)
    countries = {g: {"group": "kiinteä" if g in FIXED else "kelluva" if g in FLOAT else "vertailu", "price": pp(res[2015][g]["price"]), "n": res[2015][g]["n"],
                     "value": pp(res[2015][g]["value"]), "price2019": pp(res[2019][g]["price"]), "neer0709": pp(math.log(neer[g][2009] / neer[g][2007])) if g in neer and 2007 in neer[g] and 2009 in neer[g] else None} for g in ALL}
    tests = [
        {"id": "ryhmat", "design": "toisto", "result": r1, "date": today,
         "summary": f"Vientialojen suhteellinen hinta 2007 → 2015: kelluvat ({nfl}) mediaani {pp(mfl):+.1f}, kiinteät ({nfx}) {pp(mfx):+.1f} log-%-yks.; ero {pp(d1):+.1f} (p = {p1:.4f})",
         "detail": {"diff": pp(d1), "p": round(p1, 4), "nFixed": nfx, "nFloat": nfl, "medFixed": pp(mfx), "medFloat": pp(mfl), "countries": countries,
                    "y2019": {"diff": pp(later[0]), "p": round(later[1], 4), "medFixed": pp(later[4]), "medFloat": pp(later[5])}}},
        {"id": "annos", "design": "annos", "result": r2_, "date": today,
         "summary": f"{len(tg)} maata: valuutan muutos 2007 → 2009 (NEER) vs. vientialojen suhteellinen hinta 2007 → 2015, rho = {rho:.2f} (permutaatio-p = {p2:.4f})",
         "detail": {"rho": round(rho, 3), "p": round(p2, 4), "n": len(tg)}},
        {"id": "arvo", "design": "tasmallisyys", "result": r3, "date": today,
         "summary": f"Vientialojen arvon tuottavuus 2007 → 2015: kelluvat ({n3fl}) mediaani {pp(m3fl):+.1f}, kiinteät ({n3fx}) {pp(m3fx):+.1f} log-%-yks.; ero {pp(d3):+.1f} (p = {p3:.4f})",
         "detail": {"diff": pp(d3), "p": round(p3, 4), "nFixed": n3fx, "nFloat": n3fl, "medFixed": pp(m3fx), "medFloat": pp(m3fl)}},
    ]
    return {"tests": tests, "predictions": []}


def h36():
    """H36–H36c: Suomi vs. Tanska vientialoittain (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    IND = ["A02", "C13-C15", "C16", "C22", "C24", "C25", "C27", "C28", "C29", "C30", "H51"]
    NAMES = {"A02": "Metsätalous", "C13-C15": "Tekstiili ja vaatteet", "C16": "Puutuotteet (sahat)", "C22": "Kumi ja muovi", "C24": "Metallien jalostus",
             "C25": "Metallituotteet", "C27": "Sähkölaitteet", "C28": "Koneet ja laitteet", "C29": "Moottoriajoneuvot", "C30": "Muut kulkuneuvot", "H51": "Ilmaliikenne"}
    q = "&".join(f"nace_r2={c}" for c in IND)
    def get(ds, extra):
        ids, t = eurostat_multi(ds, f"geo=FI&geo=DK&{q}&{extra}")
        keys = [k for k in ids if k not in ("time", "freq")]
        return {(k[keys.index("geo")], k[keys.index("nace_r2")]): v for k, v in t.items()}
    V = get("nama_10_a64", "na_item=B1G&unit=CLV15_MNAC&sinceTimePeriod=2007")
    C = get("nama_10_a64", "na_item=B1G&unit=CP_MNAC&sinceTimePeriod=2007")
    E = get("nama_10_a64_e", "na_item=EMP_DC&unit=THS_PER&sinceTimePeriod=2007")
    try:
        HW = get("nama_10_a64_e", "na_item=EMP_DC&unit=THS_HW&sinceTimePeriod=2007")
    except Exception:
        HW = {}
    _, gd = eurostat_multi("nama_10_gdp", "geo=FI&geo=DK&na_item=B1GQ&unit=PD15_NAC&sinceTimePeriod=2007")
    GD = {k[-1]: v for k, v in gd.items()}
    def ok(g, c, end):
        return all((g, c) in d and all(y in d[(g, c)] and d[(g, c)][y] > 0 for y in (2007, end)) for d in (V, C, E))
    def m(g, c, end):
        r = math.log((C[(g, c)][end] / V[(g, c)][end]) / (C[(g, c)][2007] / V[(g, c)][2007])) - math.log(GD[g][end] / GD[g][2007])
        dy = math.log(V[(g, c)][end] / V[(g, c)][2007]); dl = math.log(E[(g, c)][end] / E[(g, c)][2007])
        h = None
        if (g, c) in HW and all(y in HW[(g, c)] and HW[(g, c)][y] > 0 for y in (2007, end)):
            h = math.log((HW[(g, c)][end] / E[(g, c)][end]) / (HW[(g, c)][2007] / E[(g, c)][2007]))
        return {"r": r, "dy": dy, "dl": dl, "p": dy - dl, "v": r + dy - dl, "hours": h}
    res = {}
    for end in (2015, 2019):
        inds = [c for c in IND if ok("FI", c, end) and ok("DK", c, end)]
        wF = {c: E[("FI", c)][2007] for c in inds}; wD = {c: E[("DK", c)][2007] for c in inds}
        sF, sD = sum(wF.values()), sum(wD.values())
        wF = {c: v / sF for c, v in wF.items()}; wD = {c: v / sD for c, v in wD.items()}
        F = {c: m("FI", c, end) for c in inds}; D = {c: m("DK", c, end) for c in inds}
        gap = sum(wF[c] * F[c]["v"] for c in inds) - sum(wD[c] * D[c]["v"] for c in inds)
        within = sum(wF[c] * (F[c]["v"] - D[c]["v"]) for c in inds)
        comp = sum((wF[c] - wD[c]) * D[c]["v"] for c in inds)
        pgap = sum(wF[c] * (F[c]["p"] - D[c]["p"]) for c in inds)
        lpart = sum(wF[c] * -(F[c]["dl"] - D[c]["dl"]) for c in inds)
        res[end] = {"inds": inds, "wF": wF, "wD": wD, "F": F, "D": D, "gap": gap, "within": within, "comp": comp, "pgap": pgap, "lpart": lpart}
    pp = lambda v: None if v is None else round(v * 100, 1)
    def share_v(sh):
        return "tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"
    def dec(end, part, tid, design):
        r = res[end]
        sh = (r[part] / r["gap"]) if r["gap"] < 0 else None
        return {"id": tid, "design": design, "result": "ei-ratkea" if sh is None else share_v(sh), "date": today,
                "summary": f"2007 → {end}, {len(r['inds'])} vientialaa: arvon tuottavuuden ero Suomi − Tanska {pp(r['gap']):+.1f} log-%-yks.; alojen sisäinen {pp(r['within']):+.1f} ({round(r['within'] / r['gap'] * 100)} %), rakenne {pp(r['comp']):+.1f} ({round(r['comp'] / r['gap'] * 100)} %)",
                "detail": {"gap": pp(r["gap"]), "within": pp(r["within"]), "comp": pp(r["comp"]), "share": round(sh * 100, 1) if sh is not None else None, "n": len(r["inds"])}}
    r15 = res[2015]; inds = r15["inds"]; n = len(inds)
    k = sum(1 for c in inds if r15["F"][c]["v"] < r15["D"][c]["v"])
    pbin = sum(math.comb(n, j) for j in range(k, n + 1)) / 2 ** n
    signr = "tukee" if pbin < 0.05 else "kumoaa" if k <= n // 2 else "ei-ratkea"
    table = [{"code": c, "name": NAMES[c], "wFI": round(r15["wF"][c] * 100, 1), "wDK": round(r15["wD"][c] * 100, 1),
              **{f"{key}{g}": pp(src[c][key]) for g, src in (("FI", r15["F"]), ("DK", r15["D"])) for key in ("r", "p", "v", "dy", "dl", "hours")}} for c in inds]
    lsh = r15["lpart"] / r15["pgap"] if r15["pgap"] < 0 else None
    h36 = {"tests": [dec(2015, "comp", "rakenne", "tasmallisyys"), dec(2019, "comp", "toisto", "toisto")], "predictions": []}
    h36b = {"tests": [dec(2015, "within", "sisainen", "tasmallisyys"),
                      {"id": "merkki", "design": "toisto", "result": signr, "date": today,
                       "summary": f"Suomen arvon tuottavuus jäi Tanskasta {k} alalla {n}:stä 2007 → 2015 (yksisuuntainen binomi-p = {pbin:.3f})",
                       "detail": {"k": k, "n": n, "p": round(pbin, 4), "table": table}}], "predictions": []}
    h36c = {"tests": [{"id": "tyollisyys", "design": "tasmallisyys", "result": "ei-ratkea" if lsh is None else share_v(lsh), "date": today,
                       "summary": f"2007 → 2015, Suomen painoilla: volyymituottavuuden ero Suomi − Tanska {pp(r15['pgap']):+.1f} log-%-yks.; siitä työllisyyden erilainen sopeutuminen {pp(r15['lpart']):+.1f} ({round(lsh * 100) if lsh is not None else '–'} %) ja tuotannon määrä {pp(r15['pgap'] - r15['lpart']):+.1f}",
                       "detail": {"pgap": pp(r15["pgap"]), "lpart": pp(r15["lpart"]), "ypart": pp(r15["pgap"] - r15["lpart"]), "share": round(lsh * 100, 1) if lsh is not None else None}}], "predictions": []}
    return h36, h36b, h36c


def h37():
    """H37 ja H37b: lomautukset ja työvoiman sopeutumisen pysyvyys (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    rng = np.random.default_rng(1)
    meta = json.load(urllib.request.urlopen(PX + "tyonv/12tj.px", timeout=120))
    var = {v["code"]: v for v in meta["variables"]}
    codes = [v["code"] for v in meta["variables"]]
    area, occ, kind, month, cont = codes
    occs = [c for c in var[occ]["values"] if c[:2] in ("72", "73", "74", "75", "81", "82") and len(c) == 4]
    months = [m for m in var[month]["values"] if "2009" <= m[:4] <= "2019"]
    tot = {}
    for i in range(0, len(occs), 40):
        _, t = px("tyonv/12tj.px", [(area, ["SSS"]), (occ, occs[i:i + 40]), (kind, ["03", "04"]), (month, months), (cont, ["HAKIJALOPUSSA"])])
        for k, v in t.items():
            kk = dict(zip([area, occ, kind, month, cont], k))
            y = int(kk[month][:4]); w = 1.0 if kk[kind] == "03" else 0.5
            tot.setdefault(y, {}).setdefault(kk[month], 0.0)
            tot[y][kk[month]] += w * v
    fte = {y: float(np.mean(list(m.values()))) for y, m in tot.items() if len(m) == 12}
    def a64(geo, item, unit, code="C"):
        ids, t = eurostat_multi("nama_10_a64_e" if item == "EMP_DC" else "nama_10_a64", f"geo={geo}&nace_r2={code}&na_item={item}&unit={unit}&sinceTimePeriod=2000")
        return next(iter(t.values()))
    EMP = {g: a64(g, "EMP_DC", "THS_PER") for g in ("FI", "SE", "DK")}
    HRS = {g: a64(g, "EMP_DC", "THS_HW") for g in ("FI", "SE", "DK")}
    OUT = {g: a64(g, "B1G", "CLV15_MNAC") for g in ("FI", "SE", "DK")}
    yrs = [y for y in range(2009, 2020) if y in fte]
    rate = [fte[y] / (EMP["FI"][y] * 1000) * 100 for y in yrs]
    hpw = [HRS["FI"][y] / EMP["FI"][y] for y in yrs]
    def rk(v):
        o = np.argsort(v, kind="stable"); r_ = np.empty(len(v)); r_[o] = np.arange(len(v)); return r_
    rx, ry = rk(np.array(rate)), rk(np.array(hpw)); rho = float(np.corrcoef(rx, ry)[0, 1])
    p = float(np.mean(np.array([np.corrcoef(rx, rng.permutation(ry))[0, 1] for _ in range(10000)]) <= rho))
    r1 = "tukee" if rho < 0 and p < 0.05 else "kumoaa" if rho >= 0 else "ei-ratkea"
    h = {"tests": [{"id": "lomautukset", "design": "ajoitus", "result": r1, "date": today,
                    "summary": f"{len(yrs)} vuotta (2009–2019): teollisuuden ammattiryhmien lomautusaste vs. teollisuuden tunnit työllistä kohden, rho = {rho:.2f} (permutaatio-p = {p:.4f}); lomautusaste {min(rate):.1f}–{max(rate):.1f} % työllisistä",
                    "detail": {"rho": round(rho, 3), "p": round(p, 4), "n": len(yrs), "rate": [[y, round(r, 2)] for y, r in zip(yrs, rate)],
                               "hours": [[y, round(v, 1)] for y, v in zip(yrs, hpw)], "fte": [[y, round(fte[y])] for y in yrs]}}], "predictions": []}
    def elastic(g, drop):
        ys = [y for y in range(2001, 2020) if y not in drop]
        x = np.array([math.log(OUT[g][y] / OUT[g][y - 1]) for y in ys])
        e = np.array([math.log(EMP[g][y] / EMP[g][y - 1]) for y in ys])
        hh = np.array([math.log((HRS[g][y] / EMP[g][y]) / (HRS[g][y - 1] / EMP[g][y - 1])) for y in ys])
        X = np.column_stack([np.ones_like(x), x])
        def fit(yv):
            b, *_ = np.linalg.lstsq(X, yv, rcond=None); r_ = yv - X @ b
            se = float(np.sqrt(r_ @ r_ / (len(yv) - 2) / np.sum((x - x.mean()) ** 2)))
            return round(float(b[1]), 3), round(se, 3)
        return {"emp": fit(e), "hours": fit(hh), "n": len(ys)}
    EL = {g: {"normal": elastic(g, (2009, 2010)), "all": elastic(g, ())} for g in ("FI", "SE", "DK")}
    bF, bS, bD = (EL[g]["normal"]["emp"][0] for g in ("FI", "SE", "DK"))
    gF, gS, gD = (EL[g]["normal"]["hours"][0] for g in ("FI", "SE", "DK"))
    t1 = "tukee" if bD > bF and bS > bF else "kumoaa" if bD <= bF else "ei-ratkea"
    t2 = "tukee" if gF > gD and gF > gS else "kumoaa" if gF <= gD else "ei-ratkea"
    fmt = lambda g, k: f"{EL[g]['normal'][k][0]:.2f}"
    hb = {"tests": [
        {"id": "tyollisyysjousto", "design": "tasmallisyys", "result": t1, "date": today,
         "summary": f"Teollisuus 2001–2019 ilman vuosia 2009–2010: työllisyyden jousto tuotokseen Suomi {fmt('FI', 'emp')}, Tanska {fmt('DK', 'emp')}, Ruotsi {fmt('SE', 'emp')}",
         "detail": {"elasticities": EL}},
        {"id": "tuntijousto", "design": "toisto", "result": t2, "date": today,
         "summary": f"Teollisuus 2001–2019 ilman vuosia 2009–2010: tuntien (työllistä kohden) jousto tuotokseen Suomi {fmt('FI', 'hours')}, Tanska {fmt('DK', 'hours')}, Ruotsi {fmt('SE', 'hours')}",
         "detail": {}}], "predictions": []}
    return h, hb


def h38():
    """H38–H38c: teollisuuden työtuntien lasku osiin (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    G = ("FI", "DK", "SE")
    geos = "&".join(f"geo={g}" for g in G)
    def na(unit):
        _, t = eurostat_multi("nama_10_a64_e", f"{geos}&nace_r2=C&na_item=EMP_DC&unit={unit}&sinceTimePeriod=2007")
        return {k[-1]: v for k, v in t.items()}
    HW, PER = na("THS_HW"), na("THS_PER")
    def lfs(ds):
        ids, t = eurostat_multi(ds, f"{geos}&nace_r2=C&wstatus=EMP&age=Y_GE15&sex=T&unit=HR&sinceTimePeriod=2007")
        keys = [k for k in ids if k not in ("time", "freq")]
        return {(k[keys.index("geo")], k[keys.index("worktime")]): v for k, v in t.items()}
    A, U = lfs("lfsa_ewhan2"), lfs("lfsa_ewhun2")
    url = f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/lfsq_epgan2?{geos}&nace_r2=C&age=Y_GE15&sex=T&unit=THS_PER&format=JSON&lang=en"
    d = json.load(urllib.request.urlopen(url, timeout=120))
    ids, size = d["id"], d["size"]
    cats = [{v: k for k, v in d["dimension"][i]["category"]["index"].items()} for i in ids]
    Q = {}
    for pos, v in d["value"].items():
        p_, idx = int(pos), []
        for s_ in reversed(size):
            idx.append(p_ % s_); p_ //= s_
        idx.reverse(); k = {ids[j]: cats[j][idx[j]] for j in range(len(ids))}
        Q.setdefault((k["geo"], k["worktime"], int(k["time"][:4])), []).append(float(v))
    def share(g, y):
        pt, tot = Q.get((g, "PT", y)), Q.get((g, "TOTAL", y))
        return float(np.mean(pt)) / float(np.mean(tot)) if pt and tot and len(pt) == 4 and len(tot) == 4 else None
    def dec(g, y0, y1):
        H0, H1 = HW[g][y0] / PER[g][y0], HW[g][y1] / PER[g][y1]
        a0, a1 = A[(g, "TOTAL")][y0], A[(g, "TOTAL")][y1]
        dlnH = math.log(H1 / H0); dlnA = math.log(a1 / a0); dlnW = dlnH - dlnA
        s0, s1 = share(g, y0), share(g, y1)
        aft0, aft1, apt0 = A[(g, "FT")][y0], A[(g, "FT")][y1], A[(g, "PT")][y0]
        uft0, uft1 = U[(g, "FT")][y0], U[(g, "FT")][y1]
        dA = a1 - a0
        comp = (s1 - s0) * (apt0 - aft0)
        usual = (1 - s0) * (uft1 - uft0)
        gapc = (1 - s0) * ((aft1 - uft1) - (aft0 - uft0))
        rest = dA - comp - usual - gapc
        conv = (lambda x: x / dA * dlnA) if abs(dA) > 1e-9 else (lambda x: 0.0)
        parts = {"poissaoloviikot": dlnW, "osa-aikaistuminen": conv(comp), "kokoaikaisten sopimustunnit": conv(usual), "osaviikon poissaolot ja ylityöt": conv(gapc), "jäännös": conv(rest)}
        return {"dlnH": dlnH, "H0": H0, "H1": H1, "parts": parts, "s0": s0, "s1": s1, "a": [a0, a1], "uft": [uft0, uft1], "aft": [aft0, aft1], "W": [H0 / a0, H1 / a1]}
    R = {(g, y0, y1): dec(g, y0, y1) for g in G for (y0, y1) in ((2011, 2019), (2008, 2015))}
    pp = lambda v: round(v * 100, 2)
    def test(part, y0, y1, tid, design):
        r = R[("FI", y0, y1)]
        sh = r["parts"][part] / r["dlnH"] if r["dlnH"] < 0 else None
        res = "ei-ratkea" if sh is None else "tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"
        rows = [{"id": k, "label": k[0].upper() + k[1:], "fi": 0, "se": 0, "diff": pp(v)} for k, v in sorted(r["parts"].items(), key=lambda kv: kv[1])]
        return {"id": tid, "design": design, "result": res, "date": today,
                "summary": f"Teollisuus {y0} → {y1}: vuositunnit työllistä kohden {r['H0']:.0f} → {r['H1']:.0f} ({pp(r['dlnH']):+.1f} log-%); {part} {pp(r['parts'][part]):+.2f} ({round(sh * 100) if sh is not None else '–'} %)",
                "detail": {"dlnH": pp(r["dlnH"]), "share": round(sh * 100, 1) if sh is not None else None, "rows": rows}}
    out = []
    for part, tid in (("osa-aikaistuminen", "osa-aika"), ("poissaoloviikot", "poissaolot"), ("kokoaikaisten sopimustunnit", "sopimustunnit")):
        out.append({"tests": [test(part, 2011, 2019, tid, "tasmallisyys"), test(part, 2008, 2015, "toisto", "toisto")], "predictions": []})
    desc = {f"{g}_{y0}_{y1}": {"dlnH": pp(r["dlnH"]), "H": [round(r["H0"]), round(r["H1"])], "parts": {k: pp(v) for k, v in r["parts"].items()},
                               "ptShare": [round(r["s0"] * 100, 1), round(r["s1"] * 100, 1)], "actual": [round(x, 1) for x in r["a"]], "usualFT": [round(x, 1) for x in r["uft"]],
                               "actualFT": [round(x, 1) for x in r["aft"]], "weeks": [round(x, 1) for x in r["W"]]} for (g, y0, y1), r in R.items()}
    out[0]["tests"][0]["detail"]["all"] = desc
    return tuple(out)


def h39():
    """H39–H39c: koko viikon poissaolojen syyt (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    G = ("FI", "DK", "SE")
    def quarterly(ds, extra):
        url = f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/{ds}?{'&'.join(f'geo={g}' for g in G)}&{extra}&format=JSON&lang=en"
        d = json.load(urllib.request.urlopen(url, timeout=120))
        ids, size = d["id"], d["size"]
        cats = [{v: k for k, v in d["dimension"][i]["category"]["index"].items()} for i in ids]
        out = {}
        for pos, v in d["value"].items():
            p_, idx = int(pos), []
            for s_ in reversed(size):
                idx.append(p_ % s_); p_ //= s_
            idx.reverse(); k = {ids[j]: cats[j][idx[j]] for j in range(len(ids))}
            out.setdefault((k["geo"], k.get("reason"), int(k["time"][:4])), []).append(float(v))
        return out
    AB = quarterly("lfsi_abs_q_h", "age=Y20-64&sex=T&s_adj=NSA&unit=THS")
    EM = quarterly("lfsq_egan", "age=Y20-64&sex=T&citizen=TOTAL&unit=THS_PER")
    REASONS = {"HOL": "lomat", "ILL_DIS_OWN": "sairaus", "LAYOFF": "lomautukset", "OTH": "muut syyt"}
    def rate(g, r, y):
        a, e = AB.get((g, r, y)), EM.get((g, None, y))
        return float(np.mean(a)) / float(np.mean(e)) * 100 if a and e and len(a) == 4 and len(e) == 4 else None
    series = {g: {REASONS.get(r, "yhteensä"): sorted([y, round(rate(g, r, y), 2)] for y in range(2006, 2021) if rate(g, r, y) is not None) for r in list(REASONS) + ["TOTAL"]} for g in G}
    def dec(g, y0, y1):
        tot = rate(g, "TOTAL", y1) - rate(g, "TOTAL", y0)
        parts = {REASONS[r]: rate(g, r, y1) - rate(g, r, y0) for r in REASONS}
        return tot, parts
    R = {(g, y0, y1): dec(g, y0, y1) for g in G for (y0, y1) in ((2011, 2019), (2008, 2015))}
    def test(reason, y0, y1, tid, design):
        tot, parts = R[("FI", y0, y1)]
        sh = parts[reason] / tot if tot > 0 else None
        res = "ei-ratkea" if sh is None else "tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"
        rows = [{"id": k, "label": k[0].upper() + k[1:], "fi": 0, "se": 0, "diff": round(v, 2)} for k, v in sorted(parts.items(), key=lambda kv: kv[1])]
        return {"id": tid, "design": design, "result": res, "date": today,
                "summary": f"Kaikki työlliset 20–64 v., {y0} → {y1}: koko viikon poissa olleiden osuus {rate('FI', 'TOTAL', y0):.2f} → {rate('FI', 'TOTAL', y1):.2f} % ({tot:+.2f} %-yks.); {reason} {parts[reason]:+.2f} ({round(sh * 100) if sh is not None else '–'} %)",
                "detail": {"total": round(tot, 2), "share": round(sh * 100, 1) if sh is not None else None, "rows": rows}}
    out = []
    for reason, tid in (("lomat", "lomat"), ("sairaus", "sairaus"), ("lomautukset", "lomautukset")):
        out.append({"tests": [test(reason, 2011, 2019, tid, "tasmallisyys"), test(reason, 2008, 2015, "toisto", "toisto")], "predictions": []})
    out[0]["tests"][0]["detail"]["series"] = series
    # Jälkikäteinen kuvaileva tarkistus (ei testi): H38:n johdettu viikkomittari koko taloudessa ja teollisuudessa
    def bynace(ds, q):
        ids, t = eurostat_multi(ds, q); keys = [k for k in ids if k not in ("time", "freq")]; i = keys.index("nace_r2")
        return {k[i]: v for k, v in t.items()}
    hw = bynace("nama_10_a10_e", "geo=FI&nace_r2=TOTAL&nace_r2=C&na_item=EMP_DC&unit=THS_HW&sinceTimePeriod=2008")
    pe = bynace("nama_10_a10_e", "geo=FI&nace_r2=TOTAL&nace_r2=C&na_item=EMP_DC&unit=THS_PER&sinceTimePeriod=2008")
    aw = bynace("lfsa_ewhan2", "geo=FI&nace_r2=TOTAL&nace_r2=C&wstatus=EMP&worktime=TOTAL&age=Y_GE15&sex=T&unit=HR&sinceTimePeriod=2008")
    out[0]["tests"][0]["detail"]["weeks"] = {c: [[y, round(hw[c][y] / pe[c][y] / aw[c][y], 2)] for y in (2008, 2011, 2015, 2019)] for c in ("TOTAL", "C")}
    out[0]["tests"][0]["detail"]["comparison"] = {f"{g}_{y0}_{y1}": {"total": round(t, 2), "parts": {k: round(v, 2) for k, v in p.items()}} for (g, y0, y1), (t, p) in R.items()}
    return tuple(out)


def h40():
    """H40: teollisuuden tunnit tilinpidossa vs. työvoimatutkimuksessa (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    ids, t = eurostat_multi("nama_10_a64_e", "geo=FI&nace_r2=TOTAL&nace_r2=C&na_item=EMP_DC&unit=THS_HW&sinceTimePeriod=2009")
    keys = [k for k in ids if k not in ("time", "freq")]; i = keys.index("nace_r2")
    HW = {k[i]: v for k, v in t.items()}
    ids, t = eurostat_multi("nama_10_a64_e", "geo=FI&nace_r2=TOTAL&nace_r2=C&na_item=EMP_DC&unit=THS_PER&sinceTimePeriod=2009")
    PE = {k[i]: v for k, v in t.items()}
    meta = json.load(urllib.request.urlopen(PX + "tyti/13at.px", timeout=120))
    cv = {v["code"]: v for v in meta["variables"]}
    yr, ind, sec, cont = [v["code"] for v in meta["variables"]]
    _, lf = px("tyti/13at.px", [(yr, cv[yr]["values"]), (ind, ["SSS", "C"]), (sec, ["*"]), (cont, ["vuosityoaika_tyol"])])
    LFS = {}
    for k, v in lf.items():
        kk = dict(zip([yr, ind, sec, cont], k)); LFS.setdefault("TOTAL" if kk[ind] == "SSS" else "C", {})[int(kk[yr])] = v
    NA = {c: {y: HW[c][y] / PE[c][y] for y in HW[c] if y in PE[c] and PE[c][y]} for c in ("TOTAL", "C")}
    ch = lambda d, c: math.log(d[c][2019] / d[c][2011])
    naC, lfC, naT, lfT = ch(NA, "C"), ch(LFS, "C"), ch(NA, "TOTAL"), ch(LFS, "TOTAL")
    ratio = lfC / naC if naC != 0 else None
    r1 = "tukee" if ratio is not None and ratio < 0.5 else "kumoaa" if ratio is not None and ratio >= 0.75 else "ei-ratkea"
    gapT, gapC = abs(lfT - naT), abs(lfC - naC)
    r2 = "tukee" if gapT < 0.01 else "kumoaa" if gapT >= gapC else "ei-ratkea"
    pp = lambda v: round(v * 100, 1)
    ser = {f"{src}_{c}": sorted([y, round(v)] for y, v in d[c].items() if 2009 <= y <= 2024) for src, d in (("NA", NA), ("LFS", LFS)) for c in ("C", "TOTAL")}
    tests = [
        {"id": "teollisuus", "design": "tasmallisyys", "result": r1, "date": today,
         "summary": f"Teollisuus 2011 → 2019, vuositunnit työllistä kohden: tilinpito {NA['C'][2011]:.0f} → {NA['C'][2019]:.0f} ({pp(naC):+.1f} log-%), työvoimatutkimus {LFS['C'][2011]:.0f} → {LFS['C'][2019]:.0f} ({pp(lfC):+.1f} log-%); suhde {ratio:.2f}",
         "detail": {"na": pp(naC), "lfs": pp(lfC), "ratio": round(ratio, 2) if ratio is not None else None, "series": ser}},
        {"id": "kontrolli", "design": "tasmallisyys", "result": r2, "date": today,
         "summary": f"Koko talous 2011 → 2019: tilinpito {NA['TOTAL'][2011]:.0f} → {NA['TOTAL'][2019]:.0f} ({pp(naT):+.1f} log-%), työvoimatutkimus {LFS['TOTAL'][2011]:.0f} → {LFS['TOTAL'][2019]:.0f} ({pp(lfT):+.1f} log-%); lähteiden ero {pp(gapT):.1f} (teollisuudessa {pp(gapC):.1f}) %-yks.",
         "detail": {"na": pp(naT), "lfs": pp(lfT), "gap": pp(gapT), "gapC": pp(gapC)}},
    ]
    return {"tests": tests, "predictions": []}


def h41():
    """H41: Tanska-vertailun tunnit työvoimatutkimuksella (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    def lfs(ds):
        ids, t = eurostat_multi(ds, "geo=FI&geo=DK&nace_r2=C&wstatus=EMP&worktime=TOTAL&age=Y_GE15&sex=T&unit=HR&sinceTimePeriod=2007")
        return {k[-1]: v for k, v in t.items()}
    A, U = lfs("lfsa_ewhan2"), lfs("lfsa_ewhun2")
    ids, t = eurostat_multi("nama_10_a64_e", "geo=FI&geo=DK&nace_r2=C&na_item=EMP_DC&unit=THS_HW&sinceTimePeriod=2007")
    HW = {k[-1]: v for k, v in t.items()}
    ids, t = eurostat_multi("nama_10_a64_e", "geo=FI&geo=DK&nace_r2=C&na_item=EMP_DC&unit=THS_PER&sinceTimePeriod=2007")
    PE = {k[-1]: v for k, v in t.items()}
    meta = json.load(urllib.request.urlopen(PX + "tyti/13at.px", timeout=120))
    yr, ind, sec, cont = [v["code"] for v in meta["variables"]]
    _, lf = px("tyti/13at.px", [(yr, [str(y) for y in range(2009, 2020)]), (ind, ["C"]), (sec, ["*"]), (cont, ["vuosityoaika_tyol"])])
    FIY = {int(dict(zip([yr, ind, sec, cont], k))[yr]): v for k, v in lf.items()}
    B0 = 2008  # työvoimatutkimuksen NACE Rev. 2 -tunnit alkavat 2008 (kirjattu poikkeama)
    ch = lambda d, g, y0, y1: math.log(d[g][y1] / d[g][y0])
    pp = lambda v: round(v * 100, 1)
    def gap(d, y1):
        return ch(d, "FI", B0, y1) - ch(d, "DK", B0, y1)
    def verdict(g):
        return "tukee" if g < -0.01 else "kumoaa" if g >= 0 else "ei-ratkea"
    NA = {g: {y: HW[g][y] / PE[g][y] for y in HW[g] if y in PE[g]} for g in ("FI", "DK")}
    desc = {"y2019": {"actual": pp(gap(A, 2019)), "usual": pp(gap(U, 2019))},
            "na": {"FI": pp(ch(NA, "FI", B0, 2015)), "DK": pp(ch(NA, "DK", B0, 2015))}, "na0715": {"FI": pp(ch(NA, "FI", 2007, 2015)), "DK": pp(ch(NA, "DK", 2007, 2015))},
            "fiAnnual0915": pp(math.log(FIY[2015] / FIY[2009])), "fiAnnual": sorted([y, round(v)] for y, v in FIY.items())}
    def test(d, label, tid, design):
        g = gap(d, 2015)
        return {"id": tid, "design": design, "result": verdict(g), "date": today,
                "summary": f"Teollisuus 2008 → 2015, {label}: Suomi {d['FI'][B0]:.1f} → {d['FI'][2015]:.1f} ({pp(ch(d, 'FI', B0, 2015)):+.1f} log-%), Tanska {d['DK'][B0]:.1f} → {d['DK'][2015]:.1f} ({pp(ch(d, 'DK', B0, 2015)):+.1f}); ero {pp(g):+.1f} log-%-yks.",
                "detail": {"fi": [d["FI"][B0], d["FI"][2015]], "dk": [d["DK"][B0], d["DK"][2015]], "gap": pp(g),
                           "series": {g_: sorted([y, v] for y, v in d[g_].items() if 2008 <= y <= 2024) for g_ in ("FI", "DK")}}}
    tests = [test(A, "todelliset viikkotunnit", "todelliset", "tasmallisyys"), test(U, "tavanomaiset viikkotunnit", "tavanomaiset", "toisto")]
    tests[0]["detail"]["desc"] = desc
    return {"tests": tests, "predictions": []}


def h42():
    """H42–H42c: kasvun harha (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    G = ("FI", "SE", "DK")
    geos = "&".join(f"geo={g}" for g in G)
    def ser(ds, q):
        ids, t = eurostat_multi(ds, f"{geos}&{q}")
        return {k[-1]: v for k, v in t.items()}
    Yv = ser("nama_10_gdp", "na_item=B1GQ&unit=CLV15_MNAC"); Yn = ser("nama_10_gdp", "na_item=B1GQ&unit=CP_MNAC")
    D1 = ser("nama_10_gdp", "na_item=D1&unit=CP_MNAC"); Py = ser("nama_10_gdp", "na_item=B1GQ&unit=PD15_NAC")
    Pc = ser("nama_10_gdp", "na_item=P31_S14&unit=PD15_NAC")
    E = ser("nama_10_pe", "na_item=EMP_DC&unit=THS_PER"); S = ser("nama_10_pe", "na_item=SAL_DC&unit=THS_PER")
    POP = ser("nama_10_pe", "na_item=POP_NC&unit=THS_PER")
    ids, t = eurostat_multi("nasa_10_nf_tr", f"{geos}&sector=S14_S15&na_item=B6G&direct=RECV&unit=CP_MNAC")
    B6 = {k[-1]: v for k, v in t.items()}
    def g(c, y):
        return math.log(Yv[c][y] / E[c][y]) - math.log(D1[c][y] / S[c][y] / Pc[c][y])
    def share(c, y):
        return D1[c][y] / Yn[c][y] * E[c][y] / S[c][y]
    def d_(c, y):
        hh = lambda yy: B6[c][yy] / Pc[c][yy] / POP[c][yy]; gd = lambda yy: Yv[c][yy] / POP[c][yy]
        return math.log(hh(y) / hh(y - 1)) - math.log(gd(y) / gd(y - 1))
    avg_g = lambda c, y0, y1: (g(c, y1) - g(c, y0)) / (y1 - y0)
    avg_d = lambda c, y0, y1: float(np.mean([d_(c, y) for y in range(y0 + 1, y1 + 1)]))
    pp = lambda v: round(v * 100, 2)
    # H42
    a1 = avg_g("FI", 2000, 2024) - avg_g("FI", 1980, 2000)
    r1 = "tukee" if a1 > 0.0025 else "kumoaa" if a1 <= 0 else "ei-ratkea"
    ls0, ls1 = share("FI", 2000), share("FI", 2024)
    r2 = "tukee" if ls1 - ls0 <= -0.02 else "kumoaa" if ls1 - ls0 >= 0 else "ei-ratkea"
    gs, gd_ = avg_g("SE", 2000, 2024), avg_g("DK", 2000, 2024)
    r3 = "tukee" if gs > 0 and gd_ > 0 else "kumoaa" if gs <= 0 and gd_ <= 0 else "ei-ratkea"
    def parts(c, y0, y1):
        ch = lambda f: (f(y1) - f(y0)) / (y1 - y0)
        return {"g": pp(ch(lambda y: g(c, y))), "palkkaosuus": pp(-ch(lambda y: math.log(D1[c][y] / Yn[c][y]))),
                "hintakiila": pp(-ch(lambda y: math.log(Py[c][y] / Pc[c][y]))), "rakenne": pp(-ch(lambda y: math.log(E[c][y] / S[c][y])))}
    per = {f"{c}_{a}_{b}": parts(c, a, b) for c in G for (a, b) in ((1980, 2000), (2000, 2024), (2000, 2007), (2007, 2015), (2015, 2024)) if a >= (1980 if c == "FI" else 2000)}
    lsser = {c: [[y, round(share(c, y) * 100, 1)] for y in range(1980 if c == "FI" else 2000, 2025) if y in D1[c] and y in S[c]] for c in G}
    h = {"tests": [
        {"id": "irtautuminen", "design": "tasmallisyys", "result": r1, "date": today,
         "summary": f"Suomi: tuottavuuden ja reaalipalkan ero kasvoi keskimäärin {pp(avg_g('FI', 1980, 2000)):+.2f} %-yks./v 1980–2000 ja {pp(avg_g('FI', 2000, 2024)):+.2f} %-yks./v 2000–2024 (muutos {pp(a1):+.2f})",
         "detail": {"early": pp(avg_g("FI", 1980, 2000)), "late": pp(avg_g("FI", 2000, 2024)), "diff": pp(a1), "parts": per}},
        {"id": "palkkaosuus", "design": "tasmallisyys", "result": r2, "date": today,
         "summary": f"Suomi: oikaistu palkkaosuus {ls0 * 100:.1f} % (2000) → {ls1 * 100:.1f} % (2024), muutos {(ls1 - ls0) * 100:+.1f} %-yks.; 1980 {share('FI', 1980) * 100:.1f} %",
         "detail": {"y1980": round(share("FI", 1980) * 100, 1), "y2000": round(ls0 * 100, 1), "y2024": round(ls1 * 100, 1), "series": lsser}},
        {"id": "toisto", "design": "toisto", "result": r3, "date": today,
         "summary": f"2000–2024: tuottavuuden ja reaalipalkan eron vuosimuutos Ruotsi {pp(gs):+.2f}, Tanska {pp(gd_):+.2f}, Suomi {pp(avg_g('FI', 2000, 2024)):+.2f} %-yks./v",
         "detail": {"SE": pp(gs), "DK": pp(gd_), "FI": pp(avg_g("FI", 2000, 2024))}}], "predictions": []}
    # H42b
    b1 = avg_d("FI", 2000, 2024) - avg_d("FI", 1980, 2000)
    rb1 = "tukee" if b1 < -0.0025 else "kumoaa" if b1 >= 0 else "ei-ratkea"
    ds_, dd_ = avg_d("SE", 2000, 2024), avg_d("DK", 2000, 2024)
    rb2 = "tukee" if ds_ < 0 and dd_ < 0 else "kumoaa" if ds_ >= 0 and dd_ >= 0 else "ei-ratkea"
    cum = {f"{c}_{a}_{b}": {"hh": pp(math.log((B6[c][b] / Pc[c][b] / POP[c][b]) / (B6[c][a] / Pc[c][a] / POP[c][a]))), "gdp": pp(math.log((Yv[c][b] / POP[c][b]) / (Yv[c][a] / POP[c][a])))}
           for c in G for (a, b) in ((1980, 2000), (2000, 2024), (2000, 2007), (2007, 2015), (2015, 2024)) if a >= (1980 if c == "FI" else 2000)}
    idx = {c: [[y, round((B6[c][y] / Pc[c][y] / POP[c][y]) / (B6[c][2000] / Pc[c][2000] / POP[c][2000]) * 100, 1), round((Yv[c][y] / POP[c][y]) / (Yv[c][2000] / POP[c][2000]) * 100, 1)] for y in range(1980 if c == "FI" else 2000, 2025)] for c in G}
    hb = {"tests": [
        {"id": "kotitaloudet", "design": "tasmallisyys", "result": rb1, "date": today,
         "summary": f"Suomi: kotitalouksien reaalitulojen ja BKT:n (asukasta kohden) kasvuero keskimäärin {pp(avg_d('FI', 1980, 2000)):+.2f} %-yks./v 1980–2000 ja {pp(avg_d('FI', 2000, 2024)):+.2f} %-yks./v 2000–2024 (muutos {pp(b1):+.2f})",
         "detail": {"early": pp(avg_d("FI", 1980, 2000)), "late": pp(avg_d("FI", 2000, 2024)), "diff": pp(b1), "cum": cum, "index": idx}},
        {"id": "toisto", "design": "toisto", "result": rb2, "date": today,
         "summary": f"2000–2024: kotitalouksien reaalitulojen ja BKT:n kasvuero Ruotsi {pp(ds_):+.2f}, Tanska {pp(dd_):+.2f}, Suomi {pp(avg_d('FI', 2000, 2024)):+.2f} %-yks./v",
         "detail": {"SE": pp(ds_), "DK": pp(dd_), "FI": pp(avg_d("FI", 2000, 2024))}}], "predictions": []}
    # H42c
    def ind(code, item, unit):
        ids, t = eurostat_multi("nama_10_a64" if item == "B1G" else "nama_10_a64_e", f"geo=FI&nace_r2={code}&na_item={item}&unit={unit}")
        return next(iter(t.values()))
    out = {}
    for code in ("C17", "K64", "TOTAL"):
        V = ind(code, "B1G", "CLV15_MNAC"); L = ind(code, "EMP_DC", "THS_PER")
        out[code] = {"ratio": (V[2024] / L[2024]) / (V[1980] / L[1980]), "emp": L[2024] / L[1980], "out": V[2024] / V[1980],
                     "decades": [[y, round(V[y] / V[1980] * 100), round(L[y], 1)] for y in (1980, 1990, 2000, 2007, 2010, 2015, 2020, 2024)]}
    c = out["C17"]; k = out["K64"]
    rc1 = "tukee" if c["ratio"] >= 3 else "kumoaa" if c["ratio"] < 2 else "ei-ratkea"
    rc2 = "tukee" if k["ratio"] >= 2 and k["emp"] <= 0.8 else "kumoaa" if k["emp"] >= 1.0 else "ei-ratkea"
    hc = {"tests": [
        {"id": "paperi", "design": "tasmallisyys", "result": rc1, "date": today,
         "summary": f"Paperi ja sellu (C17) 1980 → 2024: tuotos työllistä kohden {c['ratio']:.1f}-kertainen; tuotos {c['out']:.2f}-kertainen, työlliset {c['emp']:.2f}-kertaiset ({c['decades'][0][2]:.0f} → {c['decades'][-1][2]:.0f} tuhatta). Koko talous: {out['TOTAL']['ratio']:.1f}-kertainen",
         "detail": {k_: {kk: (round(vv, 2) if isinstance(vv, float) else vv) for kk, vv in v.items()} for k_, v in out.items()}},
        {"id": "rahoitus", "design": "toisto", "result": rc2, "date": today,
         "summary": f"Rahoituspalvelut (K64) 1980 → 2024: tuotos työllistä kohden {k['ratio']:.1f}-kertainen; työlliset {k['emp']:.2f}-kertaiset ({k['decades'][0][2]:.0f} → {k['decades'][-1][2]:.0f} tuhatta)",
         "detail": {}}], "predictions": []}
    return h, hb, hc


def h43():
    """H43–H43c: tulonjako, StatFin 11x3 (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    meta = json.load(urllib.request.urlopen(PX + "tjt/11x3.px", timeout=120))
    v = {x["code"]: x for x in meta["variables"]}
    tl, cc, yr = [x["code"] for x in meta["variables"]]
    _, t = px("tjt/11x3.px", [(tl, ["SL1TJKT"]), (cc, ["Gini", "S80S20", "tjt-Keskiarvo", "P10", "P50", "tjt-p90"]), (yr, v[yr]["values"])])
    D = {}
    for k, val in t.items():
        kk = dict(zip([tl, cc, yr], k)); D.setdefault(kk[cc], {})[int(kk[yr])] = val
    # Kokonaisaineiston keskiarvo/mediaani/kymmenykset alkavat 1995; H43:n jaksovertailu otosaineistosta SL1 (kirjattu poikkeama)
    _, t2 = px("tjt/11x3.px", [(tl, ["SL1"]), (cc, ["tjt-Keskiarvo", "P10", "P50", "tjt-p90"]), (yr, v[yr]["values"])])
    O = {}
    for k, val in t2.items():
        kk = dict(zip([tl, cc, yr], k)); O.setdefault(kk[cc], {})[int(kk[yr])] = val
    unit_note = meta.get("title", "")
    _, pc = eurostat_multi("nama_10_gdp", "geo=FI&na_item=P31_S14&unit=PD15_NAC&sinceTimePeriod=1980")
    PC = next(iter(pc.values()))
    L = math.log
    m = lambda y: L(O["P50"][y] / O["P50"][y - 1]) - L(O["tjt-Keskiarvo"][y] / O["tjt-Keskiarvo"][y - 1])
    avg = lambda a, b: float(np.mean([m(y) for y in range(a + 1, b + 1) if y in O["P50"] and y - 1 in O["P50"]]))
    END = max(O["P50"])
    a1 = avg(2000, END) - avg(1987, 2000)
    r1 = "tukee" if a1 < -0.001 else "kumoaa" if a1 >= 0 else "ei-ratkea"
    rel = lambda a, b: L(D["P10"][b] / D["P10"][a]) - L(D["P50"][b] / D["P50"][a])
    b1, b2 = rel(2000, 2024), rel(2007, 2024)
    vb = lambda x: "tukee" if x <= -0.05 else "kumoaa" if x >= 0 else "ei-ratkea"
    g = D["Gini"][2024] - D["Gini"][2000]; s8 = D["S80S20"][2024] - D["S80S20"][2000]
    rc1 = "tukee" if g >= 1 else "kumoaa" if g <= 0 else "ei-ratkea"
    rc2 = "tukee" if s8 >= 0.2 else "kumoaa" if s8 <= 0 else "ei-ratkea"
    # kuvaileva: reaalikasvu jaksoittain (taulukko käyvin hinnoin → deflatoidaan kulutuksen hintaindeksillä)
    # Taulukko 11x3 on jo kiinteähintainen (viimeisimmän vuoden rahassa): kulutuksen hintaindeksillä deflatointi
    # tuotti kaikille kymmenyksille epäuskottavan reaalilaskun 2000–2024, joten log-muutokset ovat sellaisenaan reaalisia.
    real = lambda key, a, b: round(L(D[key][b] / D[key][a]) * 100, 1)
    periods = [(1995, 2000), (2000, 2007), (2007, 2015), (2015, 2024), (2000, 2024)]
    desc = {f"{a}_{b}": {k: real(k, a, b) for k in ("P10", "P50", "tjt-Keskiarvo", "tjt-p90")} for a, b in periods}
    desc["otos_1987_2000"] = {k: round(L(O[k][2000] / O[k][1987]) * 100, 1) for k in ("P10", "P50", "tjt-Keskiarvo", "tjt-p90")}
    desc["deflatoituNaytteeksi_2000_2024"] = {k: round((L(D[k][2024] / D[k][2000]) - L(PC[2024] / PC[2000])) * 100, 1) for k in ("P10", "P50")}
    pp = lambda x: round(x * 100, 2)
    h = {"tests": [{"id": "mediaani", "design": "tasmallisyys", "result": r1, "date": today,
                    "summary": f"Otosaineisto: mediaanitulon ja keskitulon kasvuero keskimäärin {pp(avg(1987, 2000)):+.2f} %-yks./v 1987–2000 ja {pp(avg(2000, END)):+.2f} %-yks./v 2000–{END} (muutos {pp(a1):+.2f})",
                    "detail": {"early": pp(avg(1987, 2000)), "late": pp(avg(2000, END)), "diff": pp(a1), "end": END, "real": desc,
                               "medMean": {str(y): round(O["P50"][y] / O["tjt-Keskiarvo"][y], 3) for y in (1987, 1990, 1995, 2000, 2007, 2015, END)}}}], "predictions": []}
    hb = {"tests": [
        {"id": "p10", "design": "tasmallisyys", "result": vb(b1), "date": today,
         "summary": f"Pienituloisin kymmenys (P10) suhteessa mediaaniin 2000 → 2024: {pp(b1):+.1f} log-%-yks. (P10/P50 {D['P10'][2000] / D['P50'][2000]:.3f} → {D['P10'][2024] / D['P50'][2024]:.3f})",
         "detail": {"change": pp(b1), "ratio": {str(y): round(D["P10"][y] / D["P50"][y], 3) for y in (1995, 2000, 2007, 2015, 2024)}}},
        {"id": "toisto", "design": "toisto", "result": vb(b2), "date": today,
         "summary": f"P10 suhteessa mediaaniin 2007 → 2024: {pp(b2):+.1f} log-%-yks.", "detail": {"change": pp(b2)}}], "predictions": []}
    hc = {"tests": [
        {"id": "gini", "design": "tasmallisyys", "result": rc1, "date": today,
         "summary": f"Gini {D['Gini'][2000]:.1f} (2000) → {D['Gini'][2024]:.1f} (2024), muutos {g:+.1f} %-yks.; 1987 {D['Gini'][1987]:.1f}, 1995 {D['Gini'][1995]:.1f}",
         "detail": {"series": sorted([y, round(x, 1)] for y, x in D["Gini"].items()), "change": round(g, 1)}},
        {"id": "s80s20", "design": "toisto", "result": rc2, "date": today,
         "summary": f"S80/S20 {D['S80S20'][2000]:.2f} (2000) → {D['S80S20'][2024]:.2f} (2024), muutos {s8:+.2f}",
         "detail": {"change": round(s8, 2), "series": sorted([y, round(x, 2)] for y, x in D["S80S20"].items())}}], "predictions": []}
    return h, hb, hc


def h44(h43res):
    """H44 ja H44b: pienituloiset ja perusturva (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    L = math.log
    meta = json.load(urllib.request.urlopen(PX + "tjt/15bu.px", timeout=120))
    c = [x["code"] for x in meta["variables"]]
    yrs = [str(y) for y in range(2010, 2025)]
    _, t = px("tjt/15bu.px", [(c[0], ["SSS"]), (c[1], ["SSS"]), (c[2], ["SS"]), (c[3], ["SS", "1"]), (c[4], ["tjt-ekvikturaha_mean", "tjt-ekvikturaha_med"]), (c[5], yrs)])
    B = {}
    for k, v in t.items():
        kk = dict(zip(c, k)); B[(kk[c[3]], kk[c[4]], int(kk[c[5]]))] = v
    pt = lambda y: B[("1", "tjt-ekvikturaha_mean", y)]; md = lambda y: B[("SS", "tjt-ekvikturaha_med", y)]
    e = lambda a, b: L(pt(b) / pt(a)) - L(md(b) / md(a))
    e1 = e(2015, 2024); t2 = e(2015, 2024) / 9 - e(2010, 2015) / 5
    r1 = "tukee" if e1 <= -0.05 else "kumoaa" if e1 >= 0 else "ei-ratkea"
    r2 = "tukee" if t2 < -0.003 else "kumoaa" if t2 >= 0 else "ei-ratkea"
    p50_11x3 = h43res["tests"][0]["detail"]["real"]["2015_2024"]["P50"]
    check = round(L(md(2024) / md(2015)) * 100 - p50_11x3, 1)
    pp = lambda x: round(x * 100, 1)
    series = {"perusturva": [[y, round(pt(y))] for y in range(2010, 2025)], "mediaani": [[y, round(md(y))] for y in range(2010, 2025)]}
    h = {"tests": [
        {"id": "perusturva", "design": "tasmallisyys", "result": r1, "date": today,
         "summary": f"Kokonaan perusturvan varassa olevien keskitulo (kulutusyksikköä kohden) {pt(2015):.0f} → {pt(2024):.0f} ({pp(L(pt(2024) / pt(2015))):+.1f} log-%), koko väestön mediaani {md(2015):.0f} → {md(2024):.0f} ({pp(L(md(2024) / md(2015))):+.1f}); ero {pp(e1):+.1f} log-%-yks. 2015 → 2024",
         "detail": {"e1524": pp(e1), "e1015": pp(e(2010, 2015)), "pt": [round(pt(2010)), round(pt(2015)), round(pt(2024))], "md": [round(md(2010)), round(md(2015)), round(md(2024))],
                    "check11x3": check, "series": series}},
        {"id": "ajoitus", "design": "ajoitus", "result": r2, "date": today,
         "summary": f"Ero vuodessa: 2010–2015 {pp(e(2010, 2015) / 5):+.2f}, 2015–2024 {pp(e(2015, 2024) / 9):+.2f} %-yks. (muutos {pp(t2):+.2f})",
         "detail": {"early": pp(e(2010, 2015) / 5), "late": pp(e(2015, 2024) / 9), "diff": pp(t2)}}], "predictions": []}
    # H44b
    meta = json.load(urllib.request.urlopen(PX + "tjt/128c.px", timeout=120))
    c = [x["code"] for x in meta["variables"]]
    items = ["modoecd_mean", "tuotektu", "saatusi", "makstu", "kturaha", "tjt-tyoel", "tjt-asutu", "tjt-perav", "tjt-vanel", "tjt-muutuki", "tjt-optuki", "tjt-saira", "tjt-vamtyoky", "tjt-pelake"]
    _, t = px("tjt/128c.px", [(c[0], items), (c[1], ["2010", "2015", "2024"]), (c[2], ["1", "5"])])
    D = {}
    for k, v in t.items():
        kk = dict(zip(c, k)); D[(kk[c[2]], kk[c[0]], int(kk[c[1]]))] = v
    def contrib(dec, a, b):
        cu = lambda it, y: D[(dec, it, y)] / D[(dec, "modoecd_mean", y)]
        base = cu("kturaha", a)
        out = {"tuotannontekijätulot": (cu("tuotektu", b) - cu("tuotektu", a)) / base, "saadut tulonsiirrot": (cu("saatusi", b) - cu("saatusi", a)) / base,
               "maksetut tulonsiirrot": -(cu("makstu", b) - cu("makstu", a)) / base, "yhteensä": (cu("kturaha", b) - cu("kturaha", a)) / base}
        sub = {it: (cu(it, b) - cu(it, a)) / base for it in items[5:]}
        return out, sub
    I15, sub15 = contrib("1", 2015, 2024); V15, _ = contrib("5", 2015, 2024); I10, sub10 = contrib("1", 2010, 2015)
    tr, fa = I15["saadut tulonsiirrot"], I15["tuotannontekijätulot"]
    rb1 = "tukee" if tr <= 0 and tr < fa else "kumoaa" if tr > 0 and tr >= fa else "ei-ratkea"
    dtr, dfa = tr - V15["saadut tulonsiirrot"], fa - V15["tuotannontekijätulot"]
    rb2 = "tukee" if dtr < dfa else "kumoaa" if dfa < dtr else "ei-ratkea"
    LBL = {"tjt-tyoel": "työttömyysturva", "tjt-asutu": "asumisen tuet", "tjt-perav": "lapsiperheiden etuudet", "tjt-vanel": "vanhuuden turva", "tjt-muutuki": "muu toimeentuloturva",
           "tjt-optuki": "opintoetuudet", "tjt-saira": "sairausajan turva", "tjt-vamtyoky": "toimintarajoitteisuuden tuet", "tjt-pelake": "lesken ja omaisten tuet"}
    rows = [{"id": k, "label": k[0].upper() + k[1:], "fi": 0, "se": 0, "diff": pp(v)} for k, v in I15.items() if k != "yhteensä"]
    hb = {"tests": [
        {"id": "kymmenys1", "design": "tasmallisyys", "result": rb1, "date": today,
         "summary": f"Kymmenys I, 2015 → 2024, kontribuutiot käytettävissä olevaan rahatuloon kulutusyksikköä kohden: tuotannontekijätulot {pp(fa):+.1f}, saadut tulonsiirrot {pp(tr):+.1f}, maksetut tulonsiirrot {pp(I15['maksetut tulonsiirrot']):+.1f}; yhteensä {pp(I15['yhteensä']):+.1f} %",
         "detail": {"I": {k: pp(v) for k, v in I15.items()}, "V": {k: pp(v) for k, v in V15.items()}, "I_2010_2015": {k: pp(v) for k, v in I10.items()},
                    "transfers": {LBL[k]: pp(v) for k, v in sub15.items()}, "transfers_2010_2015": {LBL[k]: pp(v) for k, v in sub10.items()}, "rows": rows}},
        {"id": "ero-v", "design": "toisto", "result": rb2, "date": today,
         "summary": f"Ero kymmenykseen V (2015 → 2024): tulonsiirrot {pp(dtr):+.1f}, tuotannontekijätulot {pp(dfa):+.1f} %-yks.",
         "detail": {"transfers": pp(dtr), "factor": pp(dfa)}}], "predictions": []}
    return h, hb


def h45(h44res):
    """H45 ja H45b: inflaatio vs. etuuspäätökset perusturvan varassa olevilla (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    L = math.log
    _, t = px("khi/11xt.px", [("timeperiod_y", [str(y) for y in range(2013, 2025)]), ("indeksisarja_1_20160101", ["0_2010"]), ("contentscode", ["Pisteluku"])])
    K = {int(k[0]): v for k, v in t.items()}
    S = h44res["tests"][0]["detail"]["series"]
    R = {y: v for y, v in S["perusturva"]}; M = {y: v for y, v in S["mediaani"]}
    N = {y: R[y] * K[y] / K[2024] for y in R if y in K}
    def dec(a, b):
        B = {a: N[a]}
        for y in range(a + 1, b + 1):
            B[y] = B[y - 1] * K[y - 1] / K[y - 2]
        real = L(N[b] / N[a]) - L(K[b] / K[a])
        infl = L(B[b] / B[a]) - L(K[b] / K[a])
        dec_ = L(N[b] / B[b]) - L(N[a] / B[a])
        yearly = []
        for y in range(a + 1, b + 1):
            yearly.append([y, round((L(B[y] / B[y - 1]) - L(K[y] / K[y - 1])) * 100, 1), round((L(N[y] / N[y - 1]) - L(B[y] / B[y - 1])) * 100, 1)])
        return {"real": real, "infl": infl, "dec": dec_, "yearly": yearly, "median": L(M[b] / M[a])}
    D = {(a, b): dec(a, b) for a, b in ((2020, 2024), (2015, 2024), (2015, 2020))}
    pp = lambda v: round(v * 100, 1)
    def verdict(part, a, b):
        d = D[(a, b)]
        if d["real"] >= 0:
            return "ei-ratkea", None
        sh = d[part] / d["real"]
        return ("tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"), sh
    def test(part, a, b, tid, design, label):
        res, sh = verdict(part, a, b); d = D[(a, b)]
        return {"id": tid, "design": design, "result": res, "date": today,
                "summary": f"{a} → {b}: perusturvan varassa olevien reaalitulo {pp(d['real']):+.1f} log-%; inflaatio ja indeksiviive {pp(d['infl']):+.1f}, päätökset ja kokoonpano {pp(d['dec']):+.1f}; {label} {round(sh * 100) if sh is not None else '–'} %. Koko väestön mediaani {pp(d['median']):+.1f}",
                "detail": {"real": pp(d["real"]), "infl": pp(d["infl"]), "dec": pp(d["dec"]), "share": round(sh * 100, 1) if sh is not None else None, "median": pp(d["median"]), "yearly": d["yearly"]}}
    h = {"tests": [test("infl", 2020, 2024, "inflaatio", "tasmallisyys", "inflaation osuus"), test("infl", 2015, 2024, "toisto", "toisto", "inflaation osuus")], "predictions": []}
    hb = {"tests": [test("dec", 2020, 2024, "paatokset", "tasmallisyys", "päätösten osuus"), test("dec", 2015, 2024, "toisto", "toisto", "päätösten osuus")], "predictions": []}
    h["tests"][0]["detail"]["y2015_2020"] = {k: pp(v) for k, v in D[(2015, 2020)].items() if k != "yearly"}
    h["tests"][0]["detail"]["cpi"] = [[y, round(K[y], 2)] for y in range(2014, 2025)]
    return h, hb


def h46():
    """H46: löysivätkö työttömät uuden työn nopeammin Tanskassa (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    G = ("FI", "DK", "SE")
    geos = "&".join(f"geo={g}" for g in G)
    def quarterly(ws, unit):
        url = f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/lfsi_long_q?{geos}&wstatus={ws}&unit={unit}&s_adj=NSA&sex=T&format=JSON&lang=en"
        d = json.load(urllib.request.urlopen(url, timeout=120))
        t = {v: k for k, v in d["dimension"]["time"]["category"]["index"].items()}; g = {v: k for k, v in d["dimension"]["geo"]["category"]["index"].items()}
        n = len(t); out = {}
        for pos, v in d["value"].items():
            p_ = int(pos); out.setdefault(g[p_ // n], {})[t[p_ % n]] = float(v)
        return out
    UE, EU = quarterly("UNE_EMP", "PC_UNE"), quarterly("EMP_UNE", "PC_EMP")
    inwin = lambda q: "2010-Q2" <= q <= "2019-Q4"
    mean_q = lambda d, g: float(np.mean([v for q, v in d[g].items() if inwin(q)]))
    ue = {g: mean_q(UE, g) for g in G}; eu = {g: mean_q(EU, g) for g in G}
    t1 = ue["DK"] - ue["FI"]
    r1 = "tukee" if t1 >= 5 else "kumoaa" if t1 <= 0 else "ei-ratkea"
    ltu = eurostat_annual("une_ltu_a", f"{geos}&indic_em=LTU&age=Y15-74&sex=T&unit=PC_UNE")
    lm = {g: float(np.mean([ltu[g][y] for y in range(2010, 2020)])) for g in G}
    t2 = lm["FI"] - lm["DK"]
    r2 = "tukee" if t2 >= 3 else "kumoaa" if t2 <= 0 else "ei-ratkea"
    er = eurostat_annual("lfsa_ergan", f"{geos}&age=Y20-64&sex=T&citizen=TOTAL&unit=PC")  # lfsi_emp_a:sta puuttuu 2008 (kirjattu poikkeama)
    first = {g: next((y for y in range(2010, 2025) if er[g].get(y, 0) >= er[g][2008]), None) for g in G}
    fd, ff = first["DK"], first["FI"]
    r3 = "ei-ratkea" if fd is None and ff is None else "tukee" if (fd is not None and (ff is None or fd < ff)) else "kumoaa" if (ff is not None and (fd is None or fd > ff)) else "ei-ratkea"
    ann = lambda d, g: sorted([y, round(float(np.mean([v for q, v in d[g].items() if q.startswith(str(y))])), 1)] for y in range(2011, 2025) if sum(1 for q in d[g] if q.startswith(str(y))) == 4)
    tests = [
        {"id": "siirtyma", "design": "tasmallisyys", "result": r1, "date": today,
         "summary": f"Työttömistä seuraavalla neljänneksellä töissä, keskiarvo 2010–2019: Tanska {ue['DK']:.1f} %, Suomi {ue['FI']:.1f} %, Ruotsi {ue['SE']:.1f} %; ero Tanska − Suomi {t1:+.1f} %-yks.",
         "detail": {"ue": {g: round(v, 1) for g, v in ue.items()}, "eu": {g: round(v, 1) for g, v in eu.items()}, "diff": round(t1, 1),
                    "annualUE": {g: ann(UE, g) for g in G}, "annualEU": {g: ann(EU, g) for g in G}}},
        {"id": "pitkaaikais", "design": "toisto", "result": r2, "date": today,
         "summary": f"Pitkäaikaistyöttömien osuus työttömistä, keskiarvo 2010–2019: Suomi {lm['FI']:.1f} %, Tanska {lm['DK']:.1f} %, Ruotsi {lm['SE']:.1f} %; ero Suomi − Tanska {t2:+.1f} %-yks.",
         "detail": {"ltu": {g: round(v, 1) for g, v in lm.items()}, "diff": round(t2, 1), "series": {g: sorted([y, v] for y, v in ltu[g].items() if 2005 <= y <= 2024) for g in G}}},
        {"id": "tyollisyysaste", "design": "ajoitus", "result": r3, "date": today,
         "summary": f"Työllisyysaste (20–64) palasi vuoden 2008 tasolle: Tanska {fd or 'ei vuoteen 2024 mennessä'}, Suomi {ff or 'ei vuoteen 2024 mennessä'}, Ruotsi {first['SE'] or 'ei'}; 2008 Tanska {er['DK'][2008]:.1f} %, Suomi {er['FI'][2008]:.1f} %",
         "detail": {"first": first, "y2008": {g: er[g][2008] for g in G}, "series": {g: sorted([y, v] for y, v in er[g].items() if 2005 <= y <= 2024) for g in G}}},
    ]
    return {"tests": tests, "predictions": []}


def h47(h46res):
    """H47 ja H47b: avointen työpaikkojen ero Tanska–Suomi, rakenne vai alojen sisäinen (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    # Molemmista maista 2010–2019 saatavilla olevat alat (kirjattu poikkeama): Tanska julkaisee vain B–N,
    # Suomelta puuttuvat D, E, K ja L vuoden 2012 jälkeen ja B kokonaan.
    SEC = ["C", "F", "G", "H", "I", "J", "M", "N"]
    E_ = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data"
    def get(ds, q):
        d = json.load(urllib.request.urlopen(f"{E_}/{ds}?geo=FI&geo=DK&{q}&format=JSON&lang=en", timeout=180))
        ids, size = d["id"], d["size"]
        cats = [{v: k for k, v in d["dimension"][i]["category"]["index"].items()} for i in ids]
        out = {}
        for pos, v in d["value"].items():
            p_, idx = int(pos), []
            for s_ in reversed(size):
                idx.append(p_ % s_); p_ //= s_
            idx.reverse(); k = {ids[j]: cats[j][idx[j]] for j in range(len(ids))}
            out[(k["geo"], k["nace_r2"], k.get("sizeclas"), k["time"])] = float(v)
        return out
    q = "&".join(f"nace_r2={x}" for x in SEC + ["B-S"])
    VR = get("jvs_a_rate_r2", f"{q}&unit=AVG_A")
    OC = get("jvs_q_nace2", f"{q}&indic_em=JOBOCC&s_adj=NSA")
    def cover(size):
        yrs = []
        for y in range(2010, 2020):
            if all((g, c, size, str(y)) in VR for g in ("FI", "DK") for c in SEC) and all(all((g, c, size, f"{y}-Q{k}") in OC for k in range(1, 5)) for g in ("FI", "DK") for c in SEC):
                yrs.append(y)
        return yrs
    size = "TOTAL" if cover("TOTAL") else "GE10"
    yrs = cover(size)
    def comp(yrs_):
        v = {g: {c: float(np.mean([VR[(g, c, size, str(y))] for y in yrs_])) for c in SEC} for g in ("FI", "DK")}
        occ = {g: {c: float(np.mean([OC[(g, c, size, f"{y}-Q{k}")] for y in yrs_ for k in range(1, 5)])) for c in SEC} for g in ("FI", "DK")}
        w = {g: {c: occ[g][c] / sum(occ[g].values()) for c in SEC} for g in ("FI", "DK")}
        V = {g: sum(w[g][c] * v[g][c] for c in SEC) for g in ("FI", "DK")}
        within = sum(w["FI"][c] * (v["DK"][c] - v["FI"][c]) for c in SEC)
        struct = sum((w["DK"][c] - w["FI"][c]) * v["DK"][c] for c in SEC)
        return v, w, V, within, struct
    v, w, V, within, struct = comp(yrs)
    gap = V["DK"] - V["FI"]
    def verdict(part):
        if gap <= 0:
            return "ei-ratkea", None
        sh = part / gap
        return ("tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"), sh
    r1, s1 = verdict(struct); r2, s2 = verdict(within)
    late = [y for y in range(2022, 2025) if all((g, c, size, str(y)) in VR for g in ("FI", "DK") for c in SEC) and all(all((g, c, size, f"{y}-Q{k}") in OC for k in range(1, 5)) for g in ("FI", "DK") for c in SEC)]
    late_res = None
    if late:
        v2, w2, V2, wi2, st2 = comp(late)
        late_res = {"years": late, "FI": round(V2["FI"], 2), "DK": round(V2["DK"], 2), "within": round(wi2, 2), "struct": round(st2, 2)}
    rows = [{"id": c, "vFI": round(v["FI"][c], 2), "vDK": round(v["DK"][c], 2), "wFI": round(w["FI"][c] * 100, 1), "wDK": round(w["DK"][c] * 100, 1)} for c in SEC]
    det = {"size": size, "years": yrs, "V": {g: round(x, 2) for g, x in V.items()}, "gap": round(gap, 2), "within": round(within, 2), "struct": round(struct, 2),
           "resid": round(gap - within - struct, 3), "rows": rows, "late": late_res, "ue": h46res["tests"][0]["detail"]["ue"]}
    h = {"tests": [{"id": "rakenne", "design": "tasmallisyys", "result": r1, "date": today,
                    "summary": f"Avointen työpaikkojen aste {yrs[0]}–{yrs[-1]} ({size}): Tanska {V['DK']:.2f} %, Suomi {V['FI']:.2f} % (ero {gap:+.2f} %-yks.); rakenne {struct:+.2f} ({round(s1 * 100) if s1 is not None else '–'} %), alojen sisäinen {within:+.2f}",
                    "detail": det}], "predictions": []}
    hb = {"tests": [{"id": "sisainen", "design": "tasmallisyys", "result": r2, "date": today,
                     "summary": f"Avointen työpaikkojen asteen ero Tanska − Suomi {gap:+.2f} %-yks.; alojen sisäinen {within:+.2f} ({round(s2 * 100) if s2 is not None else '–'} %), rakenne {struct:+.2f}",
                     "detail": {"share": round(s2 * 100, 1) if s2 is not None else None}}], "predictions": []}
    if s1 is not None:
        h["tests"][0]["detail"]["share"] = round(s1 * 100, 1)
    return h, hb


def h48():
    """H48: selittääkö väestötiheys Tanskan nopeamman työllistymisen (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    REG = {"FI19": ("Länsi-Suomi", "FI"), "FI1B": ("Helsinki-Uusimaa", "FI"), "FI1C": ("Etelä-Suomi", "FI"), "FI1D": ("Pohjois- ja Itä-Suomi", "FI"),
           "DK01": ("Hovedstaden", "DK"), "DK02": ("Sjælland", "DK"), "DK03": ("Syddanmark", "DK"), "DK04": ("Midtjylland", "DK"), "DK05": ("Nordjylland", "DK")}
    geos = "&".join(f"geo={g}" for g in list(REG) + ["FI", "DK"])
    _, ltu = eurostat_multi("lfst_r_lfu2ltu", f"{geos}&isced11=TOTAL&sex=T&age=Y15-74&unit=PC_UNE&sinceTimePeriod=2010")
    _, den = eurostat_multi("demo_r_d3dens", f"{geos}&sinceTimePeriod=2019&untilTimePeriod=2019")
    _, ur = eurostat_multi("lfst_r_lfu3rt", f"{geos}&isced11=TOTAL&sex=T&age=Y15-74&sinceTimePeriod=2021")
    L = {k[-1]: v for k, v in ltu.items()}; Dn = {k[-1]: v[2019] for k, v in den.items()}; U = {k[-1]: v for k, v in ur.items()}
    def avg(d, y0, y1):
        xs = [d[y] for y in range(y0, y1 + 1) if y in d]
        return float(np.mean(xs)) if len(xs) >= 3 else None
    m = {g: avg(L[g], 2021, 2025) for g in list(REG) + ["FI", "DK"]}
    rows = [{"geo": g, "name": n, "c": c, "dens": round(Dn[g], 1), "ltu": round(m[g], 1), "ur": round(avg(U[g], 2021, 2025), 1),
             "ltuOld": round(avg(L[g], 2010, 2019), 1) if c == "FI" else None} for g, (n, c) in REG.items() if m[g] is not None]
    dk = [m[g] for g in ("DK02", "DK03", "DK04", "DK05") if m[g] is not None]
    dkm = float(np.mean(dk)); t1 = m["FI1B"] - dkm
    r1 = "tukee" if t1 <= 0 else "kumoaa" if t1 >= 3 else "ei-ratkea"
    # Maakohtaiset vakiot: keskistetään maittain ja sovitetaan yhteinen kulmakerroin.
    xs, ys = [], []
    for c in ("FI", "DK"):
        rr = [r for r in rows if r["c"] == c]
        mx = np.mean([math.log(Dn[r["geo"]]) for r in rr]); my = np.mean([m[r["geo"]] for r in rr])
        xs += [math.log(Dn[r["geo"]]) - mx for r in rr]; ys += [m[r["geo"]] - my for r in rr]
    xs, ys = np.array(xs), np.array(ys); b = float((xs @ ys) / (xs @ xs))
    gap = m["FI"] - m["DK"]; dl = math.log(Dn["DK"]) - math.log(Dn["FI"]); cover = -b * dl / gap if gap > 0 else None
    r2_ = "kumoaa" if b >= 0 else "tukee" if (cover is not None and cover >= 0.5) else "ei-ratkea"
    tests = [
        {"id": "tihea-alue", "design": "toisto", "result": r1, "date": today,
         "summary": f"Pitkäaikaistyöttömien osuus työttömistä 2021–2025: Helsinki-Uusimaa ({Dn['FI1B']:.0f} as./km²) {m['FI1B']:.1f} %, Tanskan harvemmat alueet ({min(Dn[g] for g in ('DK02','DK03','DK04','DK05')):.0f}–{max(Dn[g] for g in ('DK02','DK03','DK04','DK05')):.0f} as./km²) {dkm:.1f} %; ero {t1:+.1f} %-yks.",
         "detail": {"fi1b": round(m["FI1B"], 1), "dk": round(dkm, 1), "diff": round(t1, 1), "national": {"FI": round(m["FI"], 1), "DK": round(m["DK"], 1)},
                    "dens": {"FI": round(Dn["FI"], 1), "DK": round(Dn["DK"], 1)}, "rows": rows}},
        {"id": "tiheys-annos", "design": "annos", "result": r2_, "date": today,
         "summary": f"Maan sisällä tiheämmillä alueilla ei ole vähemmän pitkäaikaistyöttömyyttä: kulmakerroin {b:+.1f} %-yks. ln(tiheys)-yksikköä kohden (9 aluetta, maakohtaiset vakiot); maiden ero {gap:.1f} %-yks." if b >= 0 else
                    f"Kulmakerroin {b:+.1f} %-yks. ln(tiheys)-yksikköä kohden (9 aluetta); tiheysero kattaisi {cover*100:.0f} % maiden {gap:.1f} %-yks. erosta.",
         "detail": {"slope": round(b, 2), "gap": round(gap, 1), "dlog": round(dl, 2), "cover": None if cover is None else round(cover, 2)}},
    ]
    return {"tests": tests, "predictions": []}


def h49():
    """H49: pitkät etäisyydet ja alueellinen kohtaanto seutukunnittain (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    meta = json.load(urllib.request.urlopen(PX + "tyonv/12r5.px", timeout=120))
    alue = next(v for v in meta["variables"] if v["code"] == "Alue")
    names = dict(zip(alue["values"], alue["valueTexts"]))
    sk = [c for c in alue["values"] if c.startswith("SK") and c not in ("SK211", "SK212", "SK213", "SK902", "SKJOU")]
    mk = [c for c in alue["values"] if c.startswith("MK") and c not in ("MK21", "MK91", "MKJO")]
    months = [f"{y}M{m:02d}" for y in range(2010, 2026) for m in range(1, 13)]
    tm = next(v for v in meta["variables"] if v["code"] == "timeperiod_m")["values"]
    months = [m for m in months if m in tm]
    _, d = px("tyonv/12r5.px", [("Alue", sk + mk), ("timeperiod_m", months), ("contentscode", ["TYOTTOMATLOPUSSA", "PITKAAIKAISTYOTTOMAT", "AVPAIKATLOPUSSA"])])
    def mean(a, c, y0, y1):
        xs = [d[(a, m, c)] for m in months if y0 <= int(m[:4]) <= y1 and (a, m, c) in d]
        return float(np.mean(xs))
    def block(areas, y0, y1):
        u = {a: mean(a, "TYOTTOMATLOPUSSA", y0, y1) for a in areas}; v = {a: mean(a, "AVPAIKATLOPUSSA", y0, y1) for a in areas}
        l = {a: mean(a, "PITKAAIKAISTYOTTOMAT", y0, y1) for a in areas}
        U, V = sum(u.values()), sum(v.values())
        mm = 0.5 * sum(abs(u[a] / U - v[a] / V) for a in areas)
        return u, v, l, mm
    def spearman(xv, yv):
        rk = lambda z: np.argsort(np.argsort(z)).astype(float)
        return float(np.corrcoef(rk(np.array(xv)), rk(np.array(yv)))[0, 1])
    u, v, l, mm = block(sk, 2010, 2019)
    rows = [{"id": a, "name": names[a].split(" ", 1)[1], "u": round(u[a]), "v": round(v[a]), "vu": round(v[a] / u[a], 3), "ltu": round(100 * l[a] / u[a], 1)} for a in sk if u[a] > 0 and v[a] > 0]
    xv = [math.log(r["vu"]) for r in rows]; yv = [r["ltu"] for r in rows]
    rho = spearman(xv, yv)
    rng = np.random.default_rng(49); perms = [spearman(xv, list(rng.permutation(yv))) for _ in range(5000)]
    p_ = float(np.mean([q <= rho for q in perms]))
    r1 = "tukee" if mm >= 0.25 else "kumoaa" if mm < 0.10 else "ei-ratkea"
    r2_ = "kumoaa" if rho >= 0 else "tukee" if (rho <= -0.3 and p_ < 0.05) else "ei-ratkea"
    u2, v2, l2, mm2 = block(sk, 2021, 2025)
    rho2 = spearman([math.log(v2[a] / u2[a]) for a in sk], [l2[a] / u2[a] for a in sk])
    _, _, _, mmk = block(mk, 2010, 2019)
    U, V, L_ = sum(u.values()), sum(v.values()), sum(l.values())
    hel = next(r for r in rows if r["id"] == "SK011")
    rank = sorted(rows, key=lambda r: -r["vu"]).index(hel) + 1
    tests = [
        {"id": "kohtaanto-indeksi", "design": "tasmallisyys", "result": r1, "date": today,
         "summary": f"Alueellinen kohtaanto-indeksi {len(rows)} seutukunnassa 2010–2019: {mm:.3f}. Vain {100*mm:.0f} % työttömistä pitäisi olla toisella seudulla, jotta työttömät jakautuisivat kuten avoimet paikat (maakunnittain {mmk:.3f}; 2021–2025 {mm2:.3f}).",
         "detail": {"mm": round(mm, 3), "mmMk": round(mmk, 3), "mmLate": round(mm2, 3), "n": len(rows), "U": round(U), "V": round(V), "ltuAll": round(100 * L_ / U, 1)}},
        {"id": "seutu-annos", "design": "annos", "result": r2_, "date": today,
         "summary": f"Seuduilla, joilla on enemmän avoimia paikkoja työtöntä kohden, ei ole vähemmän pitkäaikaistyöttömyyttä: Spearman ρ = {rho:+.2f} (permutaatio-p = {p_:.2f}; 2021–2025 ρ = {rho2:+.2f}). Helsingin seudulla avoimia paikkoja oli työtöntä kohden {hel['vu']:.2f} (sija {rank}/{len(rows)}) ja pitkäaikaistyöttömiä {hel['ltu']:.1f} % työttömistä (koko maa {100*L_/U:.1f} %)." if rho >= 0 else
                    f"Spearman ρ = {rho:+.2f} (permutaatio-p = {p_:.2f}; 2021–2025 ρ = {rho2:+.2f}). Helsingin seudulla avoimia paikkoja oli työtöntä kohden {hel['vu']:.2f} (sija {rank}/{len(rows)}) ja pitkäaikaistyöttömiä {hel['ltu']:.1f} % työttömistä (koko maa {100*L_/U:.1f} %).",
         "detail": {"rho": round(rho, 2), "p": round(p_, 3), "rhoLate": round(rho2, 2), "helsinki": hel, "helRank": rank, "rows": rows}},
    ]
    return {"tests": tests, "predictions": []}


def h50_52():
    """H50–H52: palkanmuodostus, paikallinen sopiminen ja liikenne (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    G = "geo=FI&geo=DK"
    # H50 T1: koulutusryhmittäinen pitkäaikaistyöttömyys 2021–2025
    _, lt = eurostat_multi("lfst_r_lfu2ltu", f"{G}&sex=T&age=Y15-74&unit=PC_UNE&sinceTimePeriod=2021&untilTimePeriod=2025")
    m = {(k[0], k[-1]): float(np.mean(list(v.values()))) for k, v in lt.items()}
    edu = {e: {c: round(m[(e, c)], 1) for c in ("FI", "DK")} for e in ("ED0-2", "ED3_4", "ED5-8", "TOTAL")}
    gl, gh = m[("ED0-2", "FI")] - m[("ED0-2", "DK")], m[("ED5-8", "FI")] - m[("ED5-8", "DK")]
    t1 = gl - gh
    r1 = "tukee" if t1 >= 3 else "kumoaa" if t1 <= 0 else "ei-ratkea"
    # H50 T2: palkkakäyrä 1996–2019
    _, w = eurostat_multi("nama_10_lp_ulc", f"{G}&na_item=D1_SAL_PER&unit=NAC&sinceTimePeriod=1995&untilTimePeriod=2019")
    _, hc = eurostat_multi("prc_hicp_aind", f"{G}&coicop=CP00&unit=INX_A_AVG&sinceTimePeriod=1995&untilTimePeriod=2019")
    # une_rt_a (15–74) alkaa vasta 2009: käytetään lfsa_urgan, ja HICP alkaa 1996, joten jakso on 1997–2019 (kirjattu poikkeama).
    _, un = eurostat_multi("lfsa_urgan", f"{G}&age=Y15-74&sex=T&citizen=TOTAL&unit=PC&sinceTimePeriod=1996&untilTimePeriod=2019")
    W = {k[-1]: v for k, v in w.items()}; P = {k[-1]: v for k, v in hc.items()}; Un = {k[-1]: v for k, v in un.items()}
    fit = {}
    for c in ("FI", "DK"):
        yrs = [y for y in range(1996, 2020) if all(y in d[c] and (y - 1) in d[c] for d in (W, P)) and y in Un[c]]
        g = np.array([100 * ((W[c][y] / P[c][y]) / (W[c][y - 1] / P[c][y - 1]) - 1) for y in yrs]); u = np.array([Un[c][y] for y in yrs])
        X = np.column_stack([np.ones(len(u)), u]); beta, res, *_ = np.linalg.lstsq(X, g, rcond=None)
        e = g - X @ beta; se = float(np.sqrt((e @ e) / (len(u) - 2) / ((u - u.mean()) @ (u - u.mean()))))
        fit[c] = {"b": round(float(beta[1]), 2), "se": round(se, 2), "n": len(yrs), "years": [yrs[0], yrs[-1]], "pts": [[y, round(float(uu), 1), round(float(gg), 2)] for y, uu, gg in zip(yrs, u, g)]}
    bdu = float(fit["FI"]["b"]) - float(fit["DK"]["b"])
    r2_ = "tukee" if bdu >= 0.3 else "kumoaa" if bdu <= 0 else "ei-ratkea"
    _, lw = eurostat_multi("earn_ses_pub1s", f"{G}&sex=T&sizeclas=GE10&unit=PC")
    lowp = {k[-1]: {y: v for y, v in sorted(vv.items())} for k, vv in lw.items()}
    h50 = {"tests": [
        {"id": "koulutus", "design": "tasmallisyys", "result": r1, "date": today,
         "summary": f"Pitkäaikaistyöttömien osuus työttömistä 2021–2025, Suomi / Tanska: matalasti koulutetut {edu['ED0-2']['FI']:.1f} / {edu['ED0-2']['DK']:.1f} %, korkeasti koulutetut {edu['ED5-8']['FI']:.1f} / {edu['ED5-8']['DK']:.1f} %. Ero Suomen haitaksi on matalasti koulutetuilla {gl:+.1f} ja korkeasti koulutetuilla {gh:+.1f} %-yks.; erotus {t1:+.1f} %-yks.",
         "detail": {"edu": edu, "gapLow": round(gl, 1), "gapHigh": round(gh, 1), "diff": round(t1, 1), "lowPay": lowp}},
        {"id": "palkkakayra", "design": "ajoitus", "result": r2_, "date": today,
         "summary": f"Reaaliansion vuosimuutos työttömyysasteen funktiona {fit['FI']['years'][0]}–{fit['FI']['years'][1]}: Suomi {fit['FI']['b']:+.2f} (keskivirhe {fit['FI']['se']:.2f}), Tanska {fit['DK']['b']:+.2f} ({fit['DK']['se']:.2f}) %-yks. työttömyysprosenttia kohden; erotus {bdu:+.2f}.",
         "detail": {"fit": fit, "diff": round(bdu, 2)}},
    ], "predictions": []}
    h51 = {"tests": [{"id": "sopimusjarjestelma", "design": "toisto", "result": "ei-testattu", "date": today,
                      "summary": "Ei testattu: sopimusjärjestelmän mittarit (OECD/AIAS ICTWSS) eivät ole saatavilla, eikä yritystason aineistoa paikallisista sopimuksista ole avoimena."}], "predictions": []}
    # H52: kuljetuspalvelujen suhteellinen hintataso
    _, pl = eurostat_multi("prc_ppp_ind", f"{G}&na_item=PLI_EU27_2020&ppp_cat=A010703&ppp_cat=A01&sinceTimePeriod=2010&untilTimePeriod=2019")
    PL = {(k[1], k[-1]): v for k, v in pl.items()}
    rel = {c: float(np.mean([PL[("A010703", c)][y] / PL[("A01", c)][y] for y in range(2010, 2020)])) for c in ("FI", "DK")}
    lvl = {c: {k: round(float(np.mean([PL[(k, c)][y] for y in range(2010, 2020)])), 1) for k in ("A010703", "A01")} for c in ("FI", "DK")}
    ratio = rel["FI"] / rel["DK"]
    r3 = "tukee" if ratio >= 1.05 else "kumoaa" if ratio <= 1.0 else "ei-ratkea"
    _, cm = eurostat_multi("lfso_19plwk28", f"{G}&deg_urb=TOTAL&isced11=TOTAL&age=Y15-74&sex=T&unit=THS_PER")
    C = {(k[2], k[-1]): v.get(2019) for k, v in cm.items()}
    durs = sorted(set(k[0] for k in C))
    h52 = {"tests": [{"id": "hinta", "design": "tasmallisyys", "result": r3, "date": today,
                      "summary": f"Kuljetuspalvelujen hintataso suhteessa kulutuksen hintatasoon 2010–2019: Suomi {rel['FI']:.2f}, Tanska {rel['DK']:.2f}; Suomi / Tanska = {ratio:.2f}. Kuljetuspalvelut olivat Suomessa suhteessa {'halvempia' if ratio < 1 else 'kalliimpia'} kuin Tanskassa.",
                      "detail": {"rel": {c: round(v, 3) for c, v in rel.items()}, "ratio": round(ratio, 3), "levels": lvl, "commute": {"durations": durs, "values": {f"{d}|{c}": C[(d, c)] for (d, c) in C}}}}],
           "predictions": []}
    return h50, h51, h52


def lfs_flows(ws, geos=None):
    """lfsi_long_q: {geo: {"2010-Q2": arvo}} (NSA, % lähtötilasta)."""
    unit = "PC_UNE" if ws.startswith("UNE") else "PC_EMP"
    g = "".join(f"&geo={x}" for x in geos) if geos else ""
    d = json.load(urllib.request.urlopen(f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/lfsi_long_q?wstatus={ws}&unit={unit}&s_adj=NSA&sex=T{g}&format=JSON&lang=en", timeout=180))
    ids, size = d["id"], d["size"]
    cats = [{v: k for k, v in d["dimension"][i]["category"]["index"].items()} for i in ids]
    out = {}
    for pos, v in d["value"].items():
        p_, idx = int(pos), []
        for s_ in reversed(size):
            idx.append(p_ % s_); p_ //= s_
        idx.reverse(); k = {ids[j]: cats[j][idx[j]] for j in range(len(ids))}
        out.setdefault(k["geo"], {})[k["time"]] = float(v)
    return out


def h53_55():
    """H53–H55: aktiiviset menot, Tanskan 2010 työttömyysturvauudistus, Suomen aktiivimalli (docs/naytto-rekisteri.md, 29.11.2026)."""
    today = str(date.today())
    qmean = lambda d, a, b: float(np.mean([v for q, v in d.items() if a <= q <= b])) if any(a <= q <= b for q in d) else None
    UE, UI = lfs_flows("UNE_EMP"), lfs_flows("UNE_INAC")
    # ——— H53 ———
    ACT = ["KND_PSJOB", "KND_VT", "CASH_P_VT_ALL", "CASH_LUMP_VT_ALL"]; PAS = ["CASH_P_UNE_FULL", "CASH_P_UNE_PART"]
    q = "&".join(f"spdep={x}" for x in ACT + PAS + ["SPR"])
    _, ex = eurostat_multi("spr_exp_fun", f"{q}&spscheme=TOTAL&spdepm=TOTAL&unit=MIO_PPS&sinceTimePeriod=2010&untilTimePeriod=2019")
    _, exg = eurostat_multi("spr_exp_fun", "geo=FI&geo=DK&spdep=SPR&spscheme=TOTAL&spdepm=TOTAL&unit=PC_GDP&sinceTimePeriod=2010&untilTimePeriod=2019")
    _, un = eurostat_multi("lfsa_ugad", "age=Y15-74&sex=T&duration=TOTAL&unit=THS_PER&sinceTimePeriod=2010&untilTimePeriod=2019")
    _, gp = eurostat_multi("nama_10_pc", "na_item=B1GQ&unit=CP_PPS_EU27_2020_HAB&sinceTimePeriod=2010&untilTimePeriod=2019")
    E = {}
    for k, v in ex.items():
        E.setdefault(k[-1], {}).setdefault(k[1], v)
    U = {k[-1]: v for k, v in un.items()}; GP = {k[-1]: v for k, v in gp.items()}
    def per_unemp(g, items):
        ys = [y for y in range(2010, 2020) if y in U.get(g, {}) and all(y in E[g].get(i, {}) for i in items if i in E[g]) and any(y in E[g].get(i, {}) for i in items)]
        if len(ys) < 6:
            return None
        return float(np.mean([sum(E[g].get(i, {}).get(y, 0.0) for i in items) * 1e6 / (U[g][y] * 1e3) for y in ys]))
    EU = ["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "EL", "ES", "FI", "FR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK", "NO", "IS", "CH"]
    rows = []
    for g in EU:
        if g not in E or g not in UE:
            continue
        a, pz = per_unemp(g, ACT), per_unemp(g, PAS); t = qmean(UE[g], "2010-Q1", "2019-Q4")
        gpc = float(np.mean([GP[g][y] for y in range(2010, 2020) if y in GP.get(g, {})])) if g in GP else None
        if a and a > 0 and pz and t is not None and gpc:
            rows.append({"geo": g, "act": round(a), "actRaw": a, "pas": round(pz), "ue": round(t, 1), "gdp": round(gpc)})
    fi = next(r for r in rows if r["geo"] == "FI"); dk = next(r for r in rows if r["geo"] == "DK")
    ratio = dk["actRaw"] / fi["actRaw"]
    r1 = "tukee" if ratio >= 1.5 else "kumoaa" if ratio <= 1.0 else "ei-ratkea"
    rk = lambda z: np.argsort(np.argsort(np.array(z))).astype(float)
    def partial(xv, yv, zv):
        X, Y, Z = rk(xv), rk(yv), rk(zv)
        A = np.column_stack([np.ones(len(Z)), Z])
        rx = X - A @ np.linalg.lstsq(A, X, rcond=None)[0]; ry = Y - A @ np.linalg.lstsq(A, Y, rcond=None)[0]
        return float(np.corrcoef(rx, ry)[0, 1])
    xa = [math.log(r["actRaw"]) for r in rows]; ya = [r["ue"] for r in rows]; za = [math.log(r["gdp"]) for r in rows]
    rho = partial(xa, ya, za); rho_raw = float(np.corrcoef(rk(xa), rk(ya))[0, 1])
    rng = np.random.default_rng(53); perm = [partial(xa, list(rng.permutation(ya)), za) for _ in range(5000)]
    pval = float(np.mean([p_ >= rho for p_ in perm]))
    r2_ = "tukee" if (rho >= 0.3 and pval < 0.05) else "kumoaa" if rho <= 0 else "ei-ratkea"
    gdp_share = {k[-1]: round(float(np.mean(list(v.values()))), 2) for k, v in exg.items()}
    actshare = {g: round(100 * r["act"] / (r["act"] + r["pas"]), 1) for g, r in (("FI", fi), ("DK", dk))}
    h53 = {"tests": [
        {"id": "menot", "design": "tasmallisyys", "result": r1, "date": today,
         "summary": f"Aktiiviset työttömyysmenot (työnvälitys, koulutus, koulutustuki) työtöntä kohden 2010–2019: Tanska {dk['act']:_} ja Suomi {fi['act']:_} PPS-euroa vuodessa; suhde {ratio:.2f}. Passiiviset menot: Tanska {dk['pas']:_}, Suomi {fi['pas']:_}.".replace("_", " "),
         "detail": {"fi": {k: v for k, v in fi.items() if k != "actRaw"}, "dk": {k: v for k, v in dk.items() if k != "actRaw"}, "ratio": round(ratio, 2), "actShare": actshare, "pcGdp": gdp_share}},
        {"id": "maat", "design": "toisto", "result": r2_, "date": today,
         "summary": f"{len(rows)} Euroopan maata: aktiiviset menot työtöntä kohden ja siirtymä työttömyydestä työhön, osittainen Spearman (BKT/asukas vakioitu) ρ = {rho:+.2f} (permutaatio-p = {pval:.2f}); ilman vakiointia ρ = {rho_raw:+.2f}.",
         "detail": {"rho": round(rho, 2), "p": round(pval, 3), "rhoRaw": round(rho_raw, 2), "n": len(rows), "rows": [{k: v for k, v in r.items() if k != "actRaw"} for r in rows]}},
    ], "predictions": []}
    # ——— H54 ———
    _, du = eurostat_multi("lfsa_ugad", "geo=DK&geo=SE&geo=FI&age=Y15-74&sex=T&unit=THS_PER&duration=TOTAL&duration=M24-47&duration=M_GE48&sinceTimePeriod=2010&untilTimePeriod=2016")
    D = {}
    for k, v in du.items():
        D.setdefault(k[-1], {})[k[3]] = v
    def sh24(g, ys):
        return float(np.mean([100 * (D[g]["M24-47"][y] + D[g]["M_GE48"].get(y, 0)) / D[g]["TOTAL"][y] for y in ys]))
    pre, post = [2010, 2011], [2013, 2014, 2015, 2016]
    ch = {g: sh24(g, post) - sh24(g, pre) for g in ("DK", "SE", "FI")}
    lv = {g: [round(sh24(g, pre), 1), round(sh24(g, post), 1)] for g in ("DK", "SE", "FI")}
    d1 = {c: ch["DK"] - ch[c] for c in ("SE", "FI")}
    t1 = "tukee" if all(v <= -2 for v in d1.values()) else "kumoaa" if d1["SE"] >= 0 else "ei-ratkea"
    fl = lambda d, g: (qmean(d[g], "2013-Q1", "2016-Q4") - qmean(d[g], "2010-Q2", "2011-Q4"))
    che = {g: fl(UE, g) for g in ("DK", "SE", "FI")}; chi = {g: fl(UI, g) for g in ("DK", "SE", "FI")}
    lve = {g: [round(qmean(UE[g], "2010-Q2", "2011-Q4"), 1), round(qmean(UE[g], "2013-Q1", "2016-Q4"), 1)] for g in ("DK", "SE", "FI")}
    lvi = {g: [round(qmean(UI[g], "2010-Q2", "2011-Q4"), 1), round(qmean(UI[g], "2013-Q1", "2016-Q4"), 1)] for g in ("DK", "SE", "FI")}
    d2 = {c: che["DK"] - che[c] for c in ("SE", "FI")}; d2i = {c: chi["DK"] - chi[c] for c in ("SE", "FI")}
    t2 = "tukee" if all(v >= 2 for v in d2.values()) else "kumoaa" if d2["SE"] <= 0 else "ei-ratkea"
    _, br = eurostat_multi("lfsa_ugadra", "geo=DK&geo=FI&geo=SE&age=Y15-74&sex=T&unit=PC&regis_es=UNE_BEN&duration=M_GE24&duration=M_LT12&sinceTimePeriod=2008&untilTimePeriod=2019")
    ben = {f"{k[-1]}|{k[4]}": {y: v for y, v in sorted(vv.items())} for k, vv in br.items()}
    f1 = lambda v: "0.0" if round(v, 1) == 0 else f"{v:+.1f}"
    h54 = {"tests": [
        {"id": "kesto24", "design": "tasmallisyys", "result": t1, "date": today,
         "summary": f"Vähintään 24 kk työttömänä olleiden osuus työttömistä, 2010–2011 → 2013–2016: Tanska {lv['DK'][0]:.1f} → {lv['DK'][1]:.1f} %, Ruotsi {lv['SE'][0]:.1f} → {lv['SE'][1]:.1f} %, Suomi {lv['FI'][0]:.1f} → {lv['FI'][1]:.1f} %. Tanskan muutos miinus vertailumaan: Ruotsiin {f1(d1['SE'])}, Suomeen {f1(d1['FI'])} %-yks.",
         "detail": {"levels": lv, "diff": {c: round(v, 1) for c, v in d1.items()}}},
        {"id": "siirtyma", "design": "luonnollinen", "result": t2, "date": today,
         "summary": f"Työttömistä seuraavalla neljänneksellä töissä, 2010–2011 → 2013–2016: Tanska {lve['DK'][0]:.1f} → {lve['DK'][1]:.1f} %, Ruotsi {lve['SE'][0]:.1f} → {lve['SE'][1]:.1f} %, Suomi {lve['FI'][0]:.1f} → {lve['FI'][1]:.1f} %. Tanskan muutos miinus vertailumaan: Ruotsiin {f1(d2['SE'])}, Suomeen {f1(d2['FI'])} %-yks. Työvoiman ulkopuolelle siirtyneet: Tanskan ero Ruotsiin {f1(d2i['SE'])}, Suomeen {f1(d2i['FI'])} %-yks.",
         "detail": {"levelsUE": lve, "levelsUI": lvi, "diff": {c: round(v, 1) for c, v in d2.items()}, "diffInac": {c: round(v, 1) for c, v in d2i.items()}, "benefit": ben}},
    ], "predictions": []}
    # ——— H55 ———
    fe = lambda g, d: qmean(d[g], "2018-Q1", "2019-Q4") - qmean(d[g], "2016-Q1", "2017-Q4")
    lv5 = {g: [round(qmean(UE[g], "2016-Q1", "2017-Q4"), 1), round(qmean(UE[g], "2018-Q1", "2019-Q4"), 1)] for g in ("FI", "DK", "SE")}
    dd = fe("FI", UE) - (fe("DK", UE) + fe("SE", UE)) / 2; ddi = fe("FI", UI) - (fe("DK", UI) + fe("SE", UI)) / 2
    t5 = "tukee" if dd >= 2 else "kumoaa" if dd <= 0 else "ei-ratkea"
    # Kuvaileva: ennakkotrendi 2014–2015 → 2016–2017 ja vuosisarjat (ei vaikuta tulokseen).
    pt = lambda g: qmean(UE[g], "2016-Q1", "2017-Q4") - qmean(UE[g], "2014-Q1", "2015-Q4")
    pre5 = pt("FI") - (pt("DK") + pt("SE")) / 2
    annual = {g: [[y, round(float(np.mean([UE[g][f"{y}-Q{k}"] for k in range(1, 5)])), 1)] for y in range(2011, 2025) if all(f"{y}-Q{k}" in UE[g] for k in range(1, 5))] for g in ("FI", "DK", "SE")}
    h55 = {"tests": [
        {"id": "aktiivimalli", "design": "luonnollinen", "result": t5, "date": today,
         "summary": f"Työttömistä seuraavalla neljänneksellä töissä, 2016–2017 → 2018–2019: Suomi {lv5['FI'][0]:.1f} → {lv5['FI'][1]:.1f} %, Tanska {lv5['DK'][0]:.1f} → {lv5['DK'][1]:.1f} %, Ruotsi {lv5['SE'][0]:.1f} → {lv5['SE'][1]:.1f} %. Suomen muutos miinus vertailumaiden {f1(dd)} %-yks.; työvoiman ulkopuolelle siirtyneissä {f1(ddi)} %-yks.",
         "detail": {"levels": lv5, "diff": round(dd, 1), "diffInac": round(ddi, 1), "preTrend": round(pre5, 1), "annual": annual}},
    ], "predictions": []}
    return h53, h54, h55


def eurostat_q(dataset, params):
    """Kuten eurostat_multi, mutta aika säilyy merkkijonona (esim. 2015-Q1)."""
    d = json.load(urllib.request.urlopen(f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/{dataset}?{params}&format=JSON&lang=en", timeout=180))
    ids, size = d["id"], d["size"]
    cats = [{v: k for k, v in d["dimension"][i]["category"]["index"].items()} for i in ids]
    out = {}
    for pos, v in d["value"].items():
        p_, idx = int(pos), []
        for s_ in reversed(size):
            idx.append(p_ % s_); p_ //= s_
        idx.reverse(); k = {ids[j]: cats[j][idx[j]] for j in range(len(ids))}
        out.setdefault(tuple(k[i] for i in ids if i not in ("time", "freq")), {})[k["time"]] = float(v)
    return ids, out


def h56_57():
    """H56 (Beveridge-käyrä) ja H57 (luova tuho) (docs/naytto-rekisteri.md, 30.11.2026)."""
    today = str(date.today())
    # ——— H56 T1: työnvälitystilasto ———
    meta = json.load(urllib.request.urlopen(PX + "tyonv/12r5.px", timeout=120))
    tm = next(v for v in meta["variables"] if v["code"] == "timeperiod_m")["values"]
    months = [m for m in tm if 2009 <= int(m[:4]) <= 2025]
    _, d = px("tyonv/12r5.px", [("Alue", ["SSS"]), ("timeperiod_m", months), ("contentscode", ["TYOTTOMATLOPUSSA", "AVPAIKATLOPUSSA", "TYOVOIMATK"])])
    yr = {}
    for (a, m, c), v in d.items():
        yr.setdefault(int(m[:4]), {}).setdefault(c, []).append(v)
    reg = {}
    for y, cs in sorted(yr.items()):
        if all(len(cs.get(c, [])) == 12 for c in ("TYOTTOMATLOPUSSA", "AVPAIKATLOPUSSA", "TYOVOIMATK")):
            lf = float(np.mean(cs["TYOVOIMATK"]))
            u, v = 100 * float(np.mean(cs["TYOTTOMATLOPUSSA"])) / lf, 100 * float(np.mean(cs["AVPAIKATLOPUSSA"])) / lf
            reg[y] = {"u": round(u, 2), "v": round(v, 3), "idx": math.log(u) + math.log(v)}
    pos = lambda S, ys: float(np.mean([S[y]["idx"] for y in ys]))
    t1 = pos(reg, range(2015, 2020)) - pos(reg, range(2009, 2012))
    r1 = "tukee" if t1 >= 0.15 else "kumoaa" if t1 <= 0 else "ei-ratkea"
    late = pos(reg, [y for y in range(2021, 2026) if y in reg]) - pos(reg, range(2015, 2020))
    # ——— H56 T2: Eurostat, Suomi vs. Tanska ———
    # Tanska julkaisee avoimet paikat vain aloilta B–N, joten käytetään molemmille B–N:ää (kirjattu poikkeama).
    _, jv = eurostat_q("jvs_q_nace2", "geo=FI&geo=DK&nace_r2=B-N&indic_em=JVR&s_adj=NSA&sinceTimePeriod=2009-Q1&untilTimePeriod=2019-Q4")
    _, ur = eurostat_q("une_rt_q", "geo=FI&geo=DK&age=Y15-74&sex=T&unit=PC_ACT&s_adj=SA&sinceTimePeriod=2009-Q1&untilTimePeriod=2019-Q4")
    sizes = {}
    for k in jv:
        sizes.setdefault(k[-1], set()).add(k[2])
    size = "TOTAL" if all("TOTAL" in sizes.get(g, set()) for g in ("FI", "DK")) else "GE10"
    V = {k[-1]: v for k, v in jv.items() if k[2] == size}; U = {k[-1]: v for k, v in ur.items()}
    ann = {}
    for g in ("FI", "DK"):
        for y in range(2009, 2020):
            qs = [f"{y}-Q{i}" for i in range(1, 5)]
            if all(q in V[g] for q in qs) and all(q in U[g] for q in qs):
                u, v = float(np.mean([U[g][q] for q in qs])), float(np.mean([V[g][q] for q in qs]))
                ann.setdefault(g, {})[y] = {"u": round(u, 2), "v": round(v, 2), "idx": math.log(u) + math.log(v)}
    common = sorted(set(ann["FI"]) & set(ann["DK"]))
    first = [y for y in common if y < 2015][:2]
    ch = {g: pos(ann[g], range(2015, 2020)) - pos(ann[g], first) for g in ("FI", "DK")}
    t2 = ch["FI"] - ch["DK"]
    r2_ = "tukee" if t2 >= 0.15 else "kumoaa" if t2 <= 0 else "ei-ratkea"
    # Kuvaileva herkkyys: Suomen avointen paikkojen aste putoaa 2012 → 2013 (mahdollinen menetelmäkatko); lähtöjakso 2013–2014.
    chs = {g: pos(ann[g], range(2015, 2020)) - pos(ann[g], [2013, 2014]) for g in ("FI", "DK")}
    strip = lambda S: {str(y): {"u": x["u"], "v": x["v"], "idx": round(x["idx"], 3)} for y, x in S.items()}
    h56 = {"tests": [
        {"id": "rekisteri", "design": "tasmallisyys", "result": r1, "date": today,
         "summary": f"Työnvälitystilasto: työttömyysaste {np.mean([reg[y]['u'] for y in range(2009, 2012)]):.1f} → {np.mean([reg[y]['u'] for y in range(2015, 2020)]):.1f} % ja avointen paikkojen aste {np.mean([reg[y]['v'] for y in range(2009, 2012)]):.2f} → {np.mean([reg[y]['v'] for y in range(2015, 2020)]):.2f} % (2009–2011 → 2015–2019). Beveridge-käyrän sijaintiluku muuttui {t1:+.2f}.",
         "detail": {"shift": round(t1, 2), "lateShift": round(late, 2), "years": strip(reg)}},
        {"id": "tanska", "design": "toisto", "result": r2_, "date": today,
         "summary": f"Eurostat ({first[0]}–{first[-1]} → 2015–2019): sijaintiluvun muutos Suomi {ch['FI']:+.2f}, Tanska {ch['DK']:+.2f}; erotus {t2:+.2f}.",
         "detail": {"size": size, "first": first, "change": {g: round(v, 2) for g, v in ch.items()}, "diff": round(t2, 2), "sens": {"change": {g: round(v, 2) for g, v in chs.items()}, "diff": round(chs["FI"] - chs["DK"], 2)}, "years": {g: strip(ann[g]) for g in ("FI", "DK")}}},
    ], "predictions": []}
    # ——— H57 ———
    SEC = ["C", "F", "G", "H", "I", "J", "M", "N"]
    q = "&".join(f"nace_r2={x}" for x in ["B-N_X_K642"] + SEC) + "&" + "&".join(f"indic_sb={x}" for x in ["V16910", "V16920", "V16930", "V97020", "V97030", "V97041", "V11910", "V11920", "V11930"])
    _, bd = eurostat_multi("bd_9bd_sz_cl_r2", f"geo=FI&geo=DK&{q}&sinceTimePeriod=2010&untilTimePeriod=2019")
    B_ = {}
    for k, v in bd.items():
        ind, sz, nace, g = k[0], k[1], k[2], k[-1]
        B_.setdefault((g, nace, sz), {})[ind] = v
    def realloc(g, nace, ys):
        x = B_.get((g, nace, "TOTAL"), {})
        return float(np.mean([100 * (x["V16920"][y] + x["V16930"][y]) / x["V16910"][y] for y in ys]))
    def years_ok(nace):
        ok = [y for y in range(2010, 2020) if all(y in B_.get((g, nace, "TOTAL"), {}).get(i, {}) for g in ("FI", "DK") for i in ("V16910", "V16920", "V16930"))]
        return ok
    ys0 = years_ok("B-N_X_K642")
    tot = {g: realloc(g, "B-N_X_K642", ys0) for g in ("FI", "DK")}
    d1 = tot["DK"] - tot["FI"]
    q1 = "tukee" if d1 >= 1 else "kumoaa" if d1 <= 0 else "ei-ratkea"
    secs = []
    for s_ in SEC:
        ys = years_ok(s_)
        if len(ys) >= 6:
            fi_, dk_ = realloc("FI", s_, ys), realloc("DK", s_, ys)
            secs.append({"id": s_, "fi": round(fi_, 1), "dk": round(dk_, 1), "n": len(ys)})
    wins = sum(1 for r in secs if r["dk"] > r["fi"])
    q2 = "tukee" if wins >= 6 else "kumoaa" if wins <= 3 else "ei-ratkea"
    rate = lambda g, ind: round(float(np.mean([B_[(g, "B-N_X_K642", "TOTAL")][ind][y] for y in ys0 if y in B_[(g, "B-N_X_K642", "TOTAL")].get(ind, {})])), 1)
    def emp_churn(g):
        vals = []
        for y in ys0:
            a = sum(B_.get((g, "B-N_X_K642", sz), {}).get("V11910", {}).get(y, 0) for sz in ("1-4", "5-9", "GE10"))
            b = sum(B_.get((g, "B-N_X_K642", sz), {}).get("V11920", {}).get(y, 0) for sz in ("1-4", "5-9", "GE10"))
            c = sum(B_.get((g, "B-N_X_K642", sz), {}).get("V11930", {}).get(y, 0) for sz in ("1-4", "5-9", "GE10"))
            if a:
                vals.append(100 * (b + c) / a)
        return round(float(np.mean(vals)), 1) if vals else None
    desc = {g: {"birth": rate(g, "V97020"), "death": rate(g, "V97030"), "surv1": rate(g, "V97041"), "empChurn": emp_churn(g)} for g in ("FI", "DK")}
    h57 = {"tests": [
        {"id": "kohdentuminen", "design": "tasmallisyys", "result": q1, "date": today,
         "summary": f"Syntyneiden ja kuolleiden yritysten työlliset suhteessa kaikkiin työllisiin, yrityssektori {ys0[0]}–{ys0[-1]}: Tanska {tot['DK']:.1f} %, Suomi {tot['FI']:.1f} %; erotus {d1:+.1f} %-yks.",
         "detail": {"years": ys0, "total": {g: round(v, 1) for g, v in tot.items()}, "diff": round(d1, 1), "desc": desc}},
        {"id": "toimialat", "design": "toisto", "result": q2, "date": today,
         "summary": f"Toimialoittain Tanskassa uudelleenkohdentuminen oli suurempi {wins}/{len(secs)} alalla.",
         "detail": {"wins": wins, "rows": secs}},
    ], "predictions": []}
    return h56, h57


def h58_59():
    """H58 (valtion velkaero) ja H59 (velan käyttö) (docs/naytto-rekisteri.md, 30.11.2026)."""
    today = str(date.today())
    G = ("FI", "DK", "SE"); geos = "&".join(f"geo={g}" for g in G)
    _, dq = eurostat_q("gov_10q_ggdebt", f"{geos}&na_item=GD&sector=S1311&sector=S13&unit=PC_GDP&sinceTimePeriod=2008-Q1")
    DEBT = {(k[-1], k[1]): {int(q[:4]): v for q, v in vv.items() if q.endswith("Q4")} for k, vv in dq.items()}
    _, mn = eurostat_multi("gov_10a_main", f"{geos}&na_item=B9&na_item=D41PAY&sector=S1311&sector=S13&sector=S1313&unit=PC_GDP&sinceTimePeriod=2008")
    # Rahoitusjäämä (B9) EDP-taulusta: gov_10a_main:sta puuttuu Tanskan valtion B9 2024 (kirjattu poikkeama).
    _, ed = eurostat_multi("gov_10dd_edpt1", f"{geos}&na_item=B9&na_item=D41PAY&sector=S13&sector=S1311&sector=S1313&unit=PC_GDP&sinceTimePeriod=2008")
    MN = {(k[-1], k[1], k[2]): v for k, v in mn.items()}
    for k, v in ed.items():
        if k[2] == "B9" or (k[-1], k[1], k[2]) not in MN:
            MN[(k[-1], k[1], k[2])] = v
    _, gd = eurostat_multi("nama_10_gdp", f"{geos}&na_item=B1GQ&unit=CP_MNAC&sinceTimePeriod=2008")
    Y = {k[-1]: v for k, v in gd.items()}
    def decomp(g, sec, y1=2024):
        b = DEBT[(g, sec)]; pd = it = gr = 0.0
        for t in range(2009, y1 + 1):
            gg = Y[g][t] / Y[g][t - 1] - 1
            pd += -(MN[(g, sec, "B9")][t] + MN[(g, sec, "D41PAY")][t]); it += MN[(g, sec, "D41PAY")][t]; gr += -b[t - 1] * gg / (1 + gg)
        tot = b[y1] - b[2008]
        return {"d2008": round(b[2008], 1), "d2024": round(b[y1], 1), "total": round(tot, 1), "primary": round(pd, 1), "interest": round(it, 1), "growth": round(gr, 1), "other": round(tot - pd - it - gr, 1)}
    dc = {g: decomp(g, "S1311") for g in G}; dc13 = {g: decomp(g, "S13") for g in G}
    share = {c: (dc["FI"]["primary"] - dc[c]["primary"]) / (dc["FI"]["total"] - dc[c]["total"]) for c in ("DK", "SE")}
    r1 = "tukee" if all(v >= 0.5 for v in share.values()) else "kumoaa" if all(v < 0.25 for v in share.values()) else "ei-ratkea"
    pb = {g: {t: round(MN[(g, "S1311", "B9")][t] + MN[(g, "S1311", "D41PAY")][t], 2) for t in (2017, 2018, 2019)} for g in G}
    neg = lambda g: sum(1 for v in pb[g].values() if v < 0); posn = lambda g: sum(1 for v in pb[g].values() if v > 0)
    r2_ = "tukee" if (neg("FI") >= 2 and posn("DK") >= 2 and posn("SE") >= 2) else "kumoaa" if posn("FI") >= 2 else "ei-ratkea"
    cl = {g: round(sum(MN[(g, "S1311", "B9")][t] + MN[(g, "S1313", "B9")][t] for t in range(2009, 2025)), 1) for g in G}
    h58 = {"tests": [
        {"id": "hajotelma", "design": "tasmallisyys", "result": r1, "date": today,
         "summary": f"Valtion velka 2008 → 2024: Suomi {dc['FI']['d2008']:.1f} → {dc['FI']['d2024']:.1f}, Tanska {dc['DK']['d2008']:.1f} → {dc['DK']['d2024']:.1f}, Ruotsi {dc['SE']['d2008']:.1f} → {dc['SE']['d2024']:.1f} % BKT:sta. Perusalijäämän kertymä Suomi {dc['FI']['primary']:+.1f}, Tanska {dc['DK']['primary']:+.1f}, Ruotsi {dc['SE']['primary']:+.1f}; osuus velkaerosta Tanskaan {100*share['DK']:.0f} % ja Ruotsiin {100*share['SE']:.0f} %.",
         "detail": {"central": dc, "general": dc13, "share": {c: round(v, 2) for c, v in share.items()}, "centralLocalB9": cl,
                    "series": {g: sorted([y, round(v, 1)] for y, v in DEBT[(g, "S1311")].items() if 2008 <= y <= 2024) for g in G}}},
        {"id": "hyvat-vuodet", "design": "ajoitus", "result": r2_, "date": today,
         "summary": f"Valtion perusjäämä 2017–2019 (% BKT:sta): Suomi {', '.join(f'{v:+.1f}' for v in pb['FI'].values())}; Tanska {', '.join(f'{v:+.1f}' for v in pb['DK'].values())}; Ruotsi {', '.join(f'{v:+.1f}' for v in pb['SE'].values())}.",
         "detail": {"primary": {g: {str(t): v for t, v in pb[g].items()} for g in G}}},
    ], "predictions": []}
    # ——— H59 ———
    CF = ["GF10", "GF1002", "GF1005", "GF09", "GF0105", "GF0204", "GF0305", "GF0406", "GF0507", "GF0605", "GF0705", "GF0805", "GF0907", "GF1008"]
    _, cf = eurostat_multi("gov_10a_exp", f"{geos}&sector=S13&unit=PC_GDP&na_item=TE&" + "&".join(f"cofog99={x}" for x in CF) + "&sinceTimePeriod=2008")
    _, iv = eurostat_multi("gov_10a_main", f"{geos}&sector=S13&unit=PC_GDP&na_item=P51G&sinceTimePeriod=2008")
    C = {}
    for k, v in cf.items():
        C[(k[-1], next(x for x in k if str(x).startswith("GF")))] = v
    IV = {k[-1]: v for k, v in iv.items()}
    yl = min(max(C[(g, "GF10")]) for g in G); yl = min(yl, min(max(IV[g]) for g in G))
    def comp(g, y):
        maint = C[(g, "GF10")][y] - C[(g, "GF1002")][y]; build_ = IV[g][y] + C[(g, "GF09")][y]
        rd = sum(C.get((g, x), {}).get(y, 0.0) for x in CF if x not in ("GF10", "GF1002", "GF1005", "GF09"))
        return {"maint": round(maint, 2), "build": round(build_, 2), "old": round(C[(g, "GF1002")][y], 2), "unemp": round(C[(g, "GF1005")][y], 2), "inv": round(IV[g][y], 2), "edu": round(C[(g, "GF09")][y], 2), "rd": round(rd, 2)}
    lv = {g: {"2008": comp(g, 2008), str(yl): comp(g, yl)} for g in G}
    net = {g: (lv[g][str(yl)]["maint"] - lv[g]["2008"]["maint"]) - (lv[g][str(yl)]["build"] - lv[g]["2008"]["build"]) for g in G}
    q1 = "tukee" if net["FI"] >= 1.0 else "kumoaa" if net["FI"] <= 0 else "ei-ratkea"
    dd = {c: net["FI"] - net[c] for c in ("DK", "SE")}
    q2 = "tukee" if all(v >= 1.0 for v in dd.values()) else "kumoaa" if any(v <= 0 for v in dd.values()) else "ei-ratkea"
    ch = lambda g, k: lv[g][str(yl)][k] - lv[g]["2008"][k]
    h59 = {"tests": [
        {"id": "suomi", "design": "tasmallisyys", "result": q1, "date": today,
         "summary": f"Suomi 2008 → {yl}, % BKT:sta: ylläpitävät menot (sosiaaliturva ilman vanhuutta) {lv['FI']['2008']['maint']:.1f} → {lv['FI'][str(yl)]['maint']:.1f}, rakentavat menot (investoinnit + koulutus) {lv['FI']['2008']['build']:.1f} → {lv['FI'][str(yl)]['build']:.1f}; erotus {net['FI']:+.1f} %-yks.",
         "detail": {"year": yl, "levels": lv, "net": {g: round(v, 2) for g, v in net.items()}}},
        {"id": "vertailu", "design": "toisto", "result": q2, "date": today,
         "summary": f"Sama erotus Tanskassa {net['DK']:+.1f} ja Ruotsissa {net['SE']:+.1f} %-yks.; Suomi miinus Tanska {dd['DK']:+.1f}, miinus Ruotsi {dd['SE']:+.1f}. Vanhuusmenojen muutos: Suomi {ch('FI','old'):+.1f}, Tanska {ch('DK','old'):+.1f}, Ruotsi {ch('SE','old'):+.1f}.",
         "detail": {"diff": {c: round(v, 2) for c, v in dd.items()}}},
    ], "predictions": []}
    return h58, h59


def ameco(var, countries=("FIN", "DNK", "SWE"), years=range(2008, 2026)):
    """AMECO (EU-komissio) wq-rajapinta: {ISO2: {vuosi: arvo}}. Taulukko on HTML:ää."""
    url = f"https://ec.europa.eu/economy_finance/ameco/wq/series?fullVariable={var}&countries={','.join(countries)}&years={','.join(map(str, years))}&Lastyear=0&Yearorder=ASC"
    t = urllib.request.urlopen(url, timeout=120).read().decode("utf-8")
    head = re.findall(r"<th>([^<]*)</th>", t.split("</thead>")[0])[3:]
    iso = {"Finland": "FI", "Denmark": "DK", "Sweden": "SE"}
    out = {}
    for row in re.findall(r"<tr>(.*?)</tr>", t.split("<tbody>")[1], re.S):
        cells = re.findall(r"<td[^>]*>([^<]*)</td>", row)
        if not cells or cells[0] not in iso:
            continue
        out[iso[cells[0]]] = {int(y): float(v) for y, v in zip(head, cells[3:]) if v.strip() not in ("", "NA")}
    return out


def h60_61():
    """H60 (vanhuusmenot ja valtion alijäämä) ja H61 (rakenteellinen alijäämä) (docs/naytto-rekisteri.md, 30.11.2026)."""
    today = str(date.today())
    G = ("FI", "DK", "SE"); geos = "&".join(f"geo={g}" for g in G)
    _, oa = eurostat_multi("gov_10a_exp", f"{geos}&cofog99=GF1002&na_item=TE&unit=PC_GDP&sector=S13&sector=S1311&sector=S1313&sector=S1314&sinceTimePeriod=2008")
    OA = {(k[-1], k[1]): v for k, v in oa.items()}
    _, ed = eurostat_multi("gov_10dd_edpt1", f"{geos}&na_item=B9&sector=S1311&unit=PC_GDP&sinceTimePeriod=2008")
    _, ip = eurostat_multi("gov_10a_main", f"{geos}&na_item=D41PAY&na_item=B9&sector=S1311&sector=S1314&unit=PC_GDP&sinceTimePeriod=2008")
    B9 = {k[-1]: v for k, v in ed.items()}; IP = {(k[-1], k[1], k[2]): v for k, v in ip.items()}
    pb = lambda g, y: B9[g][y] + IP[(g, "S1311", "D41PAY")][y]
    late = [2022, 2023, 2024]
    m = lambda d: float(np.mean([d[y] for y in late]))
    res = {}
    for g in G:
        dpb = pb(g, 2008) - float(np.mean([pb(g, y) for y in late]))  # heikkeneminen (+ = heikompi)
        doa = {sec: m(OA[(g, sec)]) - OA[(g, sec)][2008] for sec in ("S13", "S1311", "S1313", "S1314") if (g, sec) in OA}
        res[g] = {"pbDeter": round(dpb, 2), "oa": {k: round(v, 2) for k, v in doa.items()},
                  "series": {sec: {str(y): round(v, 2) for y, v in sorted(OA[(g, sec)].items())} for sec in ("S1311", "S1313", "S1314") if (g, sec) in OA}}
    ratio = res["FI"]["oa"]["S1311"] / res["FI"]["pbDeter"] if res["FI"]["pbDeter"] > 0 else None
    r1 = "ei-ratkea" if ratio is None else "tukee" if ratio >= 0.5 else "kumoaa" if ratio < 0.25 else "ei-ratkea"
    fi = res["FI"]
    h60 = {"tests": [{"id": "valtio", "design": "tasmallisyys", "result": r1, "date": today,
        "summary": f"Suomi 2008 → 2022–2024, %-yks. BKT:sta: valtion perusjäämä heikkeni {fi['pbDeter']:.1f}. Vanhuusmenot kasvoivat valtiolla {fi['oa']['S1311']:+.1f}, sosiaaliturvarahastoissa (työeläke, Kela) {fi['oa']['S1314']:+.1f} ja paikallishallinnossa {fi['oa']['S1313']:+.1f} (koko julkinen talous {fi['oa']['S13']:+.1f}). Valtion vanhuusmenojen kasvu / perusjäämän heikkeneminen = {ratio:.2f}.",
        "detail": {"ratio": round(ratio, 2) if ratio is not None else None, "countries": res}}], "predictions": []}
    # ——— H61 ———
    spb = ameco("1.0.319.0.UBLGBPS"); sb = ameco("1.0.319.0.UBLGAPS"); gap = ameco("1.0.0.0.AVGDGP")
    avg = lambda d, ys: float(np.mean([d[y] for y in ys]))
    ys = range(2015, 2020)
    t1 = {g: avg(spb[g], ys) for g in G}
    q1 = "tukee" if (t1["FI"] < 0 and t1["FI"] <= t1["DK"] - 1 and t1["FI"] <= t1["SE"] - 1) else "kumoaa" if (t1["FI"] >= t1["DK"] or t1["FI"] >= t1["SE"]) else "ei-ratkea"
    ss = {g: avg(IP[(g, "S1314", "B9")], ys) for g in G}
    adj = {g: t1[g] - ss[g] for g in G}
    q2 = "tukee" if (adj["FI"] <= -1 and adj["DK"] >= adj["FI"] + 2 and adj["SE"] >= adj["FI"] + 2) else "kumoaa" if adj["FI"] >= 0 else "ei-ratkea"
    ser = {g: {str(y): round(v, 2) for y, v in sorted(spb[g].items())} for g in G}
    f2 = lambda v: f"{v:+.1f}"
    h61 = {"tests": [
        {"id": "rakenteellinen", "design": "tasmallisyys", "result": q1, "date": today,
         "summary": f"Rakenteellinen perusjäämä (AMECO, julkinen talous), keskiarvo 2015–2019: Suomi {f2(t1['FI'])}, Tanska {f2(t1['DK'])}, Ruotsi {f2(t1['SE'])} % potentiaalisesta BKT:sta.",
         "detail": {"avg": {g: round(v, 2) for g, v in t1.items()}, "series": ser,
                    "sb": {g: {str(y): round(v, 2) for y, v in sorted(sb[g].items())} for g in G},
                    "gap": {g: {str(y): round(v, 2) for y, v in sorted(gap[g].items())} for g in G}}},
        {"id": "ilman-rahastoja", "design": "tasmallisyys", "result": q2, "date": today,
         "summary": f"Ilman sosiaaliturvarahastojen ylijäämää (Suomi {f2(ss['FI'])}, Tanska {f2(ss['DK'])}, Ruotsi {f2(ss['SE'])} % BKT:sta): Suomi {f2(adj['FI'])}, Tanska {f2(adj['DK'])}, Ruotsi {f2(adj['SE'])}.",
         "detail": {"ssFunds": {g: round(v, 2) for g, v in ss.items()}, "adj": {g: round(v, 2) for g, v in adj.items()}}},
    ], "predictions": []}
    return h60, h61


def h62():
    """H62 ja H62b: valtion perusjäämän heikkeneminen, tulot vai menot (docs/naytto-rekisteri.md, 30.11.2026)."""
    today = str(date.today())
    G = ("FI", "DK", "SE"); geos = "&".join(f"geo={g}" for g in G)
    IT = ["TR", "TE", "D41PAY", "D2REC", "D5REC", "D61REC", "D1PAY", "P2", "D62PAY", "D7PAY", "D73PAY", "P51G"]
    _, mn = eurostat_multi("gov_10a_main", f"{geos}&sector=S1311&unit=PC_GDP&" + "&".join(f"na_item={x}" for x in IT) + "&sinceTimePeriod=2007")
    M = {(k[-1], k[2]): v for k, v in mn.items()}
    av = lambda g, it, ys: float(np.mean([M[(g, it)][y] for y in ys]))
    A, Bp, Cp = (2007, 2008), (2018, 2019), (2021, 2022)
    def parts(g, end):
        tr = av(g, "TR", end) - av(g, "TR", A)
        pe = (av(g, "TE", end) - av(g, "D41PAY", end)) - (av(g, "TE", A) - av(g, "D41PAY", A))
        return {"dTR": round(tr, 2), "dPE": round(pe, 2), "dPB": round(tr - pe, 2)}
    P = {g: parts(g, Bp) for g in G}; P2 = {g: parts(g, Cp) for g in G}
    def shares(dtr, dpe):
        det = dpe - dtr
        return (None, None) if det <= 0 else (-dtr / det, dpe / det)
    sR, sE = shares(P["FI"]["dTR"], P["FI"]["dPE"])
    rule = lambda v: "ei-ratkea" if v is None else "tukee" if v >= 0.5 else "kumoaa" if v < 0.25 else "ei-ratkea"
    gap = {c: shares(P["FI"]["dTR"] - P[c]["dTR"], P["FI"]["dPE"] - P[c]["dPE"]) for c in ("DK", "SE")}
    def both(i):
        vs = [gap[c][i] for c in ("DK", "SE")]
        if any(v is None for v in vs):
            return "ei-ratkea"
        return "tukee" if all(v >= 0.5 for v in vs) else "kumoaa" if all(v < 0.25 for v in vs) else "ei-ratkea"
    items = {g: {it: round(av(g, it, Bp) - av(g, it, A), 2) for it in IT if (g, it) in M} for g in G}
    lv = {g: {it: [round(av(g, it, A), 1), round(av(g, it, Bp), 1)] for it in IT if (g, it) in M} for g in G}
    fs = lambda v: "– (ei heikkenemiseroa)" if v is None else f"{100*v:.0f} %"
    sg = lambda v: "0.0" if round(v, 1) == 0 else f"{v:+.1f}"
    # Kuvaileva: reaalimuutos asukasta kohden = (osuus loppu / osuus alku) × (reaali-BKT/as. loppu / alku) − 1.
    _, pc = eurostat_multi("nama_10_pc", f"{geos}&na_item=B1GQ&unit=CLV10_EUR_HAB&sinceTimePeriod=2007")
    PC = {k[-1]: v for k, v in pc.items()}
    real = {}
    for g in G:
        gr = float(np.mean([PC[g][y] for y in Bp])) / float(np.mean([PC[g][y] for y in A]))
        pe0 = av(g, "TE", A) - av(g, "D41PAY", A); pe1 = av(g, "TE", Bp) - av(g, "D41PAY", Bp)
        real[g] = {"gdp": round(100 * (gr - 1), 1), "rev": round(100 * (av(g, "TR", Bp) / av(g, "TR", A) * gr - 1), 1), "exp": round(100 * (pe1 / pe0 * gr - 1), 1)}
    base = {"parts": P, "partsLate": P2, "items": items, "levels": lv, "real": real}
    t1R = {"id": "suomi", "design": "tasmallisyys", "result": rule(sR), "date": today,
           "summary": f"Suomen valtio 2007–2008 → 2018–2019, %-yks. BKT:sta: tulot {P['FI']['dTR']:+.1f}, perusmenot {P['FI']['dPE']:+.1f}, perusjäämä {P['FI']['dPB']:+.1f}. Tulojen osuus heikkenemisestä {fs(sR)}, menojen {fs(sE)}.",
           "detail": {**base, "share": {"rev": None if sR is None else round(sR, 2), "exp": None if sE is None else round(sE, 2)}}}
    t2R = {"id": "vertailu", "design": "toisto", "result": both(0), "date": today,
           "summary": f"Ero vertailumaihin: tulojen osuus Tanskaan {fs(gap['DK'][0])}, Ruotsiin {fs(gap['SE'][0])}; menojen osuus Ruotsiin {fs(gap['SE'][1])}. Muutokset: Tanska tulot {sg(P['DK']['dTR'])}, perusmenot {sg(P['DK']['dPE'])}; Ruotsi tulot {sg(P['SE']['dTR'])}, perusmenot {sg(P['SE']['dPE'])}.",
           "detail": {"gap": {c: {"rev": None if v[0] is None else round(v[0], 2), "exp": None if v[1] is None else round(v[1], 2)} for c, v in gap.items()}}}
    t1E = {**t1R, "result": rule(sE), "detail": {"share": t1R["detail"]["share"]}}
    t2E = {**t2R, "result": both(1), "detail": t2R["detail"]}
    return {"tests": [t1R, t2R], "predictions": []}, {"tests": [t1E, t2E], "predictions": []}


def h63():
    """H63 ja H63b: mihin valtion menojen kasvu meni (docs/naytto-rekisteri.md, 30.11.2026)."""
    today = str(date.today())
    G = ("FI", "DK", "SE"); geos = "&".join(f"geo={g}" for g in G)
    MAIN = ["GF01", "GF02", "GF03", "GF04", "GF05", "GF06", "GF07", "GF08", "GF09", "GF10"]
    SUB = ["GF0107", "GF0108", "GF1001", "GF1002", "GF1003", "GF1004", "GF1005", "GF1006", "GF1007"]
    _, cf = eurostat_multi("gov_10a_exp", f"{geos}&sector=S1311&na_item=TE&unit=PC_GDP&" + "&".join(f"cofog99={x}" for x in ["TOTAL"] + MAIN + SUB) + "&sinceTimePeriod=2007")
    C = {(k[-1], k[2]): v for k, v in cf.items()}
    _, pc = eurostat_multi("nama_10_pc", f"{geos}&na_item=B1GQ&unit=CLV10_EUR_HAB&sinceTimePeriod=2007")
    PC = {k[-1]: v for k, v in pc.items()}
    A, Bp, Cp = (2007, 2008), (2018, 2019), (2021, 2022)
    av = lambda d, ys: float(np.mean([d[y] for y in ys]))
    def real(g, code, end):  # reaalitaso asukasta kohden, indeksi: osuus × reaali-BKT/as. (lähtö = osuus lähtöjaksolla × lähtö-BKT)
        return av(C[(g, code)], A) * av(PC[g], A), av(C[(g, code)], end) * av(PC[g], end)
    GRP = {"unemp": ["GF1005", "GF1006", "GF1007"], "age": ["GF1002", "GF07"]}
    def ratios(g, end):
        t0, t1 = real(g, "TOTAL", end); i0, i1 = real(g, "GF0107", end)
        tot0, tot1 = t0 - i0, t1 - i1; dtot = tot1 - tot0
        out = {"growth": round(100 * (tot1 / tot0 - 1), 1)}
        for k, codes in GRP.items():
            g0 = sum(real(g, c, end)[0] for c in codes); g1 = sum(real(g, c, end)[1] for c in codes)
            lvl = g0 / tot0; gs = (g1 - g0) / dtot if dtot > 0 else None
            out[k] = {"level": round(lvl, 3), "growthShare": None if gs is None else round(gs, 3), "ratio": None if gs is None else round(gs / lvl, 2), "realChange": round(100 * (g1 / g0 - 1), 1)}
        return out
    R = {g: ratios(g, Bp) for g in G}; RL = {g: ratios(g, Cp) for g in G}
    def t1(k):
        r = R["FI"][k]["ratio"]
        return "ei-ratkea" if r is None else "tukee" if r >= 2 else "kumoaa" if r <= 1 else "ei-ratkea"
    def t2(k):
        if any(R[g][k]["ratio"] is None for g in G):
            return "ei-ratkea", {}
        d = {c: R["FI"][k]["ratio"] - R[c][k]["ratio"] for c in ("DK", "SE")}
        return ("tukee" if all(v >= 1 for v in d.values()) else "kumoaa" if all(v <= 0 for v in d.values()) else "ei-ratkea"), {c: round(v, 2) for c, v in d.items()}
    allc = {g: {c: round(100 * (real(g, c, Bp)[1] / real(g, c, Bp)[0] - 1), 1) if real(g, c, Bp)[0] > 0 else None for c in MAIN + SUB if (g, c) in C} for g in G}
    lvl = {g: {c: [round(av(C[(g, c)], A), 2), round(av(C[(g, c)], Bp), 2)] for c in ["TOTAL"] + MAIN + SUB if (g, c) in C} for g in G}
    # Kuvaileva tarkistus: koko julkinen talous (S13), jossa osasektorien väliset siirrot (2017 toimeentulotuki Kelalle,
    # opiskelijat yleiseen asumistukeen) kumoutuvat.
    _, cg = eurostat_multi("gov_10a_exp", f"{geos}&sector=S13&na_item=TE&unit=PC_GDP&" + "&".join(f"cofog99={x}" for x in ["TOTAL", "GF0107", "GF09", "GF1002", "GF07", "GF1005", "GF1006", "GF1007"]) + "&sinceTimePeriod=2007")
    CG = {(k[-1], k[2]): v for k, v in cg.items()}
    def gen(g):
        r = lambda c: (av(CG[(g, c)], A) * av(PC[g], A), av(CG[(g, c)], Bp) * av(PC[g], Bp))
        t0 = r("TOTAL")[0] - r("GF0107")[0]; t1_ = r("TOTAL")[1] - r("GF0107")[1]
        out = {"growth": round(100 * (t1_ / t0 - 1), 1)}
        for k, codes in GRP.items():
            a0 = sum(r(c)[0] for c in codes); a1 = sum(r(c)[1] for c in codes)
            out[k] = {"level": round(a0 / t0, 3), "ratio": round(((a1 - a0) / (t1_ - t0)) / (a0 / t0), 2) if t1_ > t0 else None, "realChange": round(100 * (a1 / a0 - 1), 1)}
        out["edu"] = round(100 * (r("GF09")[1] / r("GF09")[0] - 1), 1)
        return out
    GEN = {g: gen(g) for g in G}
    def mk(k, name):
        r = R["FI"][k]; res2, d = t2(k)
        a = {"id": "suomi", "design": "tasmallisyys", "result": t1(k), "date": today,
             "summary": f"Suomen valtio 2007–2008 → 2018–2019, reaalisesti asukasta kohden: menot ilman korkoja {R['FI']['growth']:+.1f} %, {name} {r['realChange']:+.1f} %. Ryhmän osuus menoista {100*r['level']:.0f} %, osuus kasvusta {100*r['growthShare']:.0f} %; suhde {r['ratio']:.2f}.",
             "detail": {"groups": R, "late": RL, "byCode": allc, "levels": lvl, "general": GEN}}
        b = {"id": "vertailu", "design": "toisto", "result": res2, "date": today,
             "summary": f"Suhde: Suomi {R['FI'][k]['ratio']:.2f}, Tanska {R['DK'][k]['ratio']:.2f}, Ruotsi {R['SE'][k]['ratio']:.2f}; Suomi miinus Tanska {d.get('DK', 0):+.2f}, miinus Ruotsi {d.get('SE', 0):+.2f}.",
             "detail": {"diff": d}}
        return {"tests": [a, b], "predictions": []}
    return mk("unemp", "työttömyyteen liittyvät menot (työttömyys, asuminen, toimeentulotuki)"), mk("age", "ikääntymiseen liittyvät menot (vanhuus, terveys)")


def h64_65():
    """H64 (koulutusmenot) ja H65 (asumistuki ja toimeentulotuki) (docs/naytto-rekisteri.md, 30.11.2026)."""
    today = str(date.today())
    G = ("FI", "DK", "SE"); geos = "&".join(f"geo={g}" for g in G)
    av = lambda d, ys: float(np.mean([d[y] for y in ys]))
    _, pc = eurostat_multi("nama_10_pc", f"{geos}&na_item=B1GQ&unit=CLV10_EUR_HAB&sinceTimePeriod=2007")
    PC = {k[-1]: v for k, v in pc.items()}
    codes = ["GF09", "GF0901", "GF0902", "GF0904", "GF1006", "GF1007"]
    _, cg = eurostat_multi("gov_10a_exp", f"{geos}&sector=S13&na_item=TE&unit=PC_GDP&" + "&".join(f"cofog99={x}" for x in codes) + "&sinceTimePeriod=2007")
    CG = {(k[-1], k[2]): v for k, v in cg.items()}
    A = (2007, 2008)
    lastc = min(max(CG[(g, "GF09")]) for g in G); late = tuple(y for y in (2021, 2022, 2023) if y <= lastc)
    rc = lambda g, c, end: 100 * (av(CG[(g, c)], end) * av(PC[g], end) / (av(CG[(g, c)], A) * av(PC[g], A)) - 1)
    t1v = {g: rc(g, "GF09", late) for g in G}
    r1 = "tukee" if all(t1v["FI"] <= t1v[c] - 8 for c in ("DK", "SE")) else "kumoaa" if any(t1v["FI"] >= t1v[c] for c in ("DK", "SE")) else "ei-ratkea"
    sub = {g: {c: round(rc(g, c, late), 1) for c in ("GF0901", "GF0902", "GF0904") if (g, c) in CG} for g in G}
    # T2: oppilaitosten menot oppilasta kohden, kansallinen valuutta deflatoituna HICP:llä (kirjattu poikkeama: PPS:n sijaan).
    _, ps = eurostat_multi("educ_uoe_fine09", f"{geos}&unit=NAC&isced11=ED02-8&isced11=ED1_2&isced11=ED3_4&isced11=ED5-8")
    PS = {(k[-1], k[1]): v for k, v in ps.items()}
    _, hc = eurostat_multi("prc_hicp_aind", f"{geos}&coicop=CP00&unit=INX_A_AVG&sinceTimePeriod=2010")
    HC = {k[-1]: v for k, v in hc.items()}
    yrs = sorted(set.intersection(*[set(PS[(g, "ED02-8")]) & set(HC[g]) for g in G]))
    y0, y1 = yrs[0], yrs[-1]
    rp = lambda g, lv: 100 * ((PS[(g, lv)][y1] / HC[g][y1]) / (PS[(g, lv)][y0] / HC[g][y0]) - 1)
    t2v = {g: rp(g, "ED02-8") for g in G}
    r2_ = "tukee" if all(t2v["FI"] <= t2v[c] - 8 for c in ("DK", "SE")) else "kumoaa" if any(t2v["FI"] >= t2v[c] for c in ("DK", "SE")) else "ei-ratkea"
    lev = {g: {lv: round(rp(g, lv), 1) for lv in ("ED1_2", "ED3_4", "ED5-8") if (g, lv) in PS and y0 in PS[(g, lv)] and y1 in PS[(g, lv)]} for g in G}
    f1 = lambda v: f"{v:+.1f}"
    h64 = {"tests": [
        {"id": "asukas", "design": "toisto", "result": r1, "date": today,
         "summary": f"Koulutusmenot (COFOG, koko julkinen talous), reaalimuutos asukasta kohden 2007–2008 → {late[0]}–{late[-1]}: Suomi {f1(t1v['FI'])} %, Tanska {f1(t1v['DK'])} %, Ruotsi {f1(t1v['SE'])} %.",
         "detail": {"late": list(late), "change": {g: round(v, 1) for g, v in t1v.items()}, "sub": sub}},
        {"id": "oppilas", "design": "tasmallisyys", "result": r2_, "date": today,
         "summary": f"Oppilaitosten menot oppilasta kohden (kaikki asteet), reaalimuutos {y0} → {y1}: Suomi {f1(t2v['FI'])} %, Tanska {f1(t2v['DK'])} %, Ruotsi {f1(t2v['SE'])} %.",
         "detail": {"years": [y0, y1], "change": {g: round(v, 1) for g, v in t2v.items()}, "levels": lev}},
    ], "predictions": []}
    # ——— H65 ———
    _, lt = eurostat_multi("une_ltu_a", f"{geos}&indic_em=LTU&age=Y15-74&sex=T&unit=THS_PER&sinceTimePeriod=2008&untilTimePeriod=2019")
    LT = {k[-1]: v for k, v in lt.items()}
    _, rh = eurostat_multi("prc_hicp_aind", f"{geos}&coicop=CP041&coicop=CP00&unit=INX_A_AVG&sinceTimePeriod=2008&untilTimePeriod=2019")
    RH = {(k[-1], k[1]): v for k, v in rh.items()}
    def series(g):
        sp = {y: (CG[(g, "GF1006")][y] + CG[(g, "GF1007")][y]) * PC[g][y] for y in range(2008, 2020)}
        rent = {y: RH[(g, "CP041")][y] / RH[(g, "CP00")][y] for y in range(2008, 2020)}
        # une_ltu_a (THS_PER) alkaa Suomelle ja Tanskalle vasta 2009, joten ensimmäinen muutos on 2010 (kirjattu poikkeama).
        ys = [y for y in range(2010, 2020) if y != 2017]
        d = lambda S: [math.log(S[y]) - math.log(S[y - 1]) for y in ys]
        return ys, d(sp), d(LT[g]), d(rent), sp
    out = {}
    for g in G:
        ys, ds, dl, dr, sp = series(g)
        rl = float(np.corrcoef(ds, dl)[0, 1]); rr = float(np.corrcoef(ds, dr)[0, 1])
        rng = np.random.default_rng(65); perm = [float(np.corrcoef(ds, rng.permutation(dl))[0, 1]) for _ in range(5000)]
        out[g] = {"rLtu": round(rl, 2), "rRent": round(rr, 2), "p": round(float(np.mean([q >= rl for q in perm])), 3),
                  "spend": {str(y): round(v / sp[2008] * 100, 1) for y, v in sp.items()}, "ltu": {str(y): LT[g][y] for y in range(2009, 2020)}}
    fi = out["FI"]
    q1 = "tukee" if (fi["rLtu"] >= 0.5 and fi["p"] < 0.05) else "kumoaa" if fi["rLtu"] <= 0 else "ei-ratkea"
    dd = fi["rLtu"] - fi["rRent"]
    q2 = "tukee" if dd >= 0.3 else "kumoaa" if dd <= 0 else "ei-ratkea"
    h65 = {"tests": [
        {"id": "pitkaaikais", "design": "annos", "result": q1, "date": today,
         "summary": f"Suomi 2010–2019 (ilman 2017): asumistuen ja toimeentulotuen reaalimenojen vuosimuutos vs. pitkäaikaistyöttömien määrän muutos r = {fi['rLtu']:+.2f} (permutaatio-p = {fi['p']:.2f}). Menot kasvoivat 2008 → 2019 reaalisesti {fi['spend']['2019'] - 100:+.0f} % (asukasta kohden).",
         "detail": out},
        {"id": "vuokrat", "design": "tasmallisyys", "result": q2, "date": today,
         "summary": f"Vertailu vuokriin: r(reaalivuokrat) = {fi['rRent']:+.2f}; erotus r(pitkäaikaistyöttömät) − r(vuokrat) = {dd:+.2f}. Tanskassa r = {out['DK']['rLtu']:+.2f} ja {out['DK']['rRent']:+.2f}, Ruotsissa {out['SE']['rLtu']:+.2f} ja {out['SE']['rRent']:+.2f}.",
         "detail": {"diff": round(dd, 2)}},
    ], "predictions": []}
    return h64, h65


def h66_67():
    """H66 (vientimarkkinaosuudet) ja H67 (Tanskan panostusalat) (docs/naytto-rekisteri.md, 30.11.2026)."""
    today = str(date.today())
    _, ms = eurostat_multi("tipsex10", "bop_item=GS&unit=PCH_WRL_3Y&sinceTimePeriod=2013&untilTimePeriod=2019")
    MS = {k[-1]: v for k, v in ms.items()}
    _, pc = eurostat_multi("nama_10_pc", "na_item=B1GQ&unit=CLV10_EUR_HAB&sinceTimePeriod=2010&untilTimePeriod=2019")
    PC = {k[-1]: v for k, v in pc.items()}
    EU = ["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "EL", "ES", "FI", "FR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK", "NO", "IS", "CH"]
    rows = []
    for g in EU:
        if g in MS and all(y in MS[g] for y in (2013, 2016, 2019)) and g in PC and 2010 in PC[g] and 2019 in PC[g]:
            share = 100 * (np.prod([1 + MS[g][y] / 100 for y in (2013, 2016, 2019)]) - 1)
            rows.append({"geo": g, "share": round(float(share), 1), "gdp": round(100 * (PC[g][2019] / PC[g][2010] - 1), 1)})
    rk = lambda z: np.argsort(np.argsort(np.array(z))).astype(float)
    x = [r["share"] for r in rows]; y_ = [r["gdp"] for r in rows]
    rho = float(np.corrcoef(rk(x), rk(y_))[0, 1])
    rng = np.random.default_rng(66); perm = [float(np.corrcoef(rk(x), rk(rng.permutation(y_)))[0, 1]) for _ in range(5000)]
    pval = float(np.mean([q >= rho for q in perm]))
    r1 = "tukee" if (rho >= 0.4 and pval < 0.05) else "kumoaa" if rho <= 0 else "ei-ratkea"
    R = {r["geo"]: r for r in rows}
    # Kuvaileva: vain vanhat EU-maat ja Pohjoismaat (kiinniottajamaat pois), ei vaikuta tulokseen.
    OLD = {"AT", "BE", "DE", "DK", "EL", "ES", "FI", "FR", "IE", "IT", "LU", "NL", "PT", "SE", "NO", "IS", "CH"}
    ro = [r for r in rows if r["geo"] in OLD]
    rho_old = float(np.corrcoef(rk([r["share"] for r in ro]), rk([r["gdp"] for r in ro]))[0, 1])
    fi, dk, se = R["FI"]["share"], R["DK"]["share"], R["SE"]["share"]
    r2_ = "tukee" if (fi <= dk - 10 and fi <= se - 10) else "kumoaa" if (fi >= dk or fi >= se) else "ei-ratkea"
    f1 = lambda v: f"{v:+.1f}"
    h66 = {"tests": [
        {"id": "maat", "design": "toisto", "result": r1, "date": today,
         "summary": f"{len(rows)} Euroopan maata 2010 → 2019: vientimarkkinaosuuden muutos ja BKT:n kasvu asukasta kohden, Spearman ρ = {rho:+.2f} (permutaatio-p = {pval:.3f}).",
         "detail": {"rho": round(rho, 2), "p": round(pval, 3), "n": len(rows), "rows": rows, "rhoOld": round(rho_old, 2), "nOld": len(ro)}},
        {"id": "suomi", "design": "tasmallisyys", "result": r2_, "date": today,
         "summary": f"Vientimarkkinaosuuden muutos 2010 → 2019: Suomi {f1(fi)} %, Tanska {f1(dk)} %, Ruotsi {f1(se)} %. BKT asukasta kohden: Suomi {f1(R['FI']['gdp'])} %, Tanska {f1(R['DK']['gdp'])} %, Ruotsi {f1(R['SE']['gdp'])} %.",
         "detail": {"FI": R["FI"], "DK": R["DK"], "SE": R["SE"]}},
    ], "predictions": []}
    # ——— H67 ———
    G = ("FI", "DK", "SE"); geos = "&".join(f"geo={g}" for g in G); SEC = ["C21", "C27", "C28"]
    _, va = eurostat_multi("nama_10_a64", f"{geos}&na_item=B1G&unit=CLV15_MEUR&" + "&".join(f"nace_r2={x}" for x in SEC + ["TOTAL"]) + "&sinceTimePeriod=2010&untilTimePeriod=2023")
    _, em = eurostat_multi("nama_10_a64_e", f"{geos}&na_item=EMP_DC&unit=THS_PER&" + "&".join(f"nace_r2={x}" for x in SEC) + "&sinceTimePeriod=2010&untilTimePeriod=2023")
    VA = {(k[-1], k[1]): v for k, v in va.items()}; EM = {(k[-1], k[1]): v for k, v in em.items()}
    def contrib(g, secs):
        tot0 = VA[(g, "TOTAL")][2010]
        return 100 * sum(VA[(g, s_)][2023] - VA[(g, s_)][2010] for s_ in secs) / tot0
    def empch(g, secs):
        a = sum(EM[(g, s_)][2010] for s_ in secs); b = sum(EM[(g, s_)][2023] for s_ in secs)
        return 100 * (b / a - 1), a, b
    c = {g: contrib(g, SEC) for g in ("FI", "DK")}
    tot = {g: 100 * (VA[(g, "TOTAL")][2023] / VA[(g, "TOTAL")][2010] - 1) for g in G}
    exC21 = {g: round(100 * ((VA[(g, "TOTAL")][2023] - VA[(g, "C21")][2023]) / (VA[(g, "TOTAL")][2010] - VA[(g, "C21")][2010]) - 1), 1) for g in ("FI", "DK")}
    e = {g: empch(g, SEC) for g in ("FI", "DK")}
    q1 = "tukee" if c["DK"] - c["FI"] >= 2 else "kumoaa" if c["DK"] - c["FI"] <= 0 else "ei-ratkea"
    q2 = "tukee" if e["DK"][0] - e["FI"][0] >= 20 else "kumoaa" if e["DK"][0] - e["FI"][0] <= 0 else "ei-ratkea"
    by = {g: {s_: {"va": round(100 * (VA[(g, s_)][2023] / VA[(g, s_)][2010] - 1), 1), "contrib": round(contrib(g, [s_]), 2),
                   "emp": [round(EM[(g, s_)][2010], 1), round(EM[(g, s_)][2023], 1)]} for s_ in SEC if (g, s_) in VA and (g, s_) in EM} for g in G}
    h67 = {"tests": [
        {"id": "arvonlisa", "design": "tasmallisyys", "result": q1, "date": today,
         "summary": f"Lääkkeiden, sähkölaitteiden ja koneiden kontribuutio arvonlisän kasvuun 2010 → 2023: Tanska {c['DK']:+.1f} %, Suomi {c['FI']:+.1f} % (koko arvonlisä kasvoi Tanskassa {tot['DK']:+.1f} %, Suomessa {tot['FI']:+.1f} %). Erotus {c['DK'] - c['FI']:+.1f} %-yks.",
         "detail": {"contrib": {g: round(v, 2) for g, v in c.items()}, "total": {g: round(v, 1) for g, v in tot.items()}, "by": by, "exC21": exC21}},
        {"id": "tyolliset", "design": "toisto", "result": q2, "date": today,
         "summary": f"Alojen työlliset 2010 → 2023: Tanska {e['DK'][1]:.1f} → {e['DK'][2]:.1f} tuhatta ({e['DK'][0]:+.0f} %), Suomi {e['FI'][1]:.1f} → {e['FI'][2]:.1f} tuhatta ({e['FI'][0]:+.0f} %).",
         "detail": {"emp": {g: {"from": round(v[1], 1), "to": round(v[2], 1), "pct": round(v[0], 1)} for g, v in e.items()}}},
    ], "predictions": []}
    return h66, h67


def h68():
    """H68 ja H68b: Tanskan kasvu lääketeollisuuden ulkopuolella, palvelut vai teollisuus (docs/naytto-rekisteri.md, 30.11.2026)."""
    today = str(date.today())
    G = ("FI", "DK", "SE"); geos = "&".join(f"geo={g}" for g in G)
    codes = ["TOTAL", "A", "B-E", "C21", "F", "G-I", "J", "K", "L", "M_N", "O-Q", "R-U"]
    _, va = eurostat_multi("nama_10_a64", f"{geos}&na_item=B1G&unit=CLV15_MEUR&" + "&".join(f"nace_r2={c}" for c in codes) + "&sinceTimePeriod=2010&untilTimePeriod=2023")
    _, em = eurostat_multi("nama_10_a64_e", f"{geos}&na_item=EMP_DC&unit=THS_PER&" + "&".join(f"nace_r2={c}" for c in codes) + "&sinceTimePeriod=2010&untilTimePeriod=2023")
    V = {(k[-1], k[1]): v for k, v in va.items()}; E = {(k[-1], k[1]): v for k, v in em.items()}
    GR = {"market": ["G-I", "J", "K", "M_N", "R-U"], "industry": ["B-E"], "agri": ["A"], "constr": ["F"], "housing": ["L"], "public": ["O-Q"]}
    def contrib(g, y1, exc21=True):
        c21 = exc21 and (g, "C21") in V
        base = V[(g, "TOTAL")][2010] - (V[(g, "C21")][2010] if c21 else 0)
        d = lambda code: V[(g, code)][y1] - V[(g, code)][2010] - ((V[(g, "C21")][y1] - V[(g, "C21")][2010]) if (code == "B-E" and c21) else 0)
        return {k: 100 * sum(d(c) for c in cs) / base for k, cs in GR.items()}
    C = {g: contrib(g, 2023) for g in G}; C19 = {g: contrib(g, 2019) for g in G}
    def bycode(g):
        c21 = (g, "C21") in V; base = V[(g, "TOTAL")][2010] - (V[(g, "C21")][2010] if c21 else 0)
        return {c: round(100 * (V[(g, c)][2023] - V[(g, c)][2010]) / base, 2) for c in GR["market"]}
    BY = {g: bycode(g) for g in G}
    # Kuvaileva: G–I eriteltynä (merikuljetus H50 ja tukkukauppa G46 ovat osin vientiä).
    sub = ["G45", "G46", "G47", "H", "H50", "I"]
    _, vs = eurostat_multi("nama_10_a64", f"{geos}&na_item=B1G&unit=CLV15_MEUR&" + "&".join(f"nace_r2={c}" for c in sub) + "&sinceTimePeriod=2010&untilTimePeriod=2023")
    VS = {(k[-1], k[1]): v for k, v in vs.items()}
    def gi(g):
        base = V[(g, "TOTAL")][2010] - (V[(g, "C21")][2010] if (g, "C21") in V else 0)
        return {c: round(100 * (VS[(g, c)][2023] - VS[(g, c)][2010]) / base, 2) for c in sub if (g, c) in VS}
    GI = {g: gi(g) for g in G}
    def share(a, b, k):
        tot = sum(C[a][x] - C[b][x] for x in GR)
        return (C[a][k] - C[b][k]) / tot if tot > 0 else None
    rule = lambda v: "ei-ratkea" if v is None else "tukee" if v >= 0.5 else "kumoaa" if v < 0.25 else "ei-ratkea"
    sh = {k: {"DK": share("DK", "FI", k), "SE": share("SE", "FI", k)} for k in GR}
    def emp(g):
        out = {}
        for k, cs in GR.items():
            a = sum(E[(g, c)][2010] for c in cs if (g, c) in E); b = sum(E[(g, c)][2023] for c in cs if (g, c) in E)
            if k == "industry" and (g, "C21") in E:
                a -= E[(g, "C21")][2010]; b -= E[(g, "C21")][2023]
            out[k] = [round(a, 1), round(b, 1)]
        return out
    EMP = {g: emp(g) for g in G}
    rnd = lambda d: {g: {k: round(v, 2) for k, v in x.items()} for g, x in d.items()}
    pct = lambda v: "–" if v is None else f"{100*v:.0f} %"
    def mk(k, name):
        a = {"id": "tanska", "design": "tasmallisyys", "result": rule(sh[k]["DK"]), "date": today,
             "summary": f"Kontribuutio arvonlisän kasvuun 2010 → 2023 ilman lääketeollisuutta: markkinapalvelut Tanska {C['DK']['market']:+.1f}, Suomi {C['FI']['market']:+.1f}; teollisuus Tanska {C['DK']['industry']:+.1f}, Suomi {C['FI']['industry']:+.1f} %-yks. {name} osuus erosta Tanskaan {pct(sh[k]['DK'])}.",
             "detail": {"contrib": rnd(C), "contrib2019": rnd(C19), "share": {x: {c: None if v is None else round(v, 2) for c, v in y.items()} for x, y in sh.items()}, "emp": EMP, "market": BY, "gi": GI}}
        b = {"id": "ruotsi", "design": "toisto", "result": rule(sh[k]["SE"]), "date": today,
             "summary": f"Ruotsi (koko talous) − Suomi: {name} osuus erosta {pct(sh[k]['SE'])}. Markkinapalvelut Ruotsi {C['SE']['market']:+.1f}, teollisuus Ruotsi {C['SE']['industry']:+.1f} %-yks.",
             "detail": {}}
        return {"tests": [a, b], "predictions": []}
    return mk("market", "Markkinapalvelujen"), mk("industry", "Teollisuuden")


def h69():
    """H69: Tanskan tukkukaupan kasvu ja merchanting (docs/naytto-rekisteri.md, 30.11.2026)."""
    today = str(date.today())
    G = ("FI", "DK", "SE"); geos = "&".join(f"geo={g}" for g in G)
    _, bp = eurostat_multi("bop_c6_a", f"{geos}&currency=MIO_EUR&partner=WRL_REST&sector10=S1&sectpart=S1&bop_item=G2&bop_item=SC1&stk_flow=BAL&sinceTimePeriod=2010")
    BP = {(k[-1], k[1]): v for k, v in bp.items()}
    _, va = eurostat_multi("nama_10_a64", f"{geos}&na_item=B1G&unit=CP_MEUR&unit=CLV15_MEUR&nace_r2=G46&sinceTimePeriod=2010&untilTimePeriod=2023")
    VA = {(k[-1], k[0]): v for k, v in va.items()}
    _, em = eurostat_multi("nama_10_a64_e", f"{geos}&na_item=EMP_DC&unit=THS_PER&nace_r2=G46&sinceTimePeriod=2010&untilTimePeriod=2023")
    EM = {k[-1]: v for k, v in em.items()}
    _, gd = eurostat_multi("nama_10_gdp", f"{geos}&na_item=B1GQ&unit=CP_MEUR&sinceTimePeriod=2010")
    GD = {k[-1]: v for k, v in gd.items()}
    res = {}
    for g in G:
        if (g, "CP_MEUR") not in VA or g not in EM:
            continue
        dm = BP[(g, "G2")][2023] - BP[(g, "G2")][2010]; dv = VA[(g, "CP_MEUR")][2023] - VA[(g, "CP_MEUR")][2010]
        rg = 100 * (VA[(g, "CLV15_MEUR")][2023] / VA[(g, "CLV15_MEUR")][2010] - 1); eg = 100 * (EM[g][2023] / EM[g][2010] - 1)
        res[g] = {"merch": [round(BP[(g, "G2")][2010]), round(BP[(g, "G2")][2023])], "va": [round(VA[(g, "CP_MEUR")][2010]), round(VA[(g, "CP_MEUR")][2023])],
                  "share": round(dm / dv, 2) if dv > 0 else None, "realGrowth": round(rg, 1), "empGrowth": round(eg, 1), "gap": round(rg - eg, 1),
                  "emp": [round(EM[g][2010], 1), round(EM[g][2023], 1)],
                  "merchPctGdp": {str(y): round(100 * BP[(g, "G2")][y] / GD[g][y], 2) for y in range(2010, 2025) if y in BP[(g, "G2")] and y in GD[g]}}
    dk = res["DK"]
    r1 = "ei-ratkea" if dk["share"] is None else "tukee" if dk["share"] >= 0.5 else "kumoaa" if dk["share"] < 0.25 else "ei-ratkea"
    r2_ = "tukee" if dk["gap"] >= 30 else "kumoaa" if dk["gap"] <= 10 else "ei-ratkea"
    sea = {g: {str(y): round(100 * BP[(g, "SC1")][y] / GD[g][y], 2) for y in (2015, 2019, 2023) if (g, "SC1") in BP and y in BP[(g, "SC1")]} for g in G}
    fm = lambda v: f"{v:,}".replace(",", " ")
    return {"tests": [
        {"id": "merchanting", "design": "tasmallisyys", "result": r1, "date": today,
         "summary": f"Tanska 2010 → 2023: merchanting-nettovienti {fm(dk['merch'][0])} → {fm(dk['merch'][1])} milj. €, tukkukaupan arvonlisä {fm(dk['va'][0])} → {fm(dk['va'][1])} milj. € (käyvin hinnoin). Merchantingin kasvu / arvonlisän kasvu = {dk['share']:.2f}.",
         "detail": {"countries": res, "sea": sea}},
        {"id": "tyo", "design": "tasmallisyys", "result": r2_, "date": today,
         "summary": f"Tanskan tukkukauppa 2010 → 2023: reaalinen arvonlisä {dk['realGrowth']:+.0f} %, työlliset {dk['empGrowth']:+.0f} % ({dk['emp'][0]:.0f} → {dk['emp'][1]:.0f} tuhatta); erotus {dk['gap']:+.0f} %-yks. Suomi: arvonlisä {res['FI']['realGrowth']:+.0f} %, työlliset {res['FI']['empGrowth']:+.0f} %.",
         "detail": {}},
    ], "predictions": []}


def comext(params):
    """Eurostat Comext DS-045409: {(reporter, partner, product): {vuosi: arvo}}."""
    url = "https://ec.europa.eu/eurostat/api/comext/dissemination/statistics/1.0/data/DS-045409?format=JSON&lang=en&freq=A&flow=2&indicators=VALUE_IN_EUROS&" + params
    for attempt in range(4):
        try:
            d = json.load(urllib.request.urlopen(url, timeout=300)); break
        except Exception:
            if attempt == 3:
                raise
            time.sleep(5)
    ids, size = d["id"], d["size"]
    cats = [{v: k for k, v in d["dimension"][i]["category"]["index"].items()} for i in ids]
    out = {}
    for pos, v in d["value"].items():
        p_, idx = int(pos), []
        for s_ in reversed(size):
            idx.append(p_ % s_); p_ //= s_
        idx.reverse(); k = {ids[j]: cats[j][idx[j]] for j in range(len(ids))}
        out.setdefault((k["reporter"], k["partner"], k["product"]), {})[int(k["time"])] = float(v)
    return out


def h70():
    """H70–H70c: teollinen puurakentaminen vientinä (docs/naytto-rekisteri.md, 30.11.2026)."""
    today = str(date.today())
    EU27 = ["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "GR", "ES", "FI", "FR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK"]
    PR = ["940610", "4418", "4412", "4407", "TOTAL"]; WOOD = ["940610", "4418", "4412"]
    years = "&".join(f"time={y}" for y in range(2012, 2025))
    X = {}
    for pr in PR:
        X.update(comext(f"partner=WORLD&product={pr}&{years}&" + "&".join(f"reporter={r}" for r in EU27)))
    val = lambda r, prs, ys: sum(X.get((r, "WORLD", pr), {}).get(y, 0.0) for pr in prs for y in ys)
    A, Z = (2012, 2013, 2014), (2022, 2023, 2024)
    eu = lambda prs, ys: sum(val(r, prs, ys) for r in EU27)
    rca = lambda r, ys: (val(r, WOOD, ys) / val(r, ["TOTAL"], ys)) / (eu(WOOD, ys) / eu(["TOTAL"], ys))
    COMP = ["SE", "EE", "LV", "AT", "DE", "PL"]
    R = {r: {"rcaA": round(rca(r, A), 2), "rcaZ": round(rca(r, Z), 2), "growth": round(100 * (val(r, WOOD, Z) / val(r, WOOD, A) - 1), 1),
             "valueZ": round(val(r, WOOD, Z) / 3 / 1e6), "ratio": [round(val(r, WOOD, A) / val(r, ["4407"], A), 2), round(val(r, WOOD, Z) / val(r, ["4407"], Z), 2)]} for r in ["FI"] + COMP}
    fi = R["FI"]
    t1 = "tukee" if fi["rcaZ"] >= 1.5 else "kumoaa" if fi["rcaZ"] < 1.0 else "ei-ratkea"
    ch = fi["rcaZ"] / fi["rcaA"] - 1
    t2 = "tukee" if ch >= 0.10 else "kumoaa" if ch < 0 else "ei-ratkea"
    med = float(np.median([R[c]["growth"] for c in COMP]))
    t3 = "tukee" if fi["growth"] >= med else "kumoaa" if fi["growth"] < min(R[c]["growth"] for c in COMP) else "ei-ratkea"
    rch = fi["ratio"][1] / fi["ratio"][0] - 1
    t4 = "tukee" if rch >= 0.10 else "kumoaa" if rch < 0 else "ei-ratkea"
    byp = {r: {pr: round(val(r, [pr], Z) / 3 / 1e6) for pr in WOOD} for r in ["FI"] + COMP}
    # Kohdemaat
    D = {}
    for pr in WOOD:
        D.update(comext(f"reporter=FI&product={pr}&" + "&".join(f"time={y}" for y in Z)))
    dest = {}
    for (r, pa, pr), v in D.items():
        if pa in ("WORLD", "EU", "EU27_2020", "EXT_EU27_2020", "INT_EU27_2020", "EXTRA_EU", "INTRA_EU") or len(pa) != 2:
            continue
        dest[pa] = dest.get(pa, 0.0) + sum(v.get(y, 0.0) for y in Z)
    totd = sum(dest.values())
    top = sorted(dest.items(), key=lambda kv: -kv[1])[:10]
    NEAR = {"SE", "NO", "DK", "DE", "NL", "BE", "GB", "UK", "PL", "EE", "LV", "LT", "FR"}
    near = sum(v for k, v in dest.items() if k in NEAR) / totd
    pf = {r: round(val(r, ["940610"], Z) / 3 / 1e6) for r in EU27}
    pf_top = sorted(pf.items(), key=lambda kv: -kv[1])[:6]
    detail = {"countries": R, "byProduct": byp, "dest": [[k, round(100 * v / totd, 1)] for k, v in top], "near": round(100 * near, 1), "prefabTop": pf_top}
    fm = lambda v: f"{v:+.0f}"
    h70 = {"tests": [
        {"id": "rca", "design": "tasmallisyys", "result": t1, "date": today,
         "summary": f"Suomen suhteellinen etu puurakentamisen tuotteissa (RCA, EU27 = 1), 2022–2024: {fi['rcaZ']:.2f}. Vertailu: Viro {R['EE']['rcaZ']:.2f}, Latvia {R['LV']['rcaZ']:.2f}, Itävalta {R['AT']['rcaZ']:.2f}, Ruotsi {R['SE']['rcaZ']:.2f}.",
         "detail": detail},
        {"id": "rca-muutos", "design": "ajoitus", "result": t2, "date": today,
         "summary": f"Suomen RCA 2012–2014 → 2022–2024: {fi['rcaA']:.2f} → {fi['rcaZ']:.2f} ({100*ch:+.0f} %).", "detail": {}},
    ], "predictions": []}
    h70b = {"tests": [
        {"id": "kasvu", "design": "toisto", "result": t3, "date": today,
         "summary": f"Puurakentamisviennin arvon kasvu 2012–2014 → 2022–2024 (käyvin hinnoin): Suomi {fm(fi['growth'])} %; Viro {fm(R['EE']['growth'])}, Latvia {fm(R['LV']['growth'])}, Itävalta {fm(R['AT']['growth'])}, Ruotsi {fm(R['SE']['growth'])}, Saksa {fm(R['DE']['growth'])}, Puola {fm(R['PL']['growth'])} %; vertailumaiden mediaani {med:+.0f} %.",
         "detail": {"median": round(med, 1)}}], "predictions": []}
    h70c = {"tests": [
        {"id": "jalostus", "design": "tasmallisyys", "result": t4, "date": today,
         "summary": f"Suomen puurakentamisvienti suhteessa sahatavaravientiin: {fi['ratio'][0]:.2f} → {fi['ratio'][1]:.2f} ({100*rch:+.0f} %).", "detail": {}}], "predictions": []}
    return h70, h70b, h70c


def h71_74():
    """H71–H74b: rakenteet kuntotestien erojen takana (docs/naytto-rekisteri.md, 1.12.2026)."""
    today = str(date.today())
    EUR = ["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "EL", "ES", "FI", "FR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK"]
    EXT = EUR + ["NO", "IS", "CH"]
    NORD = ["FI", "SE", "DK", "NO"]

    def named(dataset, params):
        ids, d = eurostat_multi(dataset, params)
        keys = [i for i in ids if i not in ("time", "freq")]
        return [(dict(zip(keys, k)), v) for k, v in d.items()]

    def mean_y(d, ys):
        v = [d[y] for y in ys if y in d]
        return float(np.mean(v)) if len(v) >= max(1, len(list(ys)) - 1) else None

    rk = lambda z: np.argsort(np.argsort(np.array(z))).astype(float)
    def spear(x, y):
        return float(np.corrcoef(rk(x), rk(y))[0, 1])
    def partial(xv, yv, zv):
        X, Y, Z = rk(xv), rk(yv), rk(zv)
        A = np.column_stack([np.ones(len(Z)), Z])
        rx = X - A @ np.linalg.lstsq(A, X, rcond=None)[0]; ry = Y - A @ np.linalg.lstsq(A, Y, rcond=None)[0]
        return float(np.corrcoef(rx, ry)[0, 1])

    # ——— H71 ———
    ACT = ["KND_PSJOB", "KND_VT", "CASH_P_VT_ALL", "CASH_LUMP_VT_ALL"]; PAS = ["CASH_P_UNE_FULL", "CASH_P_UNE_PART"]
    q = "&".join(f"spdep={x}" for x in ACT + PAS)
    E = {}
    for k, v in named("spr_exp_fun", f"{q}&spscheme=TOTAL&spdepm=TOTAL&unit=MIO_PPS&sinceTimePeriod=2009&untilTimePeriod=2019"):
        E.setdefault(k["geo"], {})[k["spdep"]] = v
    def share(g, y):
        if g not in E:
            return None
        a = [E[g][i][y] for i in ACT if i in E[g] and y in E[g][i]]; p = [E[g][i][y] for i in PAS if i in E[g] and y in E[g][i]]
        if not a or not p or (sum(a) + sum(p)) <= 0:
            return None
        return 100 * sum(a) / (sum(a) + sum(p))
    UEq = lfs_flows("UNE_EMP")
    UE = {g: {y: float(np.mean(vs)) for y in range(2009, 2021) if len(vs := [v for qq, v in d.items() if qq.startswith(str(y))]) >= 3} for g, d in UEq.items()}
    UR = {k["geo"]: v for k, v in named("une_rt_a", "age=Y15-74&sex=T&unit=PC_ACT&sinceTimePeriod=2009&untilTimePeriod=2019")}
    P0, P1 = range(2010, 2013), range(2017, 2020)
    rows = []
    for g in EXT:
        s0 = [share(g, y) for y in P0]; s1 = [share(g, y) for y in P1]
        s0 = [x for x in s0 if x is not None]; s1 = [x for x in s1 if x is not None]
        if len(s0) < 2 or len(s1) < 2 or g not in UE or g not in UR:
            continue
        u0, u1, r0, r1_ = mean_y(UE[g], P0), mean_y(UE[g], P1), mean_y(UR[g], P0), mean_y(UR[g], P1)
        if None in (u0, u1, r0, r1_):
            continue
        rows.append({"geo": g, "share0": round(float(np.mean(s0)), 1), "share1": round(float(np.mean(s1)), 1), "dShare": float(np.mean(s1) - np.mean(s0)),
                     "ue0": round(u0, 1), "ue1": round(u1, 1), "dUe": u1 - u0, "dUr": r1_ - r0})
    xs, ys, zs = [r["dShare"] for r in rows], [r["dUe"] for r in rows], [r["dUr"] for r in rows]
    rho = partial(xs, ys, zs); rho_raw = spear(xs, ys)
    rng = np.random.default_rng(71)
    pval = float(np.mean([partial(xs, list(rng.permutation(ys)), zs) >= rho for _ in range(5000)]))
    t1 = "tukee" if rho >= 0.3 and pval < 0.05 else "kumoaa" if rho <= 0 else "ei-ratkea"
    # T2: paneeli, Δosuus(t) vs ΔUE(t+1), maa- ja vuosikeskiarvot poistettu
    pan = []
    for g in EXT:
        for y in range(2010, 2019):
            a0, a1 = share(g, y - 1), share(g, y)
            if a0 is None or a1 is None or g not in UE or not all(t in UE[g] for t in (y, y + 1)):
                continue
            pan.append((g, y, a1 - a0, UE[g][y + 1] - UE[g][y]))
    def demean(vals):
        v = np.array([p[2] for p in vals]), np.array([p[3] for p in vals])
        out = []
        for arr in v:
            a = arr.copy()
            for _ in range(20):
                for key in (0, 1):
                    grp = {}
                    for i, p in enumerate(vals):
                        grp.setdefault(p[key], []).append(i)
                    for idx in grp.values():
                        a[idx] -= a[idx].mean()
            out.append(a)
        return out
    dx, dy = demean(pan); r_pan = float(np.corrcoef(dx, dy)[0, 1])
    years = {}
    for i, p in enumerate(pan):
        years.setdefault(p[1], []).append(i)
    perm = []
    for _ in range(5000):
        yy = dy.copy()
        for idx in years.values():
            yy[idx] = dy[rng.permutation(idx)]
        perm.append(float(np.corrcoef(dx, yy)[0, 1]))
    p_pan = float(np.mean([x >= r_pan for x in perm]))
    t2 = "tukee" if r_pan >= 0.15 and p_pan < 0.05 else "kumoaa" if r_pan <= 0 else "ei-ratkea"
    nr = {r["geo"]: r for r in rows if r["geo"] in NORD}
    h71 = {"tests": [
        {"id": "muutos", "design": "annos", "result": t1, "date": today,
         "summary": f"{len(rows)} Euroopan maata, 2010–2012 → 2017–2019: aktiivisten palvelujen osuuden muutos ja työttömistä töihin siirtyneiden osuuden muutos, osittainen Spearman (työttömyysasteen muutos vakioitu) ρ = {rho:+.2f} (permutaatio-p = {pval:.2f}); ilman vakiointia ρ = {rho_raw:+.2f}. " +
                    "; ".join(f"{g}: osuus {nr[g]['share0']:.1f} → {nr[g]['share1']:.1f} %, töihin {nr[g]['ue0']:.1f} → {nr[g]['ue1']:.1f} %" for g in NORD if g in nr) + ".",
         "detail": {"rho": round(rho, 2), "p": round(pval, 3), "rhoRaw": round(rho_raw, 2), "n": len(rows),
                    "rows": [{"geo": r["geo"], "share0": r["share0"], "share1": r["share1"], "dShare": round(r["dShare"], 1), "ue0": r["ue0"], "ue1": r["ue1"], "dUe": round(r["dUe"], 1), "dUr": round(r["dUr"], 1)} for r in rows]}},
        {"id": "paneeli", "design": "ajoitus", "result": t2, "date": today,
         "summary": f"Paneeli 2010–2019, {len(pan)} maa-vuotta, {len({p[0] for p in pan})} maata: aktiivisten osuuden vuosimuutos ja seuraavan vuoden muutos töihin siirtymisessä (maa- ja vuosikeskiarvot poistettu) r = {r_pan:+.2f} (permutaatio-p = {p_pan:.2f}).",
         "detail": {"r": round(r_pan, 2), "p": round(p_pan, 3), "n": len(pan)}},
    ], "predictions": []}

    # ——— H72 ———
    def ameco_n(var, ctry=("FIN", "DNK", "SWE")):
        return ameco(var, ctry, range(1995, 2025))
    CAPB, GAP = ameco_n("1.0.319.0.UBLGBP"), ameco_n("1.0.0.0.AVGDGP")
    m = lambda g, ys: float(np.mean([CAPB[g][y] for y in ys if y in CAPB[g]]))
    pre, post = range(2010, 2014), range(2015, 2020)
    dDK, dFI = m("DK", post) - m("DK", pre), m("FI", post) - m("FI", pre)
    did = dDK - dFI
    t72a = "tukee" if did >= 1.0 else "kumoaa" if did <= 0 else "ei-ratkea"
    pretrend = (m("DK", range(2010, 2014)) - m("DK", range(2006, 2010))) - (m("FI", range(2010, 2014)) - m("FI", range(2006, 2010)))
    good = {g: [y for y in range(2001, 2025) if GAP[g].get(y, -1) > 0 and y in CAPB[g]] for g in ("FI", "SE", "DK")}
    def goodgap(g, since):
        ys = [y for y in good[g] if y >= since and y in good["FI"]]
        if not ys:
            return None, []
        return float(np.mean([CAPB[g][y] - CAPB["FI"][y] for y in ys])), ys
    gSE, ysSE = goodgap("SE", 2001); gDK, ysDK = goodgap("DK", 2014)
    lvl = lambda g, ys: round(float(np.mean([CAPB[g][y] for y in ys])), 2) if ys else None
    t72b = ("tukee" if gSE is not None and gDK is not None and gSE >= 1 and gDK >= 1 else
            "kumoaa" if (gSE is None or gSE <= 0) and (gDK is None or gDK <= 0) else "ei-ratkea")
    h72 = {"tests": [
        {"id": "tanska2014", "design": "luonnollinen", "result": t72a, "date": today,
         "summary": f"Suhdannekorjattu perusjäämä (% potentiaalisesta BKT:sta), 2010–2013 → 2015–2019: Tanska {m('DK', pre):+.1f} → {m('DK', post):+.1f}, Suomi {m('FI', pre):+.1f} → {m('FI', post):+.1f}; Tanskan muutos miinus Suomen {did:+.1f} %-yks. Ennakkotrendi (2006–2009 → 2010–2013, Tanska miinus Suomi) {pretrend:+.1f} %-yks.",
         "detail": {"did": round(did, 2), "pretrend": round(pretrend, 2), "series": {g: {y: round(v, 2) for y, v in CAPB[g].items() if y >= 2000} for g in ("FI", "SE", "DK")}}},
        {"id": "hyvat", "design": "tasmallisyys", "result": t72b, "date": today,
         "summary": f"Hyvät vuodet (tuotantokuilu > 0 sekä vertailumaassa että Suomessa): Ruotsi 2001– ({len(ysSE)} {'vuosi' if len(ysSE) == 1 else 'vuotta'}) keskimäärin {gSE:+.1f} %-yks. Suomea parempi (Ruotsi {lvl('SE', ysSE):+.1f}, Suomi {lvl('FI', ysSE):+.1f}); Tanska 2014– ({len(ysDK)} {'vuosi' if len(ysDK) == 1 else 'vuotta'}) {gDK:+.1f} %-yks. (Tanska {lvl('DK', ysDK):+.1f}, Suomi {lvl('FI', ysDK):+.1f}).",
         "detail": {"SE": {"gap": round(gSE, 2), "years": ysSE}, "DK": {"gap": round(gDK, 2), "years": ysDK}, "goodFI": good["FI"]}},
    ], "predictions": []}

    # ——— H73 ———
    Z = range(2022, 2025)
    NFW = {k["geo"]: v for k, v in named("nasa_10_ki", "na_item=NFW_S14_S15&sinceTimePeriod=2022")}
    SS = {}
    for k, v in named("nasa_10_f_bs", "sector=S1314&na_item=BF90&co_nco=NCO&unit=MIO_EUR&sinceTimePeriod=2022"):
        SS.setdefault(k["geo"], {}).setdefault(k["finpos"], v)
    B6 = {k["geo"]: v for k, v in named("nasa_10_nf_tr", "sector=S14_S15&na_item=B6G&direct=PAID&unit=CP_MEUR&sinceTimePeriod=2022")}
    if not B6:
        B6 = {k["geo"]: v for k, v in named("nasa_10_nf_tr", "sector=S14_S15&na_item=B6G&direct=RECV&unit=CP_MEUR&sinceTimePeriod=2022")}
    adj = {}
    for g in EUR + ["NO"]:
        if g not in NFW or g not in B6:
            continue
        ss = SS.get(g, {})
        bf = ss.get("ASS") or ss.get("LIAB") or next(iter(ss.values()), None)
        n0 = mean_y(NFW[g], Z)
        if n0 is None:
            continue
        a = None
        if bf is not None:
            ys = [y for y in Z if y in bf and y in B6[g]]
            if ys:
                a = n0 + float(np.mean([100 * bf[y] / B6[g][y] for y in ys]))
        adj[g] = (n0, a)
    peers0 = [adj[g][0] for g in ("SE", "DK", "NO") if g in adj]; peers1 = [adj[g][1] for g in ("SE", "DK", "NO") if g in adj and adj[g][1] is not None]
    gap0 = float(np.median(peers0)) - adj["FI"][0]; gap1 = float(np.median(peers1)) - adj["FI"][1]
    narrowed = 1 - gap1 / gap0 if gap0 else 0.0
    t73a = "tukee" if narrowed >= 0.5 else "kumoaa" if narrowed < 0.25 else "ei-ratkea"
    eu0 = sorted([(adj[g][0], g) for g in EUR if g in adj], reverse=True); eu1 = sorted([(adj[g][1], g) for g in EUR if g in adj and adj[g][1] is not None], reverse=True)
    rank0 = [g for _, g in eu0].index("FI") + 1; rank1 = [g for _, g in eu1].index("FI") + 1
    t73b = "tukee" if rank1 <= len(eu1) / 2 else "kumoaa" if rank1 >= rank0 else "ei-ratkea"
    h73 = {"tests": [
        {"id": "pohjoismaat", "design": "tasmallisyys", "result": t73a, "date": today,
         "summary": f"Kotitalouksien nettorahoitusvarallisuus, % tuloista, 2022–2024: Suomi {adj['FI'][0]:.0f} → oikaistuna {adj['FI'][1]:.0f}; muiden Pohjoismaiden mediaani {np.median(peers0):.0f} → {np.median(peers1):.0f}. Ero kapeni {100 * narrowed:.0f} %. " +
                    ", ".join(f"{g} {adj[g][0]:.0f} → {adj[g][1]:.0f}" for g in ("SE", "DK", "NO") if g in adj and adj[g][1] is not None) + ".",
         "detail": {g: [round(adj[g][0], 1), None if adj[g][1] is None else round(adj[g][1], 1)] for g in adj}},
        {"id": "eu", "design": "toisto", "result": t73b, "date": today,
         "summary": f"Suomen sija EU-maiden joukossa: ennen oikaisua {rank0}./{len(eu0)}, oikaistuna {rank1}./{len(eu1)}.",
         "detail": {"rank0": rank0, "n0": len(eu0), "rank1": rank1, "n1": len(eu1)}},
    ], "predictions": []}

    # ——— H74 ———
    A0, A1 = range(2012, 2015), range(2022, 2025)
    KI = {}
    for k, v in named("nasa_10_ki", "na_item=SRG_S14_S15&na_item=IRG_S14_S15&sinceTimePeriod=1999"):
        KI.setdefault(k["na_item"], {})[k["geo"]] = v
    ch = {}
    for g in EUR:
        s, i = KI["SRG_S14_S15"].get(g), KI["IRG_S14_S15"].get(g)
        if not s or not i:
            continue
        vals = [mean_y(s, A0), mean_y(s, A1), mean_y(i, A0), mean_y(i, A1)]
        if None in vals:
            continue
        ch[g] = (vals[1] - vals[0], vals[3] - vals[2], vals)
    dS, dI, fv = ch["FI"][0], ch["FI"][1], ch["FI"][2]
    t74a = "tukee" if dS > 0 and -dI >= 0.5 * dS else "kumoaa" if dI > 0 else "ei-ratkea"
    gs = sorted(ch); xs4, ys4 = [ch[g][0] for g in gs], [ch[g][1] for g in gs]
    r74 = spear(xs4, ys4); p74 = float(np.mean([spear(xs4, list(rng.permutation(ys4))) <= r74 for _ in range(5000)]))
    t74b = "tukee" if r74 <= -0.3 and p74 < 0.05 else "kumoaa" if r74 >= 0 else "ei-ratkea"
    h74 = {"tests": [
        {"id": "suomi", "design": "tasmallisyys", "result": t74a, "date": today,
         "summary": f"Suomi 2012–2014 → 2022–2024: bruttosäästämisaste {fv[0]:.1f} → {fv[1]:.1f} % ({dS:+.1f}), bruttoinvestointiaste {fv[2]:.1f} → {fv[3]:.1f} % ({dI:+.1f}).",
         "detail": {"saving": [round(fv[0], 2), round(fv[1], 2)], "invest": [round(fv[2], 2), round(fv[3], 2)]}},
        {"id": "eu", "design": "toisto", "result": t74b, "date": today,
         "summary": f"{len(gs)} EU-maata: säästämisasteen ja investointiasteen muutos 2012–2014 → 2022–2024, Spearman ρ = {r74:+.2f} (permutaatio-p = {p74:.2f}).",
         "detail": {"rho": round(r74, 2), "p": round(p74, 3), "rows": {g: [round(ch[g][0], 1), round(ch[g][1], 1)] for g in gs}}},
    ], "predictions": []}

    # ——— H74b ———
    BS = {}
    url = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ei_bsco_m?indic=BS-UE-NY&s_adj=SA&unit=BAL&geo=FI&geo=SE&geo=DK&sinceTimePeriod=1999-01&format=JSON&lang=en"
    d = json.load(urllib.request.urlopen(url, timeout=120))
    ids, size = d["id"], d["size"]; cats = [{v: k for k, v in d["dimension"][i]["category"]["index"].items()} for i in ids]
    mon = {}
    for pos, v in d["value"].items():
        p_, idx = int(pos), []
        for s_ in reversed(size):
            idx.append(p_ % s_); p_ //= s_
        idx.reverse(); k = {ids[j]: cats[j][idx[j]] for j in range(len(ids))}
        mon.setdefault(k["geo"], {}).setdefault(int(k["time"][:4]), []).append(float(v))
    for g, yy in mon.items():
        BS[g] = {y: float(np.mean(v)) for y, v in yy.items() if len(v) >= 10}
    def tb(g, seed):
        s = KI["SRG_S14_S15"][g]; u = BS[g]
        yrs = [y for y in range(2000, 2025) if y not in (2020, 2021, 2022) and all(t in s and t in u for t in (y, y - 1)) and (y - 1) not in (2020, 2021)]
        a = [u[y] - u[y - 1] for y in yrs]; b = [s[y] - s[y - 1] for y in yrs]
        r = spear(a, b); rg = np.random.default_rng(seed)
        p = float(np.mean([spear(a, list(rg.permutation(b))) >= r for _ in range(5000)]))
        return r, p, len(yrs)
    rFI, pFI, nFI = tb("FI", 741); rSE, pSE, nSE = tb("SE", 742); rDK, pDK, nDK = tb("DK", 743)
    t74c = "tukee" if rFI >= 0.3 and pFI < 0.05 else "kumoaa" if rFI <= 0 else "ei-ratkea"
    t74d = "tukee" if rSE > 0 and rDK > 0 and min(pSE, pDK) < 0.05 else "kumoaa" if rSE <= 0 and rDK <= 0 else "ei-ratkea"
    h74b = {"tests": [
        {"id": "suomi", "design": "ajoitus", "result": t74c, "date": today,
         "summary": f"Suomi, {nFI} vuosimuutosta 2000–2024 (muutokset, joissa vuosi 2020 tai 2021 on mukana, jätetty pois): kuluttajien työttömyysodotukset ja kotitalouksien säästämisaste samana vuonna, Spearman ρ = {rFI:+.2f} (permutaatio-p = {pFI:.2f}).",
         "detail": {"rho": round(rFI, 2), "p": round(pFI, 3), "n": nFI}},
        {"id": "naapurit", "design": "toisto", "result": t74d, "date": today,
         "summary": f"Ruotsi ρ = {rSE:+.2f} (p = {pSE:.2f}, n = {nSE}), Tanska ρ = {rDK:+.2f} (p = {pDK:.2f}, n = {nDK}).",
         "detail": {"SE": [round(rSE, 2), round(pSE, 3)], "DK": [round(rDK, 2), round(pDK, 3)]}},
    ], "predictions": []}
    return h71, h72, h73, h74, h74b



def h75():
    """H75: jääkö kriisin alijäämä pysyväksi (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "kuntotesti"))
    from velka import ameco_all  # noqa: E402
    EU = ["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "EL", "ES", "FI", "FR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK"]
    CAPB = ameco_all("1.0.319.0.UBLGBP", years=range(2000, 2025))
    ids, mm = eurostat_multi("gov_10a_main", "na_item=B9&na_item=TR&na_item=TE&na_item=D41PAY&sector=S13&sector=S1314&unit=PC_GDP&sinceTimePeriod=2000")
    keys = [i for i in ids if i not in ("time", "freq")]
    G = {}
    for k, v in mm.items():
        d = dict(zip(keys, k)); G[(d["geo"], d["sector"], d["na_item"])] = v
    avg = lambda d, ys: float(np.mean([d[y] for y in ys])) if d and all(y in d for y in ys) else None
    def ex(g):
        c, s = CAPB.get(g, {}), G.get((g, "S1314", "B9"), {})
        return {y: c[y] - s[y] for y in c if y in s}
    W = {"2009": (range(2005, 2008), range(2014, 2017)), "2020": (range(2017, 2020), range(2023, 2025))}
    def loss(series, w):
        a, b = avg(series, W[w][0]), avg(series, W[w][1])
        return None if a is None or b is None else b - a
    L = {w: {g: loss(ex(g), w) for g in EU} for w in W}
    Lall = {w: {g: loss(CAPB.get(g, {}), w) for g in ("FI", "SE", "DK")} for w in W}
    def verdict(w):
        fi, se, dk = L[w]["FI"], L[w]["SE"], L[w]["DK"]
        # menetys = heikkeneminen = negatiivinen muutos; "suurempi menetys" = pienempi luku
        if fi <= se - 1.0 and fi <= dk - 1.0:
            return "tukee"
        if fi >= se or fi >= dk:
            return "kumoaa"
        return "ei-ratkea"
    v1, v2 = verdict("2009"), verdict("2020")
    rows = sorted([(v, g) for g, v in L["2009"].items() if v is not None])
    rank = [g for _, g in rows].index("FI") + 1; n = len(rows)
    v3 = "tukee" if rank <= n / 4 else "kumoaa" if rank > n / 2 else "ei-ratkea"
    def lv(g, w, i):
        return round(avg(ex(g), W[w][i]), 2)
    def rev_exp(g, w):
        tr, te, ip = G.get((g, "S13", "TR"), {}), G.get((g, "S13", "TE"), {}), G.get((g, "S13", "D41PAY"), {})
        pe = {y: te[y] - ip[y] for y in te if y in ip}
        r1 = lambda d, ys: None if avg(d, ys) is None else round(avg(d, ys), 1)
        return {"tr": [r1(tr, W[w][0]), r1(tr, W[w][1])], "pe": [r1(pe, W[w][0]), r1(pe, W[w][1])]}
    NO = ("FI", "SE", "DK")
    f = lambda x: f"{x:+.1f}"
    def summ(w):
        return (f"Suhdannekorjattu perusjäämä ilman sosiaaliturvarahastoja, % BKT:sta, {W[w][0][0]}–{W[w][0][-1]} → {W[w][1][0]}–{W[w][1][-1]}: " +
                ", ".join(f"{dict(FI='Suomi', SE='Ruotsi', DK='Tanska')[g]} {f(lv(g, w, 0))} → {f(lv(g, w, 1))} (muutos {f(L[w][g])})" for g in NO) +
                ". Koko julkinen talous: " + ", ".join(f"{g} {f(Lall[w][g])}" for g in NO) + ".")
    det = lambda w: {"loss": {g: round(L[w][g], 2) for g in NO}, "lossAll": {g: round(Lall[w][g], 2) for g in NO},
                     "levels": {g: [lv(g, w, 0), lv(g, w, 1)] for g in NO}, "revExp": {g: rev_exp(g, w) for g in NO}}
    h = {"tests": [
        {"id": "k2009", "design": "tasmallisyys", "result": v1, "date": today, "summary": summ("2009"), "detail": det("2009")},
        {"id": "k2020", "design": "toisto", "result": v2, "date": today, "summary": summ("2020"), "detail": det("2020")},
        {"id": "eu", "design": "toisto", "result": v3, "date": today,
         "summary": f"Kriisi 2009, {n} EU-maata: Suomen menetys {f(L['2009']['FI'])} %-yks. on {rank}. suurin. Mediaani {f(float(np.median([v for v, _ in rows])))}; suurimmat: " + ", ".join(f"{g} {f(v)}" for v, g in rows[:5]) + ".",
         "detail": {"rank": rank, "n": n, "median": round(float(np.median([v for v, _ in rows])), 2), "rows": {g: round(v, 2) for v, g in rows}}},
    ], "predictions": []}
    return h



def h76():
    """H76 ja H76b: menot vai tulot (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    C3 = ("FI", "SE", "DK"); geos = "&".join(f"geo={g}" for g in C3)
    amc = lambda v: ameco(v, ("FIN", "DNK", "SWE"), range(2000, 2025))
    CAPB, PB = amc("1.0.319.0.UBLGBP"), amc("1.0.319.0.UBLGIE")
    ids, mm = eurostat_multi("gov_10a_main", f"{geos}&na_item=B9&na_item=TR&na_item=D2REC&na_item=D5REC&na_item=D61REC&sector=S13&sector=S1314&unit=PC_GDP&sinceTimePeriod=2000")
    keys = [i for i in ids if i not in ("time", "freq")]; M = {}
    for k, v in mm.items():
        d = dict(zip(keys, k)); M[(d["geo"], d["sector"], d["na_item"])] = v
    COF = [f"GF{i:02d}" for i in range(1, 11)] + ["GF0107"] + [f"GF10{i:02d}" for i in range(1, 10)]
    ids, xx = eurostat_multi("gov_10a_exp", f"{geos}&na_item=TE&sector=S13&unit=PC_GDP&sinceTimePeriod=2000&" + "&".join(f"cofog99={c}" for c in COF))
    keys = [i for i in ids if i not in ("time", "freq")]; X = {}
    for k, v in xx.items():
        d = dict(zip(keys, k)); X[(d["geo"], d["cofog99"])] = v
    P = {"2022–2024": range(2022, 2025), "2005–2007": range(2005, 2008)}
    MISSING = []
    def val(g, ys):
        def a(d):
            got = [d[y] for y in ys if y in d]
            if len(got) < len(ys):
                MISSING.append(f"{g}:{len(got)}/{len(ys)}")
            return float(np.mean(got))
        v = {"capbEx": a(CAPB[g]) - a(M[(g, "S1314", "B9")]), "s1314": a(M[(g, "S1314", "B9")]), "cyc": a(PB[g]) - a(CAPB[g]),
             "TR": a(M[(g, "S13", "TR")]), "D2": a(M[(g, "S13", "D2REC")]), "D5": a(M[(g, "S13", "D5REC")]), "D61": a(M[(g, "S13", "D61REC")])}
        v["muut"] = v["TR"] - v["D2"] - v["D5"] - v["D61"]
        for c in COF:
            v[c] = a(X[(g, c)])
        v["GF01p"] = v["GF01"] - v["GF0107"]
        v["PE"] = sum(v[f"GF{i:02d}"] for i in range(1, 11)) - v["GF0107"]
        return v
    res = {}
    for per, ys in P.items():
        V = {g: val(g, ys) for g in C3}
        d = lambda k: V["FI"][k] - (V["SE"][k] + V["DK"][k]) / 2
        G = d("capbEx"); R = d("TR"); E = -d("PE"); S = -d("s1314"); C = -d("cyc")
        res[per] = {"G": G, "R": R, "E": E, "S": S, "C": C, "resid": G - (R + E + S + C),
                    "rev": {k: d(k) for k in ("D2", "D5", "D61", "muut")},
                    "exp": {k: -d(k) for k in ["GF01p"] + [f"GF{i:02d}" for i in range(2, 11)]},
                    "gf10": {k: -d(k) for k in [f"GF10{i:02d}" for i in range(1, 10)]},
                    "Gp": G + d("GF1002") - d("D61"), "Ep": E + d("GF1002"), "Rp": R - d("D61"),
                    "levels": {g: {k: round(V[g][k], 2) for k in ("capbEx", "TR", "PE", "D61", "GF1002", "s1314")} for g in C3}}
    def v(part, G):
        if G >= 0:
            return "ei-ratkea"
        return "tukee" if part <= 0.5 * G else "kumoaa" if part >= 0 else "ei-ratkea"
    a, b = res["2022–2024"], res["2005–2007"]
    tE = [v(a["E"], a["G"]), v(b["E"], b["G"]), v(a["Ep"], a["Gp"])]
    tR = [v(a["R"], a["G"]), v(b["R"], b["G"]), v(a["Rp"], a["Gp"])]
    f = lambda x: f"{x:+.1f}"
    NM = {"GF01p": "yleinen hallinto (ilman korkoja)", "GF02": "puolustus", "GF03": "järjestys ja turvallisuus", "GF04": "elinkeinoelämä", "GF05": "ympäristö",
          "GF06": "asuminen ja yhdyskunnat", "GF07": "terveys", "GF08": "kulttuuri ja vapaa-aika", "GF09": "koulutus", "GF10": "sosiaaliturva",
          "GF1001": "sairaus ja työkyvyttömyys", "GF1002": "vanhuus", "GF1003": "leskeys", "GF1004": "perhe ja lapset", "GF1005": "työttömyys", "GF1006": "asuminen",
          "GF1007": "muu syrjäytymisen ehkäisy", "GF1008": "T&K", "GF1009": "muu sosiaaliturva", "D2": "tuotannon ja tuonnin verot", "D5": "tulo- ja varallisuusverot",
          "D61": "sosiaaliturvamaksut", "muut": "muut tulot"}
    def summ(r, per):
        top = sorted(r["exp"].items(), key=lambda kv: kv[1])[:3]
        return (f"{per}, Suomi miinus Ruotsin ja Tanskan keskiarvo, % BKT:sta: perusjäämän ero ilman sosiaaliturvarahastoja G = {f(r['G'])}. "
                f"Tulot R = {f(r['R'])}, perusmenot E = {f(r['E'])}, sosiaaliturvarahastot S = {f(r['S'])}, suhdanne C = {f(r['C'])}, jäännös {f(r['resid'])}. "
                f"Suurimmat menoerät: " + ", ".join(f"{NM[k]} {f(x)}" for k, x in top) + ".")
    def summ3(r):
        return f"2022–2024 ilman vanhuusmenoja ja sosiaaliturvamaksuja: G′ = {f(r['Gp'])}, tulot R′ = {f(r['Rp'])}, menot E′ = {f(r['Ep'])}."
    rnd = lambda r: {k: (round(x, 2) if isinstance(x, float) else {kk: (round(vv, 2) if isinstance(vv, float) else vv) for kk, vv in x.items()}) for k, x in r.items() if k != "levels"} | {"levels": r["levels"]}
    det = [rnd(a), rnd(b), {"Gp": round(a["Gp"], 2), "Ep": round(a["Ep"], 2), "Rp": round(a["Rp"], 2)}]
    sums = [summ(a, "2022–2024"), summ(b, "2005–2007"), summ3(a)]
    ids_ = ["k2224", "k0507", "ilman-elakkeita"]; des = ["tasmallisyys", "toisto", "toisto"]
    h = {"tests": [{"id": ids_[i], "design": des[i], "result": tE[i], "date": today, "summary": sums[i], "detail": det[i]} for i in range(3)], "predictions": []}
    hb = {"tests": [{"id": ids_[i], "design": des[i], "result": tR[i], "date": today, "summary": sums[i], "detail": det[i]} for i in range(3)], "predictions": []}
    return h, hb



def h77():
    """H77–H77c: vanhuusmenojen kasvun hajotelma (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    C3 = ("FI", "SE", "DK"); geos = "&".join(f"geo={g}" for g in C3)
    _, xs = eurostat_multi("gov_10a_exp", f"{geos}&na_item=TE&sector=S13&unit=PC_GDP&cofog99=GF1002&sinceTimePeriod=2004")
    OA = {k[-1]: v for k, v in xs.items()}
    _, gd = eurostat_multi("nama_10_gdp", f"{geos}&na_item=B1GQ&unit=CP_MNAC&sinceTimePeriod=2004")
    GDP = {k[-1]: v for k, v in gd.items()}
    ids, pp = eurostat_multi("demo_pjanbroad", f"{geos}&sex=T&unit=NR&age=Y15-64&age=Y_GE65&sinceTimePeriod=2004")
    keys = [i for i in ids if i not in ("time", "freq")]; POP = {}
    for k, v in pp.items():
        d = dict(zip(keys, k)); POP[(d["geo"], d["age"])] = v
    W = ameco("1.0.0.0.HWCDW", ("FIN", "DNK", "SWE"), range(2004, 2025))
    P0, P1 = range(2005, 2008), range(2022, 2025)
    def factors(g, ys):
        f = {"dep": [], "lvl": [], "den": [], "ratio": []}
        for y in ys:
            S = OA[g][y] / 100 * GDP[g][y] * 1e6; o, w = POP[(g, "Y_GE65")][y], POP[(g, "Y15-64")][y]
            f["dep"].append(math.log(o / w)); f["lvl"].append(math.log(S / o / (W[g][y] * 1000))); f["den"].append(math.log(W[g][y] * 1000 * w / (GDP[g][y] * 1e6)))
            f["ratio"].append(math.log(OA[g][y] / 100))
        return {k: float(np.mean(v)) for k, v in f.items()}
    ch = {}
    for g in C3:
        a, b = factors(g, P0), factors(g, P1)
        ch[g] = {k: b[k] - a[k] for k in a}
        ch[g]["levels"] = {"oa": [round(float(np.mean([OA[g][y] for y in P0])), 2), round(float(np.mean([OA[g][y] for y in P1])), 2)],
                           "dep": [round(100 * math.exp(a["dep"]), 1), round(100 * math.exp(b["dep"]), 1)]}
    for g in C3:
        tot = ch[g]["dep"] + ch[g]["lvl"] + ch[g]["den"]
        assert abs(tot - ch[g]["ratio"]) < 1e-9, (g, tot, ch[g]["ratio"])
    ex = {k: ch["FI"][k] - (ch["SE"][k] + ch["DK"][k]) / 2 for k in ("dep", "lvl", "den", "ratio")}
    v = lambda sh: "tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"
    NM = {"dep": "väestötekijä", "lvl": "tasotekijä", "den": "jakajatekijä"}
    pct = lambda x: f"{100 * x:+.0f} %"
    s1 = (f"Suomi 2005–2007 → 2022–2024: vanhuusmenot {ch['FI']['levels']['oa'][0]:.1f} → {ch['FI']['levels']['oa'][1]:.1f} % BKT:sta (ln-muutos {ch['FI']['ratio']:+.3f}), "
          f"vanhushuoltosuhde {ch['FI']['levels']['dep'][0]:.1f} → {ch['FI']['levels']['dep'][1]:.1f}. Osuudet muutoksesta: " +
          ", ".join(f"{NM[k]} {pct(ch['FI'][k] / ch['FI']['ratio'])}" for k in NM) + ".")
    s2 = (f"Suomen ylimääräinen kasvu Ruotsin ja Tanskan keskiarvoon nähden (ln {ex['ratio']:+.3f}). Osuudet: " +
          ", ".join(f"{NM[k]} {pct(ex[k] / ex['ratio'])}" for k in NM) + ". Ruotsi: " +
          ", ".join(f"{NM[k]} {ch['SE'][k]:+.3f}" for k in NM) + "; Tanska: " + ", ".join(f"{NM[k]} {ch['DK'][k]:+.3f}" for k in NM) + ".")
    det = {"ch": {g: {k: (round(x, 3) if isinstance(x, float) else x) for k, x in ch[g].items()} for g in C3}, "excess": {k: round(x, 3) for k, x in ex.items()},
           "shareFI": {k: round(ch["FI"][k] / ch["FI"]["ratio"], 3) for k in NM}, "shareEx": {k: round(ex[k] / ex["ratio"], 3) for k in NM}}
    out = []
    for k in ("dep", "lvl", "den"):
        out.append({"tests": [
            {"id": "suomi", "design": "tasmallisyys", "result": v(ch["FI"][k] / ch["FI"]["ratio"]), "date": today, "summary": s1, "detail": det},
            {"id": "ero", "design": "toisto", "result": v(ex[k] / ex["ratio"]), "date": today, "summary": s2, "detail": det},
        ], "predictions": []})
    return tuple(out)



def h78():
    """H78–H78c: eläke saajaa kohden, saajien osuus vai hoiva (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    C3 = ("FI", "SE", "DK"); geos = "&".join(f"geo={g}" for g in C3)
    def by(ds, params, dim):
        ids, xx = eurostat_multi(ds, f"{geos}&{params}")
        keys = [i for i in ids if i not in ("time", "freq")]; out = {}
        for k, v in xx.items():
            d = dict(zip(keys, k)); out[(d["geo"], d[dim]) if dim else d["geo"]] = v
        return out
    SP = by("spr_exp_fol", "spscheme=TOTAL&spdepm=TOTAL&unit=MIO_NAC&sinceTimePeriod=2005&" + "&".join(f"spdep={x}" for x in ("SPR", "CASH_P_OLD_PEN", "CASH_P_AOLD_PEN", "CASH_P_PART_PEN", "KND")), "spdep")
    BEN = by("spr_pns_ben", "spdepb=OLD_TOT&spdepm=TOTAL&spscheme=TOTAL&sex=T&unit=PER&sinceTimePeriod=2005", None)
    POP = by("demo_pjanbroad", "sex=T&unit=NR&age=Y_GE65&sinceTimePeriod=2005", None)
    HI = by("prc_hicp_aind", "unit=INX_A_AVG&coicop=CP00&sinceTimePeriod=2005", None)
    W = ameco("1.0.0.0.HWCDW", ("FIN", "DNK", "SWE"), range(2005, 2025))
    P0, P1 = range(2006, 2009), range(2022, 2025)
    miss = []
    def m(d, ys, tag):
        got = [d[y] for y in ys if y in d]
        if len(got) < len(ys):
            miss.append(f"{tag}:{len(got)}/{len(ys)}")
        return float(np.mean(got))
    def comp(g, ys):
        def per(y):
            if not all(y in SP.get((g, k), {}) for k in ("SPR", "CASH_P_OLD_PEN", "KND")) or y not in BEN.get(g, {}):
                return None
            p = sum(SP.get((g, k), {}).get(y, 0.0) for k in ("CASH_P_OLD_PEN", "CASH_P_AOLD_PEN", "CASH_P_PART_PEN")) * 1e6
            kk, tot = SP[(g, "KND")][y] * 1e6, SP[(g, "SPR")][y] * 1e6
            n, w, b = POP[g][y], W[g][y] * 1000, BEN[g][y]
            return {"pb": p / b / w, "c": b / n, "k": kk / n / w, "o": (tot - p - kk) / n / w, "lnpb": math.log(p / b / w)}
        rows = [r for y in ys if (r := per(y)) is not None]
        if len(rows) < len(ys):
            miss.append(f"{g}:{len(rows)}/{len(ys)}")
        return {k: float(np.mean([r[k] for r in rows])) for k in rows[0]}
    R = {g: (comp(g, P0), comp(g, P1)) for g in C3}
    parts = {}
    for g in C3:
        a, b = R[g]
        mc, mp = (a["c"] + b["c"]) / 2, (a["pb"] + b["pb"]) / 2
        parts[g] = {"pb": (b["pb"] - a["pb"]) * mc, "c": (b["c"] - a["c"]) * mp, "k": b["k"] - a["k"], "o": b["o"] - a["o"]}
        parts[g]["X"] = sum(parts[g].values())
        x0, x1 = a["pb"] * a["c"] + a["k"] + a["o"], b["pb"] * b["c"] + b["k"] + b["o"]
        assert abs((x1 - x0) - parts[g]["X"]) < 1e-9
        parts[g]["X0"], parts[g]["X1"] = x0, x1
    ex = {k: parts["FI"][k] - (parts["SE"][k] + parts["DK"][k]) / 2 for k in ("pb", "c", "k", "o", "X")}
    v = lambda sh: "tukee" if sh >= 0.5 else "kumoaa" if sh < 0.25 else "ei-ratkea"
    # T3: indeksointi
    dlnp = math.log(m(HI["FI"], P1, "hicp")) - math.log(m(HI["FI"], P0, "hicp"))
    dlnw = math.log(m(W["FI"], P1, "w")) - math.log(m(W["FI"], P0, "w"))
    idx = 0.8 * (dlnp - dlnw); act = R["FI"][1]["lnpb"] - R["FI"][0]["lnpb"]
    t3 = "tukee" if act - idx >= 0.10 else "kumoaa" if act - idx <= 0 else "ei-ratkea"
    NM = {"pb": "eläke saajaa kohden", "c": "saajien osuus", "k": "hoiva", "o": "muut"}
    pc = lambda x, t: f"{100 * x / t:+.0f} %"
    lv = {g: {"pbPct": [round(100 * R[g][0]["pb"], 1), round(100 * R[g][1]["pb"], 1)], "cov": [round(100 * R[g][0]["c"], 1), round(100 * R[g][1]["c"], 1)],
              "kPct": [round(100 * R[g][0]["k"], 1), round(100 * R[g][1]["k"], 1)], "X": [round(100 * parts[g]["X0"], 1), round(100 * parts[g]["X1"], 1)]} for g in C3}
    s1 = (f"Vanhuusmenot 65 vuotta täyttänyttä kohden, % keskiansiosta, 2006–2008 → 2022–2024: " +
          ", ".join(f"{dict(FI='Suomi', SE='Ruotsi', DK='Tanska')[g]} {lv[g]['X'][0]:.0f} → {lv[g]['X'][1]:.0f}" for g in C3) +
          f". Suomen ylimääräinen kasvu {100 * ex['X']:+.1f} %-yks.; osuudet: " + ", ".join(f"{NM[k]} {pc(ex[k], ex['X'])}" for k in NM) + ".")
    s2 = (f"Suomen oma muutos {100 * parts['FI']['X']:+.1f} %-yks.; osuudet: " + ", ".join(f"{NM[k]} {pc(parts['FI'][k], parts['FI']['X'])}" for k in NM) +
          f". Eläke saajaa kohden, % keskiansiosta: Suomi {lv['FI']['pbPct'][0]:.0f} → {lv['FI']['pbPct'][1]:.0f}, Ruotsi {lv['SE']['pbPct'][0]:.0f} → {lv['SE']['pbPct'][1]:.0f}, Tanska {lv['DK']['pbPct'][0]:.0f} → {lv['DK']['pbPct'][1]:.0f}." +
          f" Saajien osuus 65 vuotta täyttäneistä: Suomi {lv['FI']['cov'][0]:.0f} → {lv['FI']['cov'][1]:.0f} %.")
    s3 = (f"Suomi: eläke saajaa kohden suhteessa keskiansioon, toteutunut Δln {act:+.3f}; pelkän työeläkeindeksin mukainen {idx:+.3f} "
          f"(hinnat Δln {dlnp:+.3f}, keskiansio Δln {dlnw:+.3f}); ylitys {act - idx:+.3f}.")
    det = {"parts": {g: {k: round(100 * x, 2) for k, x in parts[g].items()} for g in C3}, "excess": {k: round(100 * x, 2) for k, x in ex.items()}, "levels": lv,
           "index": {"act": round(act, 3), "idx": round(idx, 3), "dlnp": round(dlnp, 3), "dlnw": round(dlnw, 3)}, "missing": sorted(set(miss))}
    mk = lambda k, extra=None: {"tests": [
        {"id": "ylimaara", "design": "tasmallisyys", "result": v(ex[k] / ex["X"]), "date": today, "summary": s1, "detail": det},
        {"id": "suomi", "design": "toisto", "result": v(parts["FI"][k] / parts["FI"]["X"]), "date": today, "summary": s2, "detail": det},
    ] + ([extra] if extra else []), "predictions": []}
    return (mk("pb", {"id": "indeksi", "design": "tasmallisyys", "result": t3, "date": today, "summary": s3, "detail": det["index"]}), mk("c"), mk("k"))



def h79():
    """H79: kypsyminen jatkuu; lukitut ennusteet 2026 ja 2030 (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    PEN = ("CASH_P_OLD_PEN", "CASH_P_AOLD_PEN", "CASH_P_PART_PEN")
    _, sp = eurostat_multi("spr_exp_fol", "geo=FI&spscheme=TOTAL&spdepm=TOTAL&unit=MIO_NAC&sinceTimePeriod=2005&" + "&".join(f"spdep={x}" for x in PEN))
    P = {}
    for k, v in sp.items():
        for y, x in v.items():
            P.setdefault(y, {})[k[1] if k[1] in PEN else next(i for i in k if i in PEN)] = x
    _, bn = eurostat_multi("spr_pns_ben", "geo=FI&spdepb=OLD_TOT&spdepm=TOTAL&spscheme=TOTAL&sex=T&unit=PER&sinceTimePeriod=2005")
    B_ = next(iter(bn.values()))
    _, hi = eurostat_multi("prc_hicp_aind", "geo=FI&unit=INX_A_AVG&coicop=CP00&sinceTimePeriod=2005")
    H = next(iter(hi.values()))
    W = ameco("1.0.0.0.HWCDW", ("FIN",), range(2005, 2031))["FI"]
    r = {y: 100 * sum(P[y].values()) * 1e6 / B_[y] / (W[y] * 1000) for y in sorted(P) if y in B_ and y in W and "CASH_P_OLD_PEN" in P[y]}
    last = max(y for y in r if y <= 2024)
    d = {y: math.log(r[y]) - math.log(r[y - 1]) for y in r if y - 1 in r and y <= last}
    ix = {y: 0.8 * ((math.log(H[y]) - math.log(H[y - 1])) - (math.log(W[y]) - math.log(W[y - 1]))) for y in d}
    adj = {y: d[y] - ix[y] for y in d}
    m1 = float(np.mean([adj[y] for y in range(2009, 2017)])); m2 = float(np.mean([adj[y] for y in range(2017, last + 1)]))
    t1 = "tukee" if m1 >= 0.005 and m2 >= 0.005 else "kumoaa" if m1 <= 0 or m2 <= 0 else "ei-ratkea"
    tot = sum(adj[y] for y in range(2008, last + 1)); s11 = adj[2011] / tot
    t2 = "tukee" if s11 < 0.25 else "kumoaa" if s11 > 0.5 else "ei-ratkea"
    drift = lambda t: (math.log(r[t]) - math.log(r[2008])) / (t - 2008)
    preds = []
    for pid, year in (("h79-elake-2026", 2026), ("h79-elake-2030", 2030)):
        h = year - last
        errs = [r[t + h] - r[t] * math.exp(h * drift(t)) for t in range(2012, last - h + 1)]
        q10, q90 = (float(v) for v in np.quantile(errs, [0.1, 0.9]))
        raw = r[last] * math.exp(h * drift(last))
        med = float(np.median(errs)); pt = raw + med  # korjaus 2.12.2026: piste harhakorjattu kuten väli
        q10, q90 = q10 - med, q90 - med
        act = round(r[year], 1) if year in r and year in B_ else None
        preds.append({"id": pid, "target": "Keskimääräinen vanhuuseläke, % keskiansiosta (ESSPROS / AMECO)", "year": year,
                      "point": round(pt, 1), "lo": round(pt + q10, 1), "hi": round(pt + q90, 1), "registered": "2026-12-02",
                      "basis": f"Vuoden {last} arvo {r[last]:.1f} × exp({h} × {drift(last):.4f}) = {raw:.1f}; kasvu = keskimääräinen ln-muutos 2008–{last}. Piste korjattu takautuvien virheiden mediaanilla ({med:+.1f}); 80 %:n väli {len(errs)} takautuvan {h} vuoden ennusteen virheistä.",
                      "actual": act})
    f3 = lambda x: f"{x:+.4f}"
    h79 = {"tests": [
        {"id": "jaksot", "design": "toisto", "result": t1, "date": today,
         "summary": f"Keskimääräinen vanhuuseläke suhteessa keskiansioon {r[2008]:.1f} % (2008) → {r[last]:.1f} % ({last}). Indeksikorjattu ln-muutos vuodessa: 2009–2016 {f3(m1)}, 2017–{last} {f3(m2)}.",
         "detail": {"m1": round(m1, 4), "m2": round(m2, 4), "r": {y: round(v, 2) for y, v in r.items() if y <= last}, "adj": {y: round(v, 4) for y, v in adj.items()}}},
        {"id": "takuu2011", "design": "ajoitus", "result": t2, "date": today,
         "summary": f"Vuoden 2011 indeksikorjattu muutos {f3(adj[2011])} on {100 * s11:.0f} % jakson 2008–{last} summasta ({f3(tot)}).",
         "detail": {"y2011": round(adj[2011], 4), "total": round(tot, 4), "share": round(s11, 3)}},
    ], "predictions": preds}
    return h79



def h80_84():
    """H80–H84: ohjausvalta, toinen mahdollisuus ja ulkopuolisuus (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    EU = ["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "EL", "ES", "FI", "FR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK"]
    CC = EU + ["NO"]; NB = ("SE", "DK", "NO")
    rk = lambda z: np.argsort(np.argsort(np.array(z))).astype(float)
    spear = lambda x, y: float(np.corrcoef(rk(x), rk(y))[0, 1])
    def partial(xv, yv, zv):
        X, Y, Z = rk(xv), rk(yv), rk(zv); A = np.column_stack([np.ones(len(Z)), Z])
        rx = X - A @ np.linalg.lstsq(A, X, rcond=None)[0]; ry = Y - A @ np.linalg.lstsq(A, Y, rcond=None)[0]
        return float(np.corrcoef(rx, ry)[0, 1])
    rng = np.random.default_rng(80)
    def perm(fn, x, y, z=None, side=-1):
        r = fn(x, y) if z is None else fn(x, y, z)
        sims = [(fn(x, list(rng.permutation(y))) if z is None else fn(x, list(rng.permutation(y)), z)) for _ in range(5000)]
        return r, float(np.mean([s <= r for s in sims])) if side < 0 else float(np.mean([s >= r for s in sims]))
    def get(ds, q, yr=None, by=None):
        ids, d = eurostat_multi(ds, q); keys = [i for i in ids if i not in ("time", "freq")]; out = {}
        for k, v in d.items():
            kk = dict(zip(keys, k)); key = kk["geo"] if by is None else (kk["geo"], kk[by])
            out[key] = v if yr is None else v.get(yr)
        return out
    # Mittarit
    LO = get("ilc_pw10", "sex=T&isced11=TOTAL&unit=PC", 2022, "age")
    left = {g: LO.get((g, "Y_GE16")) for g in CC}
    fam = {}
    for f in ("DAY", "WEEK"):
        for g, v in get("ilc_scp09", f"frequenc={f}&pers_cat=FAM_REL&isced11=TOTAL&age=Y_GE16&sex=T&unit=PC", 2022).items():
            if v is not None:
                fam[g] = fam.get(g, 0.0) + v
    ACT = ["KND_PSJOB", "KND_VT", "CASH_P_VT_ALL", "CASH_LUMP_VT_ALL"]; PAS = ["CASH_P_UNE_FULL", "CASH_P_UNE_PART"]
    E = get("spr_exp_fun", "&".join(f"spdep={x}" for x in ACT + PAS) + "&spscheme=TOTAL&spdepm=TOTAL&unit=MIO_PPS&sinceTimePeriod=2017&untilTimePeriod=2019", None, "spdep")
    act = {}
    for g in CC:
        sh = []
        for y in (2017, 2018, 2019):
            a = [E[(g, i)][y] for i in ACT if (g, i) in E and y in E[(g, i)]]; p = [E[(g, i)][y] for i in PAS if (g, i) in E and y in E[(g, i)]]
            if a and p and sum(a) + sum(p) > 0:
                sh.append(100 * sum(a) / (sum(a) + sum(p)))
        if len(sh) >= 2:
            act[g] = float(np.mean(sh))
    learn = get("trng_lfse_01", "sex=T&age=Y25-64&unit=PC", 2022)
    single = get("ilc_lvph02", "hhcomp=A1&unit=PC", 2022)
    base = [g for g in CC if left.get(g) is not None and fam.get(g) is not None and g in act and learn.get(g) is not None]
    ra, rl = rk([act[g] for g in base]), rk([learn[g] for g in base])
    sc = {g: (ra[i] + rl[i]) / 2 for i, g in enumerate(base)}
    # H80
    x, y, z = [sc[g] for g in base], [left[g] for g in base], [fam[g] for g in base]
    r80, p80 = perm(partial, x, y, z, -1)
    t80a = "tukee" if r80 <= -0.3 and p80 < 0.05 else "kumoaa" if r80 >= 0 else "ei-ratkea"
    med = float(np.median(z)); lo_g = [g for g in base if fam[g] < med]; hi_g = [g for g in base if fam[g] >= med]
    rl_, rh_ = spear([sc[g] for g in lo_g], [left[g] for g in lo_g]), spear([sc[g] for g in hi_g], [left[g] for g in hi_g])
    t80b = "tukee" if rl_ <= -0.4 and rl_ < rh_ else "kumoaa" if rl_ >= 0 else "ei-ratkea"
    # H81
    ED = {}
    for a in ("Y25-34", "Y35-49", "Y50-64"):
        for e in ("ED0-2", "ED5-8"):
            for g, v in get("ilc_pw10", f"sex=T&age={a}&isced11={e}&unit=PC", 2022).items():
                ED.setdefault(g, {})[(a, e)] = v
    gap = {}
    for g, d in ED.items():
        vals = [d.get((a, "ED0-2")) - d.get((a, "ED5-8")) for a in ("Y25-34", "Y35-49", "Y50-64") if d.get((a, "ED0-2")) is not None and d.get((a, "ED5-8")) is not None]
        if len(vals) == 3:
            gap[g] = float(np.mean(vals))
    fi = gap["FI"]; nb = {g: gap.get(g) for g in NB}
    t81a = ("tukee" if all(v is not None and fi >= v + 2 for v in nb.values()) else
            "kumoaa" if sum(1 for v in nb.values() if v is not None and fi < v) >= 2 else "ei-ratkea")
    b81 = [g for g in base if g in gap]
    r81, p81 = perm(spear, [gap[g] for g in b81], [sc[g] for g in b81], None, -1)
    t81b = "tukee" if r81 <= -0.3 and p81 < 0.05 else "kumoaa" if r81 >= 0 else "ei-ratkea"
    # H82
    b82 = [g for g in base if single.get(g) is not None]
    r82, p82 = perm(partial, [single[g] for g in b82], [left[g] for g in b82], [fam[g] for g in b82], +1)
    t82 = "tukee" if r82 >= 0.3 and p82 < 0.05 else "kumoaa" if r82 <= 0 else "ei-ratkea"
    # H83
    knd = get("spr_exp_fol", "spdep=KND&spscheme=TOTAL&spdepm=TOTAL&unit=PC_GDP", 2022)
    pp = get("demo_pjanbroad", "sex=T&unit=NR&age=Y_GE65&age=TOTAL", 2022, "age")
    care = {g: knd[g] / (pp[(g, "Y_GE65")] / pp[(g, "TOTAL")]) for g in CC if knd.get(g) is not None and pp.get((g, "Y_GE65")) and pp.get((g, "TOTAL"))}
    old = {g: (LO[(g, "Y65-74")] + LO[(g, "Y_GE75")]) / 2 for g in CC if LO.get((g, "Y65-74")) is not None and LO.get((g, "Y_GE75")) is not None}
    work = {g: float(np.mean([LO[(g, a)] for a in ("Y16-24", "Y25-34", "Y35-49", "Y50-64")])) for g in CC if all(LO.get((g, a)) is not None for a in ("Y16-24", "Y25-34", "Y35-49", "Y50-64"))}
    b83 = [g for g in CC if g in care and g in old and g in work]
    r83a, p83a = perm(spear, [care[g] for g in b83], [old[g] for g in b83], None, -1)
    r83b, p83b = perm(spear, [care[g] for g in b83], [old[g] - work[g] for g in b83], None, -1)
    v83 = lambda r, p: "tukee" if r <= -0.3 and p < 0.05 else "kumoaa" if r >= 0 else "ei-ratkea"
    t83a, t83b = v83(r83a, p83a), v83(r83b, p83b)
    desc = {a: round(LO[("FI", a)] - float(np.mean([LO[(g, a)] for g in NB])), 1) for a in ("Y16-24", "Y25-34", "Y35-49", "Y50-64", "Y65-74", "Y_GE75")}
    # H84
    LP = get("ilc_lvps08", "age=Y20-24&sex=T&unit=PC&sinceTimePeriod=2014&untilTimePeriod=2020")
    LA = get("yth_demo_030", "sex=T&sinceTimePeriod=2014&untilTimePeriod=2020")
    def did(S):
        ok = [g for g in ("FI",) + NB if g in S and all(y in S[g] for y in (2014, 2015, 2016, 2018, 2019, 2020))]  # Norjalta puuttuu kotoa lähdön ikä
        ch = {g: float(np.mean([S[g][y] for y in (2018, 2019, 2020)])) - float(np.mean([S[g][y] for y in (2014, 2015, 2016)])) for g in ok}
        return ch["FI"] - float(np.mean([ch[g] for g in ok if g != "FI"])), ch
    d1, c1 = did(LP); d2, c2 = did(LA)
    t84a = "tukee" if d1 <= -2 else "kumoaa" if d1 >= 0 else "ei-ratkea"
    t84b = "tukee" if d2 <= -0.3 else "kumoaa" if d2 >= 0 else "ei-ratkea"
    LA2 = get("yth_demo_030", "sex=T&sinceTimePeriod=2022&untilTimePeriod=2024")
    BU = get("ilc_mdes04", "hhcomp=A1_LT65&rskpovth=TOTAL&unit=PC&sinceTimePeriod=2022&untilTimePeriod=2024")
    m3 = lambda d: float(np.mean([d[y] for y in (2022, 2023, 2024) if y in d])) if d and any(y in d for y in (2022, 2023, 2024)) else None
    b84 = [g for g in CC if m3(LA2.get(g)) is not None and m3(BU.get(g)) is not None]
    r84, p84 = perm(spear, [m3(LA2[g]) for g in b84], [m3(BU[g]) for g in b84], None, -1)
    t84c = "tukee" if r84 <= -0.3 and p84 < 0.05 else "kumoaa" if r84 >= 0 else "ei-ratkea"
    f2 = lambda v: f"{v:+.2f}"; f1 = lambda v: f"{v:+.1f}"
    nm = {"FI": "Suomi", "SE": "Ruotsi", "DK": "Tanska", "NO": "Norja"}
    h80 = {"tests": [
        {"id": "eu", "design": "toisto", "result": t80a, "date": today,
         "summary": f"{len(base)} maata, 2022: toisen mahdollisuuden indeksi ja ulkopuolisuuden tunne, osittainen Spearman (perhesiteet vakioitu) ρ = {f2(r80)} (p = {p80:.2f}). Suomi: ulkopuolisuus {left['FI']:.1f} %, perhesiteet {fam['FI']:.1f} %, aktiivisten palvelujen osuus {act['FI']:.1f} %, aikuiskoulutus {learn['FI']:.1f} %.",
         "detail": {"rho": round(r80, 2), "p": round(p80, 3), "n": len(base), "rows": {g: {"left": left[g], "fam": round(fam[g], 1), "act": round(act[g], 1), "learn": learn[g], "index": sc[g]} for g in base}}},
        {"id": "ryhmat", "design": "tasmallisyys", "result": t80b, "date": today,
         "summary": f"Heikkojen perhesiteiden maat ({len(lo_g)}): ρ = {f2(rl_)}; vahvojen siteiden maat ({len(hi_g)}): ρ = {f2(rh_)}. Suomi kuuluu {'heikkojen' if 'FI' in lo_g else 'vahvojen'} siteiden ryhmään.",
         "detail": {"rhoLow": round(rl_, 2), "rhoHigh": round(rh_, 2), "low": lo_g, "high": hi_g, "median": round(med, 1)}},
    ], "predictions": []}
    h81 = {"tests": [
        {"id": "pohjoismaat", "design": "tasmallisyys", "result": t81a, "date": today,
         "summary": "Ulkopuolisuuden koulutusero (perusaste miinus korkea-aste, 25–64-vuotiaiden ikäryhmät), %-yks.: " + ", ".join(f"{nm[g]} {f1(gap[g])}" for g in ("FI",) + NB if g in gap) + f". EU-mediaani {f1(float(np.median([gap[g] for g in EU if g in gap])))}.",
         "detail": {"gap": {g: round(v, 2) for g, v in gap.items()}}},
        {"id": "eu", "design": "toisto", "result": t81b, "date": today,
         "summary": f"{len(b81)} maata: koulutusero ja toisen mahdollisuuden indeksi, Spearman ρ = {f2(r81)} (p = {p81:.2f}).",
         "detail": {"rho": round(r81, 2), "p": round(p81, 3), "n": len(b81)}},
    ], "predictions": []}
    h82 = {"tests": [
        {"id": "eu", "design": "toisto", "result": t82, "date": today,
         "summary": f"{len(b82)} maata, 2022: yhden hengen kotitalouksien osuus ja ulkopuolisuus, osittainen Spearman (perhesiteet vakioitu) ρ = {f2(r82)} (p = {p82:.2f}). Suomi: yhden hengen kotitalouksia {single['FI']:.1f} %.",
         "detail": {"rho": round(r82, 2), "p": round(p82, 3), "n": len(b82)}},
    ], "predictions": []}
    h83 = {"tests": [
        {"id": "taso", "design": "toisto", "result": t83a, "date": today,
         "summary": f"{len(b83)} maata, 2022: vanhusten hoiva (luontoisetuudet % BKT:sta / 65+ osuus) ja 65 vuotta täyttäneiden ulkopuolisuus, Spearman ρ = {f2(r83a)} (p = {p83a:.2f}). Suomi: ulkopuolisuus 65+ {old['FI']:.1f} %, hoiva {care['FI']:.2f}; Ruotsi {old['SE']:.1f} % ja {care['SE']:.2f}; Tanska {old['DK']:.1f} % ja {care['DK']:.2f}; Norja {old['NO']:.1f} % ja {care['NO']:.2f}.",
         "detail": {"rho": round(r83a, 2), "p": round(p83a, 3), "n": len(b83), "rows": {g: {"care": round(care[g], 2), "old": round(old[g], 1), "work": round(work[g], 1)} for g in b83}, "descFIvsNordic": desc}},
        {"id": "kaltevuus", "design": "toisto", "result": t83b, "date": today,
         "summary": f"Ikäkaltevuus (65+ miinus 16–64) ja vanhusten hoiva, Spearman ρ = {f2(r83b)} (p = {p83b:.2f}). Suomen kaltevuus {f1(old['FI'] - work['FI'])} %-yks.; Ruotsi {f1(old['SE'] - work['SE'])}, Tanska {f1(old['DK'] - work['DK'])}, Norja {f1(old['NO'] - work['NO'])}.",
         "detail": {"rho": round(r83b, 2), "p": round(p83b, 3)}},
    ], "predictions": []}
    h84 = {"tests": [
        {"id": "asuminen2017", "design": "luonnollinen", "result": t84a, "date": today,
         "summary": "20–24-vuotiaiden vanhempien luona asuminen, muutos 2014–2016 → 2018–2020, %-yks.: " + ", ".join(f"{nm[g]} {f1(c1[g])}" for g in ("FI",) + NB) + f". Suomi miinus naapurien keskiarvo {f1(d1)}.",
         "detail": {"did": round(d1, 2), "change": {g: round(v, 2) for g, v in c1.items()}}},
        {"id": "lahtoika2017", "design": "luonnollinen", "result": t84b, "date": today,
         "summary": "Kotoa lähdön keski-ikä, muutos 2014–2016 → 2018–2020, vuotta: " + ", ".join(f"{nm[g]} {f1(c2[g])}" for g in ("FI",) + NB if g in c2) + f". Suomi miinus naapurien keskiarvo {f2(d2)}.",
         "detail": {"did": round(d2, 2), "change": {g: round(v, 2) for g, v in c2.items()}}},
        {"id": "hinta", "design": "toisto", "result": t84c, "date": today,
         "summary": f"{len(b84)} maata, 2022–2024: kotoa lähdön ikä ja yksin asuvat alle 65-vuotiaat, jotka eivät selviä yllättävästä menosta, Spearman ρ = {f2(r84)} (p = {p84:.2f}).",
         "detail": {"rho": round(r84, 2), "p": round(p84, 3), "n": len(b84)}},
    ], "predictions": []}
    return h80, h81, h82, h83, h84



def h85():
    """H85: nuorten asunnonomistukseen pääsy ja syntyvyys (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    rk = lambda z: np.argsort(np.argsort(np.array(z))).astype(float)
    spear = lambda x, y: float(np.corrcoef(rk(x), rk(y))[0, 1])
    rng = np.random.default_rng(85)
    def perm(x, y):
        r = spear(x, y)
        return r, float(np.mean([spear(x, list(rng.permutation(y))) >= r for _ in range(5000)]))
    # T1 koko maa
    ids, z = px("velk/157z.px", [("ikaryhma_10_20180101", ["25-34"]), ("sukupuoli_9_20180101", ["SSS"]), ("velkatyyppi_14_20250515", ["11"]),
                                 ("timeperiod_y", "*"), ("contentscode", ["hvelk_osuus"])])
    yi = ids.index("timeperiod_y")
    own = {int(k[yi]): v for k, v in z.items()}
    ind = json.load(open(os.path.join(ROOT, "src", "data", "indicators.json")))
    items = ind if isinstance(ind, list) else ind.get("series", ind.get("indicators", ind))
    items = items if isinstance(items, list) else list(items.values())
    t1 = {int(y): v for y, v in next(i for i in items if i.get("key") == "statfin.synt.tfr_order_1")["values"]}
    pairs = [(own[t] - own[t - 1], t1[t + 1] - t1[t]) for t in range(2003, 2026) if t in own and t - 1 in own and t + 1 in t1 and t in t1]
    r1, p1 = perm([a for a, _ in pairs], [b for _, b in pairs])
    v1 = "tukee" if r1 >= 0.3 and p1 < 0.05 else "kumoaa" if r1 <= 0 else "ei-ratkea"
    # T2–T3 maakunnat
    ids_q, q = px("velk/157q.px", [("Alue", "*"), ("ikaryhma_10_20180101", ["25-34"]), ("velkatyyppi_14_20250515", ["11"]),
                                   ("timeperiod_y", "*"), ("contentscode", ["velkas_osuus"])])
    ai, yq = ids_q.index("Alue"), ids_q.index("timeperiod_y")
    ids_t, tf = px("synt/12du.px", [("alue_23_20260101", "*"), ("contentscode", ["tfr"]), ("timeperiod_y", "*")])
    yt = ids_t.index("timeperiod_y")
    regions = sorted({k[0] for k in tf if k[0].startswith("MK") and k[0] != "MK21"})
    O = {r: {int(k[yq]): v for k, v in q.items() if k[ai] == r} for r in regions}
    T = {r: {int(k[yt]): v for k, v in tf.items() if k[0] == r} for r in regions}
    m = lambda d, ys: float(np.mean([d[y] for y in ys]))
    def reg(a, b):
        rs = [r for r in regions if all(y in O[r] and y in T[r] for y in list(a) + list(b))]
        x = [m(O[r], b) - m(O[r], a) for r in rs]; y = [m(T[r], b) - m(T[r], a) for r in rs]
        rho, p = perm(x, y)
        return rho, p, rs, x, y
    r2, p2, rs2, x2, y2 = reg(range(2010, 2013), range(2022, 2025))
    r3, p3, rs3, x3, y3 = reg(range(2002, 2005), range(2010, 2013))
    v = lambda r, p: "tukee" if r >= 0.4 and p < 0.05 else "kumoaa" if r <= 0 else "ei-ratkea"
    f2 = lambda x: f"{x:+.2f}"
    fi0, fi1 = m(own, range(2010, 2013)), m(own, range(2022, 2026))
    return {"tests": [
        {"id": "ajoitus", "design": "ajoitus", "result": v1, "date": today,
         "summary": f"Koko maa, {len(pairs)} vuotta: 25–34-vuotiaiden asuntovelallisten osuuden muutos ja seuraavan vuoden esikoisten hedelmällisyyden muutos, Spearman ρ = {f2(r1)} (p = {p1:.2f}). Asuntovelallisten osuus 25–34-vuotiaista {own[2002]:.1f} % (2002), {own[2010]:.1f} % (2010), {own[max(own)]:.1f} % ({max(own)}).",
         "detail": {"rho": round(r1, 2), "p": round(p1, 3), "n": len(pairs), "own": {y: round(v_, 1) for y, v_ in sorted(own.items())}}},
        {"id": "maakunnat", "design": "annos", "result": v(r2, p2), "date": today,
         "summary": f"{len(rs2)} maakuntaa, 2010–2012 → 2022–2024: nuorten (25–34) asuntokuntien asuntovelallisuuden muutos ja kokonaishedelmällisyyden muutos, Spearman ρ = {f2(r2)} (p = {p2:.2f}). Asuntovelallisuuden muutos vaihteli {min(x2):+.1f} … {max(x2):+.1f} %-yks.",
         "detail": {"rho": round(r2, 2), "p": round(p2, 3), "n": len(rs2), "rows": {r: [round(a, 2), round(b, 3)] for r, a, b in zip(rs2, x2, y2)}}},
        {"id": "maakunnat-aiempi", "design": "toisto", "result": v(r3, p3), "date": today,
         "summary": f"{len(rs3)} maakuntaa, 2002–2004 → 2010–2012: sama vertailu, Spearman ρ = {f2(r3)} (p = {p3:.2f}).",
         "detail": {"rho": round(r3, 2), "p": round(p3, 3), "n": len(rs3), "rows": {r: [round(a, 2), round(b, 3)] for r, a, b in zip(rs3, x3, y3)}}},
    ], "predictions": []}



def h86():
    """H86: kotoa lähdön ajoitus ja esikoiset, kaareva yhteys (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    CC = ["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "EL", "ES", "FI", "FR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK", "NO", "IS", "CH"]
    geos = "&".join(f"geo={g}" for g in CC)
    _, la = eurostat_multi("yth_demo_030", f"sex=F&{geos}&sinceTimePeriod=2005")
    L = {k[-1]: v for k, v in la.items()}
    ids, fd = eurostat_multi("demo_find", f"indic_de=TOTFERRT&indic_de=LBIRTHR1PC&indic_de=AGEMOTH1&{geos}&sinceTimePeriod=2005")
    keys = [i for i in ids if i not in ("time", "freq")]; F = {}
    for k, v in fd.items():
        d = dict(zip(keys, k)); F[(d["geo"], d["indic_de"])] = v
    def mean(d, ys):
        got = [d[y] for y in ys if d and y in d]
        return float(np.mean(got)) if len(got) >= 2 else None
    def yv(g, ys):
        t, s = F.get((g, "TOTFERRT")), F.get((g, "LBIRTHR1PC"))
        if not t or not s:
            return None
        vals = [t[y] * s[y] / 100 for y in ys if y in t and y in s]
        return float(np.mean(vals)) if len(vals) >= 2 else None
    Z, A = range(2022, 2025), range(2005, 2008)
    rows = {}
    for g in CC:
        l, y_, a1 = mean(L.get(g), Z), yv(g, Z), mean(F.get((g, "AGEMOTH1")), Z)
        if None not in (l, y_, a1):
            rows[g] = {"L": l, "Y": y_, "G": a1 - l, "A1": a1}
    gs = sorted(rows); Lx = np.array([rows[g]["L"] for g in gs]); Yy = np.array([rows[g]["Y"] for g in gs])
    def fit(X, y):
        return np.linalg.lstsq(X, y, rcond=None)[0]
    Xq = np.column_stack([np.ones(len(Lx)), Lx, Lx ** 2]); Xl = Xq[:, :2]
    bq = fit(Xq, Yy); a, b, c = (float(v) for v in bq)
    def loo(X):
        e = []
        for i in range(len(Yy)):
            m = np.arange(len(Yy)) != i
            e.append(Yy[i] - X[i] @ fit(X[m], Yy[m]))
        return float(np.sqrt(np.mean(np.square(e))))
    rq, rl = loo(Xq), loo(Xl)
    vertex = -b / (2 * c) if c != 0 else None
    inside = vertex is not None and Lx.min() <= vertex <= Lx.max()
    t1 = "tukee" if c < 0 and inside and rq < rl else "kumoaa" if c >= 0 or not inside else "ei-ratkea"
    # T2
    rk = lambda z: np.argsort(np.argsort(np.array(z))).astype(float)
    def partial(xv, yv_, zv):
        X, Y, Zr = rk(xv), rk(yv_), rk(zv); M = np.column_stack([np.ones(len(Zr)), Zr])
        rx = X - M @ np.linalg.lstsq(M, X, rcond=None)[0]; ry = Y - M @ np.linalg.lstsq(M, Y, rcond=None)[0]
        return float(np.corrcoef(rx, ry)[0, 1])
    rng = np.random.default_rng(86)
    Gx = [rows[g]["G"] for g in gs]
    r2 = partial(Gx, list(Yy), list(Lx)); p2 = float(np.mean([partial(Gx, list(rng.permutation(Yy)), list(Lx)) <= r2 for _ in range(5000)]))
    t2 = "tukee" if r2 <= -0.3 and p2 < 0.05 else "kumoaa" if r2 >= 0 else "ei-ratkea"
    # T3
    ch = {}
    for g in CC:
        l0, l1, y0, y1 = mean(L.get(g), A), mean(L.get(g), Z), yv(g, A), yv(g, Z)
        if None not in (l0, l1, y0, y1):
            ch[g] = {"L0": l0, "dL": l1 - l0, "dY": y1 - y0}
    split = vertex if inside else float(np.median([v["L0"] for v in ch.values()]))
    early = [g for g in ch if ch[g]["L0"] < split]; late = [g for g in ch if ch[g]["L0"] >= split]
    sp = lambda gg: float(np.corrcoef(rk([ch[g]["dL"] for g in gg]), rk([ch[g]["dY"] for g in gg]))[0, 1]) if len(gg) >= 4 else None
    re_, rl_ = sp(early), sp(late)
    t3 = ("tukee" if re_ is not None and rl_ is not None and re_ >= 0.3 and rl_ <= -0.3 else
          "kumoaa" if re_ is not None and rl_ is not None and re_ <= 0 and rl_ >= 0 else "ei-ratkea")
    NB = ("FI", "SE", "DK", "NO")
    med = lambda k: float(np.median([rows[g][k] for g in gs]))
    f2 = lambda v: f"{v:+.2f}"
    desc = "; ".join(f"{g}: L {rows[g]['L']:.1f}, välivaihe {rows[g]['G']:.1f} v, esikoiset {rows[g]['Y']:.2f}" for g in NB if g in rows)
    return {"tests": [
        {"id": "kayra", "design": "tasmallisyys", "result": t1, "date": today,
         "summary": f"{len(gs)} maata, 2022–2024: esikoisten hedelmällisyys = {a:.2f} {b:+.3f}·L {c:+.4f}·L². Käänteispiste {vertex:.1f} vuotta (havaittu L {Lx.min():.1f}–{Lx.max():.1f}). Leave-one-out-virhe: kaareva {rq:.3f}, suora {rl:.3f}. {desc}. EU-mediaani: L {med('L'):.1f}, välivaihe {med('G'):.1f} v, esikoiset {med('Y'):.2f}.",
         "detail": {"a": round(a, 4), "b": round(b, 5), "c": round(c, 6), "vertex": round(vertex, 2), "lmin": round(float(Lx.min()), 1), "lmax": round(float(Lx.max()), 1),
                    "rmseQ": round(rq, 4), "rmseL": round(rl, 4), "n": len(gs), "rows": {g: {k: round(v, 3) for k, v in rows[g].items()} for g in gs}}},
        {"id": "valivaihe", "design": "toisto", "result": t2, "date": today,
         "summary": f"Välivaihe (esikoisäidin ikä miinus naisten kotoa lähdön ikä) ja esikoisten hedelmällisyys, lähtöikä vakioitu: osittainen Spearman ρ = {f2(r2)} (p = {p2:.2f}).",
         "detail": {"rho": round(r2, 2), "p": round(p2, 3)}},
        {"id": "muutos", "design": "toisto", "result": t3, "date": today,
         "summary": f"Maan sisäinen muutos 2005–2007 → 2022–2024, jako {split:.1f} vuoden kohdalla: varhaisen lähdön maat ({len(early)}) ρ = {f2(re_) if re_ is not None else '–'}, myöhäisen lähdön maat ({len(late)}) ρ = {f2(rl_) if rl_ is not None else '–'}.",
         "detail": {"split": round(split, 2), "rhoEarly": None if re_ is None else round(re_, 2), "rhoLate": None if rl_ is None else round(rl_, 2), "early": sorted(early), "late": sorted(late),
                    "rows": {g: {k: round(v, 3) for k, v in ch[g].items()} for g in ch}}},
    ], "predictions": []}



def h87():
    """H87 ja H87b: välivaiheen sisältö (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    CC = ["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "EL", "ES", "FI", "FR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK", "NO", "IS", "CH"]
    geos = "&".join(f"geo={g}" for g in CC); Z = (2022, 2023, 2024)
    def get(ds, q):
        _, d = eurostat_multi(ds, f"{q}&{geos}&sinceTimePeriod=2022&untilTimePeriod=2024")
        out = {}
        for k, v in d.items():
            vals = [v[y] for y in Z if y in v]
            if len(vals) >= 2:
                out[k[-1]] = float(np.mean(vals))
        return out
    D = {"D1": ("Koulutukseen osallistuminen 25–29, %", get("edat_lfse_18", "sex=T&age=Y25-29&wstatus=POP&training=FE_NFE&unit=PC")),
         "D2": ("Määräaikaiset 25–34, % palkansaajista", get("lfsa_etpgan", "sex=T&age=Y25-34&citizen=TOTAL&unit=PC")),
         "D3": ("NEET 25–29, %", get("edat_lfse_20", "sex=T&age=Y25-29&wstatus=NEMP&training=NO_FE_NO_NFE&unit=PC")),
         "D4": ("Markkinavuokralla asuvat 25–34, %", get("ilc_lvps05", "sex=T&age=Y25-34&tenure=RENT_MKT&unit=PC")),
         "D5": ("Vanhempien luona asuvat 25–34, %", get("ilc_lvps08", "sex=T&age=Y25-34&unit=PC"))}
    # Y kuten H86
    ids, fd = eurostat_multi("demo_find", f"indic_de=TOTFERRT&indic_de=LBIRTHR1PC&{geos}&sinceTimePeriod=2022&untilTimePeriod=2024")
    keys = [i for i in ids if i not in ("time", "freq")]; F = {}
    for k, v in fd.items():
        d = dict(zip(keys, k)); F[(d["geo"], d["indic_de"])] = v
    Y = {}
    for g in CC:
        t, s = F.get((g, "TOTFERRT")), F.get((g, "LBIRTHR1PC"))
        if t and s:
            vals = [t[y] * s[y] / 100 for y in Z if y in t and y in s]
            if len(vals) >= 2:
                Y[g] = float(np.mean(vals))
    NB = ("SE", "DK", "NO")
    worse = {k: (D[k][1].get("FI") is not None and all(D[k][1].get(g) is not None and D[k][1]["FI"] > D[k][1][g] for g in NB)) for k in ("D1", "D2", "D3", "D4")}
    nw = sum(worse.values())
    t1 = "tukee" if nw >= 3 else "kumoaa" if nw <= 1 else "ei-ratkea"
    rk = lambda z: np.argsort(np.argsort(np.array(z))).astype(float)
    rng = np.random.default_rng(87); res = {}
    for k, (lab, vals) in D.items():
        gs = [g for g in CC if g in vals and g in Y]
        x, y = rk([vals[g] for g in gs]), rk([Y[g] for g in gs])
        r = float(np.corrcoef(x, y)[0, 1])
        p = float(np.mean([abs(np.corrcoef(x, rng.permutation(y))[0, 1]) >= abs(r) - 1e-12 for _ in range(5000)]))
        res[k] = {"rho": r, "p": p, "n": len(gs)}
    ks = list(res); ps = [res[k]["p"] for k in ks]
    order = np.argsort(ps); q = [0.0] * len(ps); prev = 1.0
    for rank_, i in reversed(list(enumerate(order, 1))):
        prev = min(prev, ps[i] * len(ps) / rank_); q[i] = prev
    for k, qq in zip(ks, q):
        res[k]["q"] = qq
    sup = any(res[k]["q"] < 0.1 and res[k]["rho"] < 0 for k in ("D1", "D2", "D3", "D4"))
    ref = all(res[k]["rho"] >= 0 for k in ("D1", "D2", "D3", "D4"))
    t2 = "tukee" if sup else "kumoaa" if ref else "ei-ratkea"
    nm = {"FI": "Suomi", "SE": "Ruotsi", "DK": "Tanska", "NO": "Norja"}
    med = lambda k: float(np.median([D[k][1][g] for g in D[k][1] if g in CC and g not in ("NO", "IS", "CH")]))
    lines = "; ".join(f"{D[k][0]}: " + ", ".join(f"{nm[g]} {D[k][1][g]:.1f}" for g in ("FI",) + NB if g in D[k][1]) + f" (EU-mediaani {med(k):.1f})" for k in D)
    det = {k: {"label": D[k][0], "FI": round(D[k][1].get("FI", float("nan")), 1), "SE": round(D[k][1].get("SE", float("nan")), 1), "DK": round(D[k][1].get("DK", float("nan")), 1),
               "NO": None if "NO" not in D[k][1] else round(D[k][1]["NO"], 1), "euMedian": round(med(k), 1), "finlandWorst": worse.get(k)} for k in D}
    h87 = {"tests": [{"id": "pohjoismaat", "design": "tasmallisyys", "result": t1, "date": today,
                      "summary": f"Suomi on suurempi kuin kaikki kolme naapuria {nw} mittarissa neljästä. {lines}.", "detail": det}], "predictions": []}
    h87b = {"tests": [{"id": "eu", "design": "toisto", "result": t2, "date": today,
                       "summary": "Välivaiheen mittarit ja esikoisten hedelmällisyys EU-maissa (2022–2024): " + "; ".join(f"{D[k][0]} ρ = {res[k]['rho']:+.2f} (q = {res[k]['q']:.2f}, n = {res[k]['n']})" for k in D) + ".",
                       "detail": {k: {"rho": round(res[k]["rho"], 2), "p": round(res[k]["p"], 3), "q": round(res[k]["q"], 3), "n": res[k]["n"]} for k in D}}], "predictions": []}
    return h87, h87b



def h88():
    """H88: koko maan ennakoitavuus ja syntyvyys (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    CC = ["AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "EL", "ES", "FI", "FR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK", "NO"]
    geos = "&".join(f"geo={g}" for g in CC)
    one = lambda ds, q: {k[-1]: v for k, v in eurostat_multi(ds, f"{q}&{geos}&sinceTimePeriod=1995")[1].items()}
    TFR = one("demo_find", "indic_de=TOTFERRT")
    U = one("lfsa_urgan", "sex=F&age=Y25-29&citizen=TOTAL&unit=PC")
    GR = one("nama_10_gdp", "na_item=B1GQ&unit=CLV_PCH_PRE")
    url = f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ei_bsco_m?indic=BS-UE-NY&s_adj=SA&unit=BAL&geo=FI&geo=SE&geo=DK&sinceTimePeriod=2000-01&format=JSON&lang=en"
    d = json.load(urllib.request.urlopen(url, timeout=120))
    ids, size = d["id"], d["size"]; cats = [{v: k for k, v in d["dimension"][i]["category"]["index"].items()} for i in ids]
    mon = {}
    for pos, v in d["value"].items():
        p_, idx = int(pos), []
        for s_ in reversed(size):
            idx.append(p_ % s_); p_ //= s_
        idx.reverse(); k = {ids[j]: cats[j][idx[j]] for j in range(len(ids))}
        mon.setdefault(k["geo"], {}).setdefault(int(k["time"][:4]), []).append(float(v))
    UE = {g: {y: float(np.mean(v)) for y, v in yy.items() if len(v) >= 10} for g, yy in mon.items()}
    dl = lambda s, t: math.log(s[t]) - math.log(s[t - 1])
    rng = np.random.default_rng(88)
    def ols(X, y):
        return np.linalg.lstsq(X, y, rcond=None)[0]
    # T1
    rows = []
    for g in ("FI", "SE", "DK"):
        for t in range(2002, 2025):
            need = [(TFR, t), (TFR, t - 1), (U, t - 2), (U, t - 3), (UE[g] if g in UE else {}, t - 1), (UE[g] if g in UE else {}, t - 2)]
            if g in TFR and g in U and all(y in (s.get(g, {}) if s is not UE.get(g) else s) for s, y in need[:4]) and all(y in UE.get(g, {}) for y in (t - 1, t - 2)):
                rows.append((g, t, dl(TFR[g], t), U[g][t - 2] - U[g][t - 3], UE[g][t - 1] - UE[g][t - 2]))
    def demean(vals, keys):
        out = np.array(vals, float)
        for key in set(keys):
            m = [i for i, k in enumerate(keys) if k == key]; out[m] -= out[m].mean()
        return out
    gk = [r[0] for r in rows]
    y1, u1, e1 = demean([r[2] for r in rows], gk), demean([r[3] for r in rows], gk), demean([r[4] for r in rows], gk)
    b1 = ols(np.column_stack([u1, e1]), y1); c1 = float(b1[1])
    def perm_within(x, keys, fn):
        sims = []
        for _ in range(5000):
            xp = x.copy()
            for key in set(keys):
                m = [i for i, k in enumerate(keys) if k == key]; xp[m] = xp[rng.permutation(m)]
            sims.append(fn(xp))
        return sims
    sims1 = perm_within(e1, gk, lambda xp: float(ols(np.column_stack([u1, xp]), y1)[1]))
    p1 = float(np.mean([s <= c1 for s in sims1]))
    t1 = "tukee" if c1 < 0 and p1 < 0.05 else "kumoaa" if c1 >= 0 else "ei-ratkea"
    # T2
    V = {}
    for g in CC:
        if g in GR:
            V[g] = {t: float(np.std([GR[g][s] for s in range(t - 4, t + 1)], ddof=1)) for t in range(1999, 2025) if all(s in GR[g] for s in range(t - 4, t + 1))}
    rows2 = []
    for g in CC:
        for t in range(2006, 2025):
            if g in TFR and t in TFR[g] and t - 1 in TFR[g] and g in U and t - 2 in U[g] and t - 3 in U[g] and g in V and t - 1 in V[g]:
                rows2.append((g, t, dl(TFR[g], t), U[g][t - 2] - U[g][t - 3], V[g][t - 1]))
    gk2, tk2 = [r[0] for r in rows2], [r[1] for r in rows2]
    def two_way(v):
        a = np.array(v, float)
        for _ in range(20):
            a = demean(a, gk2); a = demean(a, tk2)
        return a
    y2, u2, v2 = two_way([r[2] for r in rows2]), two_way([r[3] for r in rows2]), two_way([r[4] for r in rows2])
    d2 = float(ols(np.column_stack([u2, v2]), y2)[1])
    raw_v = np.array([r[4] for r in rows2])
    sims2 = []
    for _ in range(5000):
        vp = raw_v.copy()
        for key in set(gk2):
            m = [i for i, k in enumerate(gk2) if k == key]; vp[m] = vp[rng.permutation(m)]
        sims2.append(float(ols(np.column_stack([u2, two_way(vp)]), y2)[1]))
    p2 = float(np.mean([s <= d2 for s in sims2]))
    t2 = "tukee" if d2 < 0 and p2 < 0.05 else "kumoaa" if d2 >= 0 else "ei-ratkea"
    # T3
    dev = {g: float(np.mean([UE[g][y] for y in range(2015, 2020)]) - np.mean([UE[g][y] for y in range(2002, 2025) if y in UE[g]])) for g in ("FI", "SE", "DK")}
    t3 = ("tukee" if dev["FI"] >= dev["SE"] + 5 and dev["FI"] >= dev["DK"] + 5 else
          "kumoaa" if dev["FI"] <= dev["SE"] or dev["FI"] <= dev["DK"] else "ei-ratkea")
    nm = {"FI": "Suomi", "SE": "Ruotsi", "DK": "Tanska"}
    return {"tests": [
        {"id": "odotukset", "design": "ajoitus", "result": t1, "date": today,
         "summary": f"Suomi, Ruotsi ja Tanska, {len(rows)} maa-vuotta: kuluttajien työttömyysodotusten muutos (t−1) ennustaa syntyvyyden muutosta kertoimella {c1:+.5f} (permutaatio-p = {p1:.2f}); nuorten naisten työttömyyden muutos (t−2) {float(b1[0]):+.4f}.",
         "detail": {"c": round(c1, 6), "p": round(p1, 3), "bU": round(float(b1[0]), 5), "n": len(rows)}},
        {"id": "vaihtelu", "design": "toisto", "result": t2, "date": today,
         "summary": f"{len(set(gk2))} maata, {len(rows2)} maa-vuotta 2006–2024: talouden vaihtelu (BKT-kasvun keskihajonta viideltä vuodelta, t−1) ennustaa syntyvyyden muutosta kertoimella {d2:+.5f} (permutaatio-p = {p2:.2f}), nuorten naisten työttömyys vakioituna.",
         "detail": {"d": round(d2, 6), "p": round(p2, 3), "n": len(rows2), "countries": len(set(gk2))}},
        {"id": "suomi2015", "design": "tasmallisyys", "result": t3, "date": today,
         "summary": "Työttömyysodotukset 2015–2019 suhteessa maan omaan keskiarvoon 2002–2024, saldopistettä (suurempi = pessimistisempi): " + ", ".join(f"{nm[g]} {dev[g]:+.1f}" for g in ("FI", "SE", "DK")) + ".",
         "detail": {"dev": {g: round(v, 1) for g, v in dev.items()}, "ue": {g: {y: round(v, 1) for y, v in sorted(UE[g].items())} for g in ("FI", "SE", "DK")}}},
    ], "predictions": []}



def h89():
    """H89: turvan heikennykset ja syntyvyys (docs/naytto-rekisteri.md, 2.12.2026)."""
    from itertools import combinations
    today = str(date.today())
    ids, fd = eurostat_multi("demo_find", "indic_de=TOTFERRT&indic_de=LBIRTHR1PC&geo=FI&geo=SE&geo=DK&geo=NO&sinceTimePeriod=1999")
    keys = [i for i in ids if i not in ("time", "freq")]; F = {}
    for k, v in fd.items():
        d = dict(zip(keys, k)); F[(d["geo"], d["indic_de"])] = v
    NB = ("SE", "DK", "NO")
    def gap(series):
        ys = sorted(set.intersection(*[set(series[g]) for g in ("FI",) + NB]))
        return {y: math.log(series["FI"][y]) - float(np.mean([math.log(series[g][y]) for g in NB])) for y in ys}
    tfr = {g: F[(g, "TOTFERRT")] for g in ("FI",) + NB}
    first = {g: {y: F[(g, "TOTFERRT")][y] * F[(g, "LBIRTHR1PC")][y] / 100 for y in F[(g, "TOTFERRT")] if y in F.get((g, "LBIRTHR1PC"), {})} for g in ("FI",) + NB}
    DOWN, UP = (2016, 2017), (2020, 2022)
    def stat(G):
        resp = {y: G[y + 2] - G[y] for y in G if y + 2 in G}
        dn = float(np.mean([resp[y] for y in DOWN])); up = float(np.mean([resp[y] for y in UP]))
        return resp, dn, up, up - dn
    out = {}
    for name, ser in (("tfr", tfr), ("first", first)):
        G = gap(ser); resp, dn, up, S = stat(G)
        pool = [y for y in range(2001, 2023) if y in resp]
        cnt = tot = 0
        for u in combinations(pool, 2):
            rest = [y for y in pool if y not in u]
            mu = (resp[u[0]] + resp[u[1]]) / 2
            for dd in combinations(rest, 2):
                tot += 1
                if mu - (resp[dd[0]] + resp[dd[1]]) / 2 >= S - 1e-12:
                    cnt += 1
        out[name] = {"S": S, "down": dn, "up": up, "p": cnt / tot, "resp": {y: round(v, 4) for y, v in sorted(resp.items())},
                     "gap": {y: round(v, 4) for y, v in sorted(G.items())}, "last": max(G)}
    v1 = lambda o: "tukee" if o["S"] >= 0.03 and o["down"] < 0 and o["up"] > 0 else "kumoaa" if o["S"] <= 0 else "ei-ratkea"
    t2 = "tukee" if out["tfr"]["p"] < 0.05 else "kumoaa" if out["tfr"]["p"] >= 0.5 else "ei-ratkea"
    f = lambda x: f"{x:+.3f}"
    def summ(o, lab):
        return (f"{lab}: Suomen ero naapureihin (ln) muuttui kahdessa vuodessa heikennysten jälkeen keskimäärin {f(o['down'])} (2016: {f(o['resp'][2016])}, 2017: {f(o['resp'][2017])}) "
                f"ja parannusten jälkeen {f(o['up'])} (2020: {f(o['resp'][2020])}, 2022: {f(o['resp'][2022])}); S = {f(o['S'])}.")
    det = lambda o: {"S": round(o["S"], 4), "down": round(o["down"], 4), "up": round(o["up"], 4), "p": round(o["p"], 3), "resp": o["resp"], "gap": o["gap"]}
    return {"tests": [
        {"id": "tfr", "design": "tasmallisyys", "result": v1(out["tfr"]), "date": today, "summary": summ(out["tfr"], "Kokonaishedelmällisyys"), "detail": det(out["tfr"])},
        {"id": "plasebo", "design": "luonnollinen", "result": t2, "date": today,
         "summary": f"S verrattuna kaikkiin tapoihin valita kaksi parannus- ja kaksi heikennysvuotta vuosista 2001–2022: vähintään yhtä suuri S {100 * out['tfr']['p']:.0f} %:ssa valinnoista.",
         "detail": {"p": round(out["tfr"]["p"], 3)}},
        {"id": "esikoiset", "design": "toisto", "result": v1(out["first"]), "date": today, "summary": summ(out["first"], "Esikoisten hedelmällisyys"), "detail": det(out["first"])},
    ], "predictions": []}



def h89b():
    """H89b: turvan heikennykset, annos–vaste alueittain (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    ids, w = px("tjt/14ww.px", [("alue_23_20250101", "*"), ("contentscode", ["pt3_henkiloita", "tjt-henkiloita"]), ("timeperiod_y", ["2011", "2015"])])
    ai, ci, yi = ids.index("alue_23_20250101"), ids.index("contentscode"), ids.index("timeperiod_y")
    W = {}
    for k, v in w.items():
        W.setdefault(k[ai], {}).setdefault(int(k[yi]), {})[k[ci]] = v
    dose = lambda a, y: (100 * W[a][y]["pt3_henkiloita"] / W[a][y]["tjt-henkiloita"]) if a in W and y in W[a] and W[a][y].get("tjt-henkiloita") and W[a][y].get("pt3_henkiloita") is not None else None
    rk = lambda z: np.argsort(np.argsort(np.array(z))).astype(float)
    def partial(xv, yv, zv):
        X, Y, Zr = rk(xv), rk(yv), rk(zv); M = np.column_stack([np.ones(len(Zr)), Zr])
        rx = X - M @ np.linalg.lstsq(M, X, rcond=None)[0]; ry = Y - M @ np.linalg.lstsq(M, Y, rcond=None)[0]
        return float(np.corrcoef(rx, ry)[0, 1])
    rng = np.random.default_rng(891)
    def test(x, y, z):
        r = partial(x, y, z)
        return r, float(np.mean([partial(x, list(rng.permutation(y)), z) <= r for _ in range(5000)]))
    # T1 maakunnat
    ids_t, tf = px("synt/12du.px", [("alue_23_20260101", "*"), ("contentscode", ["tfr"]), ("timeperiod_y", "*")])
    yt = ids_t.index("timeperiod_y")
    regs = sorted({k[0] for k in tf if k[0].startswith("MK") and k[0] != "MK21"})
    T = {r: {int(k[yt]): v for k, v in tf.items() if k[0] == r} for r in regs}
    lm = lambda d, ys: math.log(float(np.mean([d[y] for y in ys])))
    r1rows = [(r, dose(r, 2015), lm(T[r], (2018, 2019)) - lm(T[r], (2014, 2015)), lm(T[r], (2014, 2015)) - lm(T[r], (2010, 2011))) for r in regs if dose(r, 2015) is not None]
    r1, p1 = test([a[1] for a in r1rows], [a[2] for a in r1rows], [a[3] for a in r1rows])
    t1 = "tukee" if r1 <= -0.4 and p1 < 0.05 else "kumoaa" if r1 >= 0 else "ei-ratkea"
    # T2–T3 kunnat
    ids_k, k4 = px("synt/14lh.px", [("timeperiod_y", ["2007", "2011", "2015", "2019"]), ("alue_23_20260101", "*"), ("contentscode", ["tfr4"])])
    yk, ak = ids_k.index("timeperiod_y"), ids_k.index("alue_23_20260101")
    K = {}
    for k, v in k4.items():
        if v and v > 0:
            K.setdefault(k[ak], {})[int(k[yk])] = v
    big = [a for a in K if a.startswith("KU") and a in W and 2015 in W[a] and W[a][2015].get("tjt-henkiloita", 0) >= 10000 and all(y in K[a] for y in (2007, 2011, 2015, 2019))]
    ln = math.log
    rows2 = [(a, dose(a, 2015), ln(K[a][2019]) - ln(K[a][2015]), ln(K[a][2015]) - ln(K[a][2011])) for a in big if dose(a, 2015) is not None]
    r2, p2 = test([a[1] for a in rows2], [a[2] for a in rows2], [a[3] for a in rows2])
    t2 = "tukee" if r2 <= -0.2 and p2 < 0.05 else "kumoaa" if r2 >= 0 else "ei-ratkea"
    rows3 = [(a, dose(a, 2011), ln(K[a][2015]) - ln(K[a][2011]), ln(K[a][2011]) - ln(K[a][2007])) for a in big if dose(a, 2011) is not None]
    r3, p3 = test([a[1] for a in rows3], [a[2] for a in rows3], [a[3] for a in rows3])
    t3 = "tukee" if r3 >= r2 + 0.15 else "kumoaa" if r3 <= r2 else "ei-ratkea"
    f2 = lambda x: f"{x:+.2f}"
    d1 = [a[1] for a in r1rows]; d2 = [a[1] for a in rows2]
    return {"tests": [
        {"id": "maakunnat", "design": "annos", "result": t1, "date": today,
         "summary": f"{len(r1rows)} maakuntaa: etuuksien varassa elävien osuus 2015 ({min(d1):.1f}–{max(d1):.1f} %) ja syntyvyyden muutos 2014–2015 → 2018–2019, ennakkotrendi vakioitu: osittainen Spearman ρ = {f2(r1)} (p = {p1:.2f}).",
         "detail": {"rho": round(r1, 2), "p": round(p1, 3), "n": len(r1rows), "rows": {a[0]: [round(a[1], 2), round(a[2], 4), round(a[3], 4)] for a in r1rows}}},
        {"id": "kunnat", "design": "toisto", "result": t2, "date": today,
         "summary": f"{len(rows2)} kuntaa (vähintään 10 000 asukasta): etuuksien varassa elävien osuus 2015 ({min(d2):.1f}–{max(d2):.1f} %) ja syntyvyyden muutos jaksosta 2012–2015 jaksoon 2016–2019, ennakkotrendi vakioitu: ρ = {f2(r2)} (p = {p2:.2f}).",
         "detail": {"rho": round(r2, 2), "p": round(p2, 3), "n": len(rows2)}},
        {"id": "plasebo", "design": "ajoitus", "result": t3, "date": today,
         "summary": f"Plasebo ennen heikennyksiä: annos 2011 ja muutos 2008–2011 → 2012–2015: ρ = {f2(r3)} (p = {p3:.2f}), kun heikennysjaksolla ρ = {f2(r2)}.",
         "detail": {"rho": round(r3, 2), "p": round(p3, 3), "n": len(rows3)}},
    ], "predictions": []}



def h90():
    """H90: eläkeikäisten poikkeama, sukupolvi vai ikä (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today())
    G4 = "geo=FI&geo=SE&geo=DK&geo=NO"
    AG = ("Y50-64", "Y65-74", "Y_GE75")
    def get(ds, q):
        ids, d = eurostat_multi(ds, f"{G4}&sex=T&isced11=TOTAL&{q}&" + "&".join(f"age={a}" for a in AG))
        keys = [i for i in ids if i not in ("time", "freq")]; out = {}
        for k, v in d.items():
            kk = dict(zip(keys, k))
            for y, x in v.items():
                out[(kk["geo"], kk["age"], y)] = out.get((kk["geo"], kk["age"], y), 0.0) + x
        return out
    M = {"M1": ("Elämään tyytyväisyys (0–10)", get("ilc_pw01", "statinfo=AVG&unit=RTG&life_sat=LIFE")),
         "M2": ("Luottamus muihin (0–10)", get("ilc_pw03", "statinfo=AVG&unit=RTG&domain=OTH")),
         "M3": ("On joku, johon turvautua, %", get("ilc_pw06", "unit=PC")),
         "M4": ("Onnellinen kaiken tai suurimman osan ajasta, %", get("ilc_pw08", "unit=PC&frequenc=ALW&frequenc=MOST"))}
    res = {}
    for m, (lab, X) in M.items():
        def D(a, y):
            nb = [X[(g, a, y)] for g in ("SE", "DK", "NO") if (g, a, y) in X]
            return None if (("FI", a, y) not in X or not nb) else float(np.mean(nb)) - X[("FI", a, y)]
        v = {f"{a}|{y}": D(a, y) for a in AG for y in (2013, 2022)}
        if any(x is None for x in v.values()):
            res[m] = {"label": lab, "included": False, "reason": "puuttuva tieto", "D": v}; continue
        old = v["Y65-74|2022"] + v["Y_GE75|2022"]
        age = abs(v["Y65-74|2022"] - v["Y65-74|2013"]) + abs(v["Y_GE75|2022"] - v["Y_GE75|2013"])
        coh = abs(v["Y65-74|2022"] - v["Y50-64|2013"]) + abs(v["Y_GE75|2022"] - v["Y65-74|2013"])
        res[m] = {"label": lab, "included": old > 0, "D": {k: round(x, 3) for k, x in v.items()}, "age": round(age, 3), "cohort": round(coh, 3),
                  "closer": "sukupolvi" if coh < age else "ikä" if age < coh else "tasan"}
    inc = [m for m in res if res[m]["included"]]
    nc = sum(res[m]["closer"] == "sukupolvi" for m in inc); na = sum(res[m]["closer"] == "ikä" for m in inc)
    need = 3 if len(inc) >= 4 else len(inc)
    t1 = "ei-ratkea" if len(inc) < 2 else "tukee" if nc >= need else "kumoaa" if na >= need else "ei-ratkea"
    f = lambda x: f"{x:+.2f}"
    parts = []
    for m in res:
        r = res[m]
        if not r["included"]:
            parts.append(f"{r['label']}: jätetty pois ({r.get('reason', 'Suomi ei heikompi eläkeikäisillä 2022')})"); continue
        Dd = r["D"]
        parts.append(f"{r['label']}: Suomen haitta 50–64/65–74/75+ vuonna 2013 {f(Dd['Y50-64|2013'])}/{f(Dd['Y65-74|2013'])}/{f(Dd['Y_GE75|2013'])}, vuonna 2022 {f(Dd['Y50-64|2022'])}/{f(Dd['Y65-74|2022'])}/{f(Dd['Y_GE75|2022'])}; ikäetäisyys {r['age']:.2f}, sukupolvietäisyys {r['cohort']:.2f} → lähempänä {r['closer']}")
    return {"tests": [{"id": "kohortti", "design": "tasmallisyys", "result": t1, "date": today,
                       "summary": f"Mukana {len(inc)} mittaria; sukupolvi lähempänä {nc}, ikä {na}. " + ". ".join(parts) + ".",
                       "detail": {"measures": res, "nCohort": nc, "nAge": na, "included": inc}}], "predictions": []}



def h91(prev=None):
    """H91: kohtuus kaikessa, ESS 9–11 (docs/naytto-rekisteri.md, 2.12.2026). Raaka-aineisto $ESS_EXTRACT (ei repossa)."""
    import glob
    d_ = os.environ.get("ESS_EXTRACT", os.path.join(ROOT, "scan-data", "ess"))
    files = sorted(glob.glob(os.path.join(d_, "*.sav")))
    if not files:
        print("H91: ESS-aineistoa ei löydy, käytetään aiempaa tulosta"); return prev
    import pyreadstat
    k = ["idno", "cntry", "essround"]; df = None
    for f in files:
        x, _ = pyreadstat.read_sav(f)
        df = x if df is None else df.merge(x[[c for c in x.columns if c not in df.columns or c in k]], on=k, validate="one_to_one")
    today = str(date.today())
    import pandas as pd
    def rng_(s, lo, hi):
        s = pd.to_numeric(s, errors="coerce"); return s.where((s >= lo) & (s <= hi))
    D = pd.DataFrame({"cntry": df["cntry"], "rnd": df["essround"], "w": pd.to_numeric(df["anweight"], errors="coerce")})
    D["Y"] = rng_(df["stflife"], 0, 10)
    rev = lambda v: 7 - rng_(df[v], 1, 6)
    D["K"] = pd.concat([rev("ipfrule"), rev("imptrad"), rev("ipbhprp")], axis=1).mean(axis=1, skipna=False)
    D["V"] = rev("impfree")
    inp = rng_(df["inprdsc"], 0, 6); D["T"] = (inp <= 1).astype(float).where(inp.notna())
    D["REL"] = rng_(df["rlgdgr"], 0, 10); D["LR"] = rng_(df["lrscale"], 0, 10)
    age = rng_(df["agea"], 14, 110); D["age"] = age; D["age2"] = age ** 2 / 100
    cat = lambda v, lo, hi: rng_(df[v], lo, hi).fillna(-1).astype(int).astype(str)
    D["gndr"] = cat("gndr", 1, 2); D["inc"] = cat("hinctnta", 1, 10); D["edu"] = cat("eisced", 1, 7); D["act"] = cat("mnactic", 1, 9)
    D["mar"] = cat("maritalb", 1, 6); D["dom"] = cat("domicil", 1, 5)
    D["hh"] = rng_(df["hhmmb"], 1, 30).clip(upper=8)
    D["fe"] = D["cntry"].astype(str) + "_" + D["rnd"].astype(int).astype(str)
    CTRL = ["gndr", "inc", "edu", "act", "mar", "dom"]
    def design(sub, terms, fe="fe"):
        X = pd.DataFrame({t: sub[t] for t in terms}); X["age"] = sub["age"]; X["age2"] = sub["age2"]; X["hh"] = sub["hh"]
        X = pd.concat([X, pd.get_dummies(sub[CTRL + [fe]], drop_first=True, dtype=float)], axis=1)
        return X
    def fit(sub, terms, fe="fe"):
        X = design(sub, terms, fe).to_numpy(float); y = sub["Y"].to_numpy(float); sw = np.sqrt(sub["w"].to_numpy(float))
        X1 = np.column_stack([np.ones(len(y)), X])
        return np.linalg.lstsq(X1 * sw[:, None], y * sw, rcond=None)[0][1:1 + len(terms)]
    rng = np.random.default_rng(91)
    def boot(sub, terms, idx, by, fe="fe", reps=200):
        groups = {g: np.where(sub[by].to_numpy() == g)[0] for g in sub[by].unique()}
        keys = list(groups); out = []
        for _ in range(reps):
            if by == "cntry":
                pick = rng.choice(keys, len(keys)); rows = np.concatenate([groups[g] for g in pick])
            else:  # vastaajat kierroksen sisällä
                rows = np.concatenate([rng.choice(groups[g], len(groups[g])) for g in keys])
            out.append(fit(sub.iloc[rows], terms, fe)[idx])
        return np.percentile(out, [5, 95])
    def curve(var, sub, by="cntry", fe="fe"):
        s = sub.dropna(subset=["Y", var, "w", "age", "hh"]).copy(); s[var + "2"] = s[var] ** 2
        b = fit(s, [var, var + "2"], fe); b1, b2 = float(b[0]), float(b[1])
        ci = boot(s, [var, var + "2"], 1, by, fe)
        p5, p95 = (float(v) for v in np.percentile(s[var], [5, 95]))
        vx = -b1 / (2 * b2) if b2 != 0 else None
        f = lambda x: b1 * x + b2 * x * x
        gain = min(f(vx) - f(p5), f(vx) - f(p95)) if vx is not None else None
        inside = vx is not None and p5 <= vx <= p95
        res = "tukee" if b2 < 0 and ci[1] < 0 and inside and gain >= 0.1 else "kumoaa" if b2 >= 0 or not inside else "ei-ratkea"
        return {"b1": round(b1, 4), "b2": round(b2, 4), "ci": [round(float(ci[0]), 4), round(float(ci[1]), 4)], "vertex": None if vx is None else round(vx, 2),
                "p5": round(p5, 2), "p95": round(p95, 2), "gain": None if gain is None else round(gain, 3), "n": len(s), "result": res}
    def inter(sub, by="cntry", fe="fe"):
        s = sub.dropna(subset=["Y", "V", "T", "w", "age", "hh"]).copy(); s["VT"] = s["V"] * s["T"]
        b = fit(s, ["V", "T", "VT"], fe); ci = boot(s, ["V", "T", "VT"], 2, by, fe)
        v10, v90 = (float(v) for v in np.percentile(s["V"], [10, 90]))
        diff = float(b[2]) * (v90 - v10)
        res = "tukee" if b[2] < 0 and ci[1] < 0 and diff <= -0.1 else "kumoaa" if b[2] >= 0 else "ei-ratkea"
        return {"bV": round(float(b[0]), 4), "bT": round(float(b[1]), 4), "bVT": round(float(b[2]), 4), "ci": [round(float(ci[0]), 4), round(float(ci[1]), 4)],
                "v10": v10, "v90": v90, "diff": round(diff, 3), "n": len(s), "lowSupportShare": round(float(np.average(s["T"], weights=s["w"])), 3), "result": res}
    R1, R2, R3, R4 = curve("K", D), curve("REL", D), curve("LR", D), inter(D)
    FI = D[D["cntry"] == "FI"]
    F1, F4 = curve("K", FI, by="rnd"), inter(FI, by="rnd")
    t5 = ("tukee" if F1["result"] == "tukee" and F4["result"] == "tukee" else
          "kumoaa" if F1["b2"] >= 0 and F4["bVT"] >= 0 else "ei-ratkea")
    NO_ = D[D["cntry"].isin(["FI", "SE", "NO", "DK"])]
    desc = {"K": curve("K", NO_), "REL": curve("REL", NO_), "LR": curve("LR", NO_), "VT": inter(NO_)}
    f4 = lambda x: f"{x:+.3f}"
    nn = lambda n: f"{n:,}".replace(",", "\u00a0")
    def cs(r, lab):
        kind = "lakipiste" if r["b2"] < 0 else "pohjakohta"
        return (f"{lab}: neliötermi {f4(r['b2'])} (90 % väli {f4(r['ci'][0])} … {f4(r['ci'][1])}); käyrän {kind} {r['vertex']} "
                f"(5.–95. persentiili {r['p5']}–{r['p95']}); {nn(r['n'])} vastaajaa.")
    def isum(r, lab):
        return (f"{lab}: vähäisen tuen (enintään yksi läheinen) yhteys tyytyväisyyteen {r['bT']:+.2f} ja vuorovaikutus vapauden arvostuksen kanssa {f4(r['bVT'])} "
                f"(90 % väli {f4(r['ci'][0])} … {f4(r['ci'][1])}); vähäisen tuen haitan ero vapautta paljon ja vähän arvostavien välillä {r['diff']:+.2f} pistettä; {nn(r['n'])} vastaajaa.")
    return {"tests": [
        {"id": "saannot", "design": "tasmallisyys", "result": R1["result"], "date": today, "summary": cs(R1, "Sääntöjen ja perinteiden arvostus"), "detail": R1},
        {"id": "uskonto", "design": "toisto", "result": R2["result"], "date": today, "summary": cs(R2, "Uskonnollisuus"), "detail": R2},
        {"id": "vasoik", "design": "toisto", "result": R3["result"], "date": today, "summary": cs(R3, "Vasemmisto–oikeisto"), "detail": R3},
        {"id": "vapaustuki", "design": "tasmallisyys", "result": R4["result"], "date": today, "summary": isum(R4, "Vapaus ja tuki"), "detail": R4},
        {"id": "suomi", "design": "toisto", "result": t5, "date": today,
         "summary": "Suomi: " + cs(F1, "säännöt ja perinteet") + " " + isum(F4, "vapaus ja tuki"), "detail": {"curve": F1, "inter": F4, "nordic": desc}},
    ], "predictions": []}



def h92(prev=None):
    """H92 ja H92b: ohjaus ja yhteiskunnan toimivuus maatasolla (docs/naytto-rekisteri.md, 2.12.2026)."""
    import glob
    import pandas as pd
    d_ = os.environ.get("ESS_EXTRACT", os.path.join(ROOT, "scan-data", "ess"))
    files = sorted(glob.glob(os.path.join(d_, "*.sav")))
    if not files:
        print("H92: ESS-aineistoa ei löydy, käytetään aiempaa tulosta"); return prev if prev else (None, None)
    import pyreadstat
    k = ["idno", "cntry", "essround"]; df = None
    for f in files:
        x, _ = pyreadstat.read_sav(f)
        df = x if df is None else df.merge(x[[c for c in x.columns if c not in df.columns or c in k]], on=k, validate="one_to_one")
    today = str(date.today())
    def rng_(s, lo, hi):
        s = pd.to_numeric(s, errors="coerce"); return s.where((s >= lo) & (s <= hi))
    D = pd.DataFrame({"cntry": df["cntry"].astype(str), "w": pd.to_numeric(df["anweight"], errors="coerce")})
    rev = lambda v: 7 - rng_(df[v], 1, 6)
    D["S1"] = pd.concat([rev("ipfrule"), rev("imptrad"), rev("ipbhprp")], axis=1).mean(axis=1, skipna=False)
    D["S2"] = rng_(df["rlgdgr"], 0, 10); D["S3"] = rng_(df["lrscale"], 0, 10)
    D["P2"] = rng_(df["ppltrst"], 0, 10)
    D["P3"] = pd.concat([rng_(df[v], 0, 10) for v in ("trstprl", "trstlgl", "trstplc")], axis=1).mean(axis=1, skipna=False)
    agg = {}
    for c, g in D.groupby("cntry"):
        row = {}
        for v in ("S1", "S2", "S3", "P2", "P3"):
            s = g[[v, "w"]].dropna()
            row[v] = float(np.average(s[v], weights=s["w"])) if len(s) > 300 else None
        s = g[["S3", "w"]].dropna()
        row["P1"] = float(np.sqrt(np.average((s["S3"] - np.average(s["S3"], weights=s["w"])) ** 2, weights=s["w"]))) if len(s) > 300 else None
        agg[c] = row
    CC = sorted(c if c != "GR" else "EL" for c in agg)
    agg = {("EL" if c == "GR" else c): v for c, v in agg.items()}
    geos = "&".join(f"geo={g}" for g in CC)
    m = lambda d: {k_[-1]: float(np.mean([v[y] for y in range(2018, 2025) if y in v])) for k_, v in d.items() if any(y in v for y in range(2018, 2025))}
    O = {"O1": ("Julkisen talouden rahoitusjäämä, % BKT", m(eurostat_multi("gov_10dd_edpt1", f"na_item=B9&sector=S13&unit=PC_GDP&{geos}&sinceTimePeriod=2018")[1]), +1),
         "O2": ("Kokonaishedelmällisyys", m(eurostat_multi("demo_find", f"indic_de=TOTFERRT&{geos}&sinceTimePeriod=2018")[1]), +1),
         "O3": ("Työllisyysaste 20–64, %", m(eurostat_multi("lfsi_emp_a", f"indic_em=EMP_LFS&sex=T&age=Y20-64&unit=PC_POP&{geos}&sinceTimePeriod=2018")[1]), +1),
         "O4": ("Tuloerot (Gini)", m(eurostat_multi("ilc_di12", f"{geos}&sinceTimePeriod=2018")[1]), -1)}
    GDP = {g: math.log(v) for g, v in m(eurostat_multi("nama_10_pc", f"na_item=B1GQ&unit=CP_PPS_EU27_2020_HAB&{geos}&sinceTimePeriod=2018")[1]).items()}
    SL = {"S1": "Sääntöjen ja perinteiden arvostus", "S2": "Uskonnollisuus", "S3": "Vasemmisto–oikeisto-sijainti",
          "P1": "Poliittinen polarisaatio", "P2": "Luottamus muihin", "P3": "Luottamus instituutioihin"}
    def ols(X, y):
        return np.linalg.lstsq(X, y, rcond=None)[0]
    pairs = []
    for s in ("S1", "S2", "S3"):
        for o, (olab, ov, good) in O.items():
            cs = [c for c in CC if agg.get(c, {}).get(s) is not None and c in ov and c in GDP]
            x = np.array([agg[c][s] for c in cs]); y = np.array([ov[c] for c in cs]); z = np.array([GDP[c] for c in cs])
            Xq = np.column_stack([np.ones(len(x)), x, x ** 2, z]); Xl = np.column_stack([np.ones(len(x)), x, z])
            b = ols(Xq, y); c2 = float(b[2]); vx = -float(b[1]) / (2 * c2) if c2 != 0 else None
            def loo(X):
                e = [y[i] - X[i] @ ols(np.delete(X, i, 0), np.delete(y, i)) for i in range(len(y))]
                return float(np.sqrt(np.mean(np.square(e))))
            rq, rl = loo(Xq), loo(Xl)
            p10, p90 = (float(v) for v in np.percentile(x, [10, 90]))
            ok = (c2 * good < 0) and vx is not None and p10 <= vx <= p90 and rq < rl
            pairs.append({"s": s, "o": o, "n": len(cs), "c2": round(c2, 5), "vertex": None if vx is None else round(vx, 2), "p10": round(p10, 2), "p90": round(p90, 2),
                          "rmseQ": round(rq, 4), "rmseL": round(rl, 4), "ok": bool(ok)})
    nok = sum(p["ok"] for p in pairs)
    t1 = "tukee" if nok >= 4 else "kumoaa" if nok <= 1 else "ei-ratkea"
    rk = lambda v: np.argsort(np.argsort(np.array(v))).astype(float)
    def partial(xv, yv, zv):
        X, Y, Zr = rk(xv), rk(yv), rk(zv); M_ = np.column_stack([np.ones(len(Zr)), Zr])
        rx = X - M_ @ np.linalg.lstsq(M_, X, rcond=None)[0]; ry = Y - M_ @ np.linalg.lstsq(M_, Y, rcond=None)[0]
        return float(np.corrcoef(rx, ry)[0, 1])
    rng = np.random.default_rng(92); pb = []
    for s, sgn in (("P1", -1), ("P2", +1), ("P3", +1)):
        for o, (olab, ov, good) in O.items():
            cs = [c for c in CC if agg.get(c, {}).get(s) is not None and c in ov and c in GDP]
            x = [agg[c][s] for c in cs]; y = [ov[c] for c in cs]; z = [GDP[c] for c in cs]
            r = partial(x, y, z); pred = sgn * good
            p = float(np.mean([abs(partial(x, list(rng.permutation(y)), z)) >= abs(r) - 1e-12 for _ in range(5000)]))
            pb.append({"s": s, "o": o, "n": len(cs), "rho": round(r, 2), "p": round(p, 4), "predSign": pred, "dirOk": bool(r * pred > 0)})
    ps = [x["p"] for x in pb]; order = np.argsort(ps); q = [0.0] * len(ps); prev_ = 1.0
    for rank_, i in reversed(list(enumerate(order, 1))):
        prev_ = min(prev_, ps[i] * len(ps) / rank_); q[i] = prev_
    for x, qq in zip(pb, q):
        x["q"] = round(qq, 4)
    nsup = sum(1 for x in pb if x["q"] < 0.1 and x["dirOk"])
    t2 = "tukee" if nsup >= 2 else "kumoaa" if not any(x["dirOk"] for x in pb) else "ei-ratkea"
    NB = ("FI", "SE", "NO", "DK")
    desc = {c: {**{v: (None if agg[c].get(v) is None else round(agg[c][v], 2)) for v in ("S1", "S2", "S3", "P1", "P2", "P3")},
                **{o: (None if c not in O[o][1] else round(O[o][1][c], 2)) for o in O}} for c in NB if c in agg}
    okl = [f"{SL[p['s']]} × {O[p['o']][0]}" for p in pairs if p["ok"]]
    s1 = (f"{len(pairs)} paria, {min(p['n'] for p in pairs)}–{max(p['n'] for p in pairs)} maata: kohtuuden käyrä (paras kohta keskellä ja ennustaa suoraa paremmin) löytyi {nok} parista"
          + (": " + "; ".join(okl) if okl else "") + ".")
    sigl = [f"{SL[x['s']]} × {O[x['o']][0]} ρ = {x['rho']:+.2f} (q = {x['q']:.2f})" for x in pb if x["q"] < 0.1]
    s2 = (f"{len(pb)} paria: ennustettuun suuntaan {sum(x['dirOk'] for x in pb)}, joista q < 0,1: {nsup}. " + ("; ".join(sigl) if sigl else "Yksikään pari ei erotu (q < 0,1)") + ".")
    h = {"tests": [{"id": "kayrat", "design": "tasmallisyys", "result": t1, "date": today, "summary": s1, "detail": {"pairs": pairs, "nordic": desc, "labels": SL, "outcomes": {o: O[o][0] for o in O}}}], "predictions": []}
    hb = {"tests": [{"id": "luottamus", "design": "toisto", "result": t2, "date": today, "summary": s2, "detail": {"pairs": pb}}], "predictions": []}
    return h, hb



def h93(prev=None):
    """H93: hallituksen vasemmisto–oikeisto-kallistuma (docs/naytto-rekisteri.md, 2.12.2026). Raakatiedosto $CPDS_EXTRACT (ei repossa)."""
    import glob
    import pandas as pd
    d_ = os.environ.get("CPDS_EXTRACT", os.path.join(ROOT, "scan-data", "cpds"))
    files = sorted(glob.glob(os.path.join(d_, "*.xlsx")))
    if not files:
        print("H93: CPDS-aineistoa ei löydy, käytetään aiempaa tulosta"); return prev
    today = str(date.today())
    df = pd.read_excel(files[0])
    df = df[(df["year"] >= 1957) & (df["year"] <= 2024)].copy()
    df["L"] = pd.to_numeric(df["gov_left1"], errors="coerce") - pd.to_numeric(df["gov_right1"], errors="coerce")
    df["w"] = (df["year"] - 1961) // 4
    OUT_ = [("realgdpgr", "BKT:n reaalikasvu, % vuodessa", "flow", 0.5), ("unemp", "Työttömyysasteen muutos, %-yks.", "chg", 1.0),
            ("empratio", "Työllisyysasteen muutos, %-yks.", "chg", 1.0), ("debt", "Julkisen velan muutos, % BKT", "chg", 5.0),
            ("pbal", "Perusjäämä, % BKT", "flow", 1.0), ("inflation", "Inflaatio, %", "flow", 1.0),
            ("postfisc_gini", "Tuloerojen (Gini) muutos, pistettä", "chg", 1.0), ("socexp_t_pmp", "Sosiaalimenojen muutos, % BKT", "chg", 1.0)]
    for v, *_ in OUT_:
        df[v] = pd.to_numeric(df[v], errors="coerce")
    def panel(v, kind):
        rows = []
        for c, g in df.groupby("country"):
            g = g.set_index("year")
            for w in range(0, 16):
                ys = range(1961 + 4 * w, 1965 + 4 * w); end, pend = 1964 + 4 * w, 1960 + 4 * w
                Ls = g["L"].reindex(list(ys)).dropna()
                if len(Ls) < 3:
                    continue
                lag = g[v].get(pend, np.nan)
                if kind == "flow":
                    vals = g[v].reindex(list(ys)).dropna()
                    if len(vals) < 3:
                        continue
                    y = float(vals.mean())
                else:
                    if pd.isna(g[v].get(end, np.nan)) or pd.isna(lag):
                        continue
                    y = float(g[v][end] - lag)
                if pd.isna(lag):
                    continue
                rows.append((c, w, float(Ls.mean()), y, float(lag)))
        return pd.DataFrame(rows, columns=["c", "w", "L", "y", "lag"])
    def fitb(P):
        X = pd.concat([P[["L", "lag"]], pd.get_dummies(P["c"], drop_first=True, dtype=float), pd.get_dummies(P["w"], drop_first=True, dtype=float)], axis=1).to_numpy(float)
        X = np.column_stack([np.ones(len(P)), X])
        return float(np.linalg.lstsq(X, P["y"].to_numpy(float), rcond=None)[0][1])
    rng = np.random.default_rng(93)
    def est(P, reps=1000):
        b = fitb(P); cs = P["c"].unique(); groups = {c: P[P["c"] == c] for c in cs}; bs = []
        for _ in range(reps):
            pick = rng.choice(cs, len(cs))
            Q = pd.concat([groups[c].assign(c=f"{c}_{i}") for i, c in enumerate(pick)], ignore_index=True)
            try:
                bs.append(fitb(Q))
            except Exception:
                pass
        bs = np.array(bs) * 200
        p = float(min(1.0, 2 * min(np.mean(bs <= 0), np.mean(bs >= 0))))
        return b * 200, [float(np.percentile(bs, 5)), float(np.percentile(bs, 95))], p
    res = []
    for v, lab, kind, thr in OUT_:
        P = panel(v, kind)
        e, ci, p = est(P)
        res.append({"var": v, "label": lab, "kind": kind, "thr": thr, "effect": e, "ci": ci, "p": p, "n": len(P), "countries": int(P["c"].nunique()), "P": P})
    ps = [r["p"] for r in res]; order = np.argsort(ps); q = [0.0] * len(ps); pv = 1.0
    for rank_, i in reversed(list(enumerate(order, 1))):
        pv = min(pv, ps[i] * len(ps) / rank_); q[i] = pv
    for r, qq in zip(res, q):
        r["q"] = qq; r["clear"] = bool(qq < 0.1 and abs(r["effect"]) >= r["thr"]); r["ciExcl0"] = bool(r["ci"][0] > 0 or r["ci"][1] < 0)
    nclear = sum(r["clear"] for r in res)
    t1 = "tukee" if nclear >= 2 else "kumoaa" if not any(r["ciExcl0"] for r in res) else "ei-ratkea"
    halves = {}
    for r in res:
        if r["clear"]:
            P = r["P"]; a, _, _ = est(P[P["w"] <= 7], reps=200); b_, _, _ = est(P[P["w"] >= 8], reps=200)
            halves[r["var"]] = [round(a, 2), round(b_, 2)]
    t2 = ("ei-ratkea" if not halves else "tukee" if all(np.sign(x[0]) == np.sign(x[1]) == np.sign(next(r["effect"] for r in res if r["var"] == k)) for k, x in halves.items())
          else "kumoaa")
    fiL = df[df["country"] == "Finland"].groupby("w")["L"].mean()
    fi = {f"{1961 + 4 * int(w)}–{1964 + 4 * int(w)}": round(float(x), 0) for w, x in fiL.items() if 0 <= w <= 15 and not pd.isna(x)}
    nord = {c: round(float(df[(df["country"] == c) & (df["year"] >= 1961)]["L"].mean()), 1) for c in ("Finland", "Sweden", "Denmark", "Norway", "Iceland")}
    f2 = lambda x: f"{x:+.2f}"
    lines = "; ".join(f"{r['label']}: {f2(r['effect'])} (90 % väli {f2(r['ci'][0])} … {f2(r['ci'][1])}, q = {r['q']:.2f})" for r in res)
    det = [{k: (round(v, 3) if isinstance(v, float) else v) for k, v in r.items() if k != "P"} for r in res]
    for d__ in det:
        d__["ci"] = [round(x, 2) for x in d__["ci"]]
    return {"tests": [
        {"id": "kaikki", "design": "tasmallisyys", "result": t1, "date": today,
         "summary": f"{res[0]['countries']} maata, neljän vuoden jaksot 1961–2024. Täyden vasemmistohallituksen ero täyteen oikeistohallitukseen yhden jakson aikana (positiivinen = suurempi vasemmistohallituksen aikana): {lines}. Selviä vaikutuksia: {nclear}.",
         "detail": {"results": det, "nordicMeanL": nord, "finlandL": fi}},
        {"id": "puoliskot", "design": "toisto", "result": t2, "date": today,
         "summary": ("Selvät vaikutukset jaksoilla 1961–1992 ja 1993–2024: " + "; ".join(f"{k} {v[0]:+.2f} / {v[1]:+.2f}" for k, v in halves.items()) + ".") if halves else "T1:ssä ei selviä vaikutuksia, joten puoliskovertailua ei tehty.",
         "detail": {"halves": halves}},
    ], "predictions": []}



def h94(prev=None):
    """H94: ParlGov-sijainti, tiukat vaalit ja kahdeksan vuoden aikaväli (docs/naytto-rekisteri.md, 2.12.2026)."""
    import glob
    import pandas as pd
    fc = sorted(glob.glob(os.path.join(os.environ.get("CPDS_EXTRACT", os.path.join(ROOT, "scan-data", "cpds")), "*.xlsx")))
    fp = sorted(glob.glob(os.path.join(os.environ.get("PARLGOV_EXTRACT", os.path.join(ROOT, "scan-data", "parlgov")), "*.xlsx")))
    if not fc or not fp:
        print("H94: CPDS- tai ParlGov-aineistoa ei löydy, käytetään aiempaa tulosta"); return prev
    today = str(date.today())
    cp = pd.read_excel(fc[0]); cp = cp[(cp["year"] >= 1957) & (cp["year"] <= 2024)].copy()
    cab = pd.read_excel(fp[0], sheet_name="cabinet"); ele = pd.read_excel(fp[0], sheet_name="election")
    # hallituksen sijainti vuosittain
    cab["start_date"] = pd.to_datetime(cab["start_date"])
    pos = {}
    for (cc, cid), g in cab[cab["cabinet_party"] == 1].groupby(["country_name_short", "cabinet_id"]):
        g = g.dropna(subset=["left_right", "seats"])
        if g["seats"].sum() > 0:
            pos[(cc, cid)] = (g["start_date"].iloc[0], float((g["seats"] * g["left_right"]).sum() / g["seats"].sum()))
    yearly = {}
    for cc in {k[0] for k in pos}:
        lst = sorted((v[0], v[1]) for k, v in pos.items() if k[0] == cc)
        for i, (st, p) in enumerate(lst):
            en = lst[i + 1][0] if i + 1 < len(lst) else pd.Timestamp("2025-01-01")
            for y in range(max(st.year, 1955), min(en.year, 2024) + 1):
                a = max(st, pd.Timestamp(f"{y}-01-01")); b = min(en, pd.Timestamp(f"{y + 1}-01-01"))
                days = (b - a).days
                if days > 0:
                    yearly.setdefault((cc, y), []).append((days, p))
    POS = {k: sum(d * p for d, p in v) / sum(d for d, _ in v) for k, v in yearly.items()}
    cp["P"] = [POS.get((i, y), np.nan) for i, y in zip(cp["iso"], cp["year"])]
    OUT_ = [("realgdpgr", "BKT:n reaalikasvu, % vuodessa", "flow", 0.5), ("unemp", "Työttömyysasteen muutos, %-yks.", "chg", 1.0),
            ("empratio", "Työllisyysasteen muutos, %-yks.", "chg", 1.0), ("debt", "Julkisen velan muutos, % BKT", "chg", 5.0),
            ("pbal", "Perusjäämä, % BKT", "flow", 1.0), ("inflation", "Inflaatio, %", "flow", 1.0),
            ("postfisc_gini", "Tuloerojen (Gini) muutos, pistettä", "chg", 1.0), ("socexp_t_pmp", "Sosiaalimenojen muutos, % BKT", "chg", 1.0)]
    for v, *_ in OUT_:
        cp[v] = pd.to_numeric(cp[v], errors="coerce")
    G = {c: g.set_index("year") for c, g in cp.groupby("iso")}
    rng = np.random.default_rng(94)
    def panel(v, kind, length):
        rows = []
        for c, g in G.items():
            for w in range(0, 64 // length):
                y0 = 1961 + length * w; ys = list(range(y0, y0 + length)); end, pend = ys[-1], y0 - 1
                Ps = g["P"].reindex(ys).dropna()
                if len(Ps) < length * 0.75 or pd.isna(g[v].get(pend, np.nan)):
                    continue
                if kind == "flow":
                    vals = g[v].reindex(ys).dropna()
                    if len(vals) < length * 0.75:
                        continue
                    y = float(vals.mean())
                else:
                    if pd.isna(g[v].get(end, np.nan)):
                        continue
                    y = float(g[v][end] - g[v][pend])
                rows.append((c, w, float(Ps.mean()), y, float(g[v][pend])))
        return pd.DataFrame(rows, columns=["c", "w", "X", "y", "lag"])
    def fitb(P, cols, fe):
        X = pd.concat([P[cols]] + [pd.get_dummies(P[f], drop_first=True, dtype=float) for f in fe], axis=1).to_numpy(float)
        X = np.column_stack([np.ones(len(P)), X])
        return float(np.linalg.lstsq(X, P["y"].to_numpy(float), rcond=None)[0][1])
    def est(P, cols, fe, scale, reps=1000):
        b = fitb(P, cols, fe) * scale; cs = P["c"].unique(); groups = {c: P[P["c"] == c] for c in cs}; bs = []
        for _ in range(reps):
            pick = rng.choice(cs, len(cs))
            Q = pd.concat([groups[c].assign(c=f"{c}_{i}") for i, c in enumerate(pick)], ignore_index=True)
            try:
                bs.append(fitb(Q, cols, fe) * scale)
            except Exception:
                pass
        bs = np.array(bs)
        return b, [float(np.percentile(bs, 5)), float(np.percentile(bs, 95))], float(min(1.0, 2 * min(np.mean(bs <= 0), np.mean(bs >= 0))))
    def judge(res, thrmult=None):
        ps = [r["p"] for r in res]; order = np.argsort(ps); q = [0.0] * len(ps); pv = 1.0
        for rank_, i in reversed(list(enumerate(order, 1))):
            pv = min(pv, ps[i] * len(ps) / rank_); q[i] = pv
        for r, qq in zip(res, q):
            r["q"] = qq; r["clear"] = bool(qq < 0.1 and abs(r["effect"]) >= r["thr"]); r["ciExcl0"] = bool(r["ci"][0] > 0 or r["ci"][1] < 0)
        n = sum(r["clear"] for r in res)
        return ("tukee" if n >= 2 else "kumoaa" if not any(r["ciExcl0"] for r in res) else "ei-ratkea"), n
    def run_panel(length, mult):
        res = []
        for v, lab, kind, thr in OUT_:
            P = panel(v, kind, length)
            e, ci, p = est(P, ["X", "lag"], ["c", "w"], -3.0)
            res.append({"var": v, "label": lab, "thr": thr * (mult if kind == "chg" else 1), "effect": e, "ci": ci, "p": p, "n": len(P), "countries": int(P["c"].nunique())})
        return res
    R1 = run_panel(4, 1); t1, n1 = judge(R1)
    R3 = run_panel(8, 2); t3, n3 = judge(R3)
    # T2 tiukat vaalit
    ele["election_date"] = pd.to_datetime(ele["election_date"])
    pe = ele[(ele["election_type"] == "parliament") & (ele["election_date"].dt.year >= 1960) & (ele["election_date"].dt.year <= 2019)]
    E = []
    for eid, g in pe.groupby("election_id"):
        cc = g["country_name_short"].iloc[0]
        if cc not in G:
            continue
        yr = int(g["election_date"].iloc[0].year); g = g.dropna(subset=["vote_share"])
        if g.empty:
            continue
        lft = g[g["left_right"] < 5]["vote_share"].sum(); rgt = g[g["left_right"] > 5]["vote_share"].sum()
        E.append((cc, yr, float(lft - rgt)))
    E = pd.DataFrame(E, columns=["c", "t", "M"]).drop_duplicates(["c", "t"])
    close = E[E["M"].abs() < 5].copy(); close["D"] = (close["M"] > 0).astype(float); close["DM"] = close["D"] * close["M"]
    def rd_rows(v, kind):
        rows = []
        for _, r in close.iterrows():
            g = G[r["c"]]; t = r["t"]
            if kind == "flow":
                vals = g[v].reindex(range(t + 1, t + 5)).dropna()
                if len(vals) < 3:
                    continue
                y = float(vals.mean())
            else:
                a, b = g[v].get(t, np.nan), g[v].get(t + 4, np.nan)
                if pd.isna(a) or pd.isna(b):
                    continue
                y = float(b - a)
            rows.append((r["c"], r["t"], r["D"], r["M"], r["DM"], y))
        return pd.DataFrame(rows, columns=["c", "t", "D", "M", "DM", "y"])
    R2 = []
    for v, lab, kind, thr in OUT_:
        P = rd_rows(v, kind)
        e, ci, p = est(P, ["D", "M", "DM"], [], 1.0)
        R2.append({"var": v, "label": lab, "thr": thr, "effect": e, "ci": ci, "p": p, "n": len(P), "countries": int(P["c"].nunique())})
    t2, n2 = judge(R2)
    # ensimmäinen vaihe: hallituksen sijainti t+1…t+4
    fs = []
    for _, r in close.iterrows():
        g = G[r["c"]]; vals = g["P"].reindex(range(r["t"] + 1, r["t"] + 5)).dropna()
        if len(vals) >= 3:
            fs.append((r["c"], r["t"], r["D"], r["M"], r["DM"], float(vals.mean())))
    FS = pd.DataFrame(fs, columns=["c", "t", "D", "M", "DM", "y"])
    fsb, fsci, _ = est(FS, ["D", "M", "DM"], [], 1.0, reps=500)
    fi = {y: round(POS[("FIN", y)], 2) for y in range(1960, 2025) if ("FIN", y) in POS}
    f2 = lambda x: f"{x:+.2f}"
    lines = lambda R: "; ".join(f"{r['label']}: {f2(r['effect'])} (90 % väli {f2(r['ci'][0])} … {f2(r['ci'][1])}, q = {r['q']:.2f})" for r in R)
    det = lambda R: [{k: (round(v, 3) if isinstance(v, float) else ([round(x, 2) for x in v] if k == "ci" else v)) for k, v in r.items()} for r in R]
    return {"tests": [
        {"id": "sijainti", "design": "tasmallisyys", "result": t1, "date": today,
         "summary": f"Neljän vuoden jaksot 1961–2024, ParlGov-sijainti; vasemmistohallituksen (3,5) ja oikeistohallituksen (6,5) ero: {lines(R1)}. Selviä vaikutuksia: {n1}.",
         "detail": {"results": det(R1), "finland": fi}},
        {"id": "tiukat", "design": "luonnollinen", "result": t2, "date": today,
         "summary": f"{len(close)} tiukkaa vaalia (blokkien ero alle 5 %-yks.) 1960–2019. Niukka vasemmiston voitto siirsi seuraavan neljän vuoden hallituksen sijaintia {f2(fsb)} (90 % väli {f2(fsci[0])} … {f2(fsci[1])}; negatiivinen = vasemmalle). Niukan vasemmistovoiton yhteys seuraavan neljän vuoden kehitykseen: {lines(R2)}. Selviä vaikutuksia: {n2}.",
         "detail": {"results": det(R2), "nClose": len(close), "firstStage": round(fsb, 2), "firstStageCi": [round(x, 2) for x in fsci]}},
        {"id": "pitka", "design": "toisto", "result": t3, "date": today,
         "summary": f"Kahdeksan vuoden jaksot 1961–2024: {lines(R3)}. Selviä vaikutuksia: {n3}.", "detail": {"results": det(R3)}},
    ], "predictions": []}



def h95(prev=None):
    """H95: rakenteelliset uudistukset vai hallituksen väri (docs/naytto-rekisteri.md, 2.12.2026)."""
    import glob
    import pandas as pd
    fl = os.environ.get("FINLEX_EXTRACT", os.path.join(ROOT, "scan-data", "finlex-he.json"))
    fp = sorted(glob.glob(os.path.join(os.environ.get("PARLGOV_EXTRACT", os.path.join(ROOT, "scan-data", "parlgov")), "*.xlsx")))
    if not os.path.exists(fl) or not fp:
        print("H95: Finlex- tai ParlGov-aineistoa ei löydy, käytetään aiempaa tulosta"); return prev
    today = str(date.today())
    he = json.load(open(fl))
    KW = {"koulutus": ["yliopisto", "ammattikorkeakoulu", "korkeakoulu", "opintotu", "opiskelijavalin", "tutkinto"],
          "talous": ["tulovero", "veroasteikko", "arvonlisävero", "valtionosuu", "valmistevero", "verotus"],
          "sosiaaliturva": ["eläke", "työttömyysturva", "sairausvakuutus", "toimeentulotu", "asumistu", "lapsilisä", "vammaisetuu"],
          "tyo": ["työttömyysturva", "työsopimus", "työvoimapalvelu", "työmarkkinatu", "palkkatu", "työllisyy", "työllistämi"],
          "terveys": ["alkoholi", "tupakka", "terveydenhuol", "kansanterveys", "päihde"],
          "asuminen": ["asunto", "asumistu", "vuokra", "kiinteistö", "laina"],
          "perhe": ["lapsilisä", "vanhempain", "äitiys", "isyys", "päivähoi", "varhaiskasvatu", "kotihoidon tu", "perhe"]}
    DOM = {"Työ": "tyo", "Koulutus": "koulutus", "Talous": "talous", "Julkinen talous": "talous", "Terveys": "terveys",
           "Toimeentulo": "sosiaaliturva", "Asuminen ja velka": "asuminen", "Väestö ja perhe": "perhe"}
    cnt = {g: {int(y): sum(1 for r in rows if any(k in r[2].lower() for k in kws)) for y, rows in he.items()} for g, kws in KW.items()}
    cab = pd.read_excel(fp[0], sheet_name="cabinet"); cab["start_date"] = pd.to_datetime(cab["start_date"])
    lst = []
    for cid, g in cab[(cab["country_name_short"] == "FIN") & (cab["cabinet_party"] == 1)].groupby("cabinet_id"):
        g = g.dropna(subset=["left_right", "seats"])
        if g["seats"].sum() > 0:
            lst.append((g["start_date"].iloc[0], float((g["seats"] * g["left_right"]).sum() / g["seats"].sum())))
    lst.sort(); POS = {}
    for y in range(1990, 2025):
        acc = []
        for i, (st, p) in enumerate(lst):
            en = lst[i + 1][0] if i + 1 < len(lst) else pd.Timestamp("2025-01-01")
            a = max(st, pd.Timestamp(f"{y}-01-01")); b = min(en, pd.Timestamp(f"{y + 1}-01-01"))
            if (b - a).days > 0:
                acc.append(((b - a).days, p))
        if acc:
            POS[y] = sum(d * p for d, p in acc) / sum(d for d, _ in acc)
    E = json.load(open(os.path.join(ROOT, "src", "data", "erkaantuminen.json")))
    rk = lambda v: (np.argsort(np.argsort(np.array(v))) / max(1, len(v) - 1)).astype(float)
    S = []
    for s in E["series"]:
        f = s["countries"].get("FI")
        if not f or not f.get("gap"):
            continue
        gp = {int(y): v for y, v in f["gap"] if v is not None}
        grp = DOM.get(s["domain"])
        ch3 = [gp[t + 3] - gp[t] for t in gp if t + 3 in gp]
        sd = float(np.std(ch3, ddof=1)) if len(ch3) > 3 else 0
        if not grp or sd == 0:
            continue
        ts = [t for t in range(1999, 2017) if t in gp and t + 3 in gp and all(y in cnt[grp] for y in range(t - 3, t + 1)) and t in POS and t - 4 in POS]
        if len(ts) < 8:
            continue
        R = [sum(cnt[grp][y] for y in range(t - 3, t + 1)) for t in ts]
        C = [abs(POS[t] - POS[t - 4]) for t in ts]
        Y = [abs(gp[t + 3] - gp[t]) / sd for t in ts]
        S.append({"id": s["id"], "domain": s["domain"], "R": rk(R), "C": rk(C), "Y": rk(Y)})
    def corr(key, ys=None):
        x = np.concatenate([s[key] - s[key].mean() for s in S])
        y = np.concatenate([(yy - yy.mean()) for yy in (ys if ys is not None else [s["Y"] for s in S])])
        return float(np.corrcoef(x, y)[0, 1])
    rR, rC = corr("R"), corr("C")
    rng = np.random.default_rng(95); pr, pd_ = 0, 0; reps = 2000
    for _ in range(reps):
        ys = [np.roll(s["Y"], rng.integers(1, len(s["Y"]))) for s in S]
        a, b = corr("R", ys), corr("C", ys)
        pr += a >= rR; pd_ += (a - b) >= (rR - rC)
    pR, pD = pr / reps, pd_ / reps
    t1 = "tukee" if rR > 0 and pR < 0.05 else "kumoaa" if rR <= 0 else "ei-ratkea"
    t2 = "tukee" if rR - rC >= 0.1 and pD < 0.05 else "kumoaa" if rR <= rC else "ei-ratkea"
    bydom = {}
    for dname in sorted({s["domain"] for s in S}):
        sub = [s for s in S if s["domain"] == dname]
        x = np.concatenate([s["R"] - s["R"].mean() for s in sub]); y = np.concatenate([s["Y"] - s["Y"].mean() for s in sub])
        bydom[dname] = {"rho": round(float(np.corrcoef(x, y)[0, 1]), 2), "n": len(sub)}
    f2 = lambda x: f"{x:+.2f}"
    nobs = sum(len(s["Y"]) for s in S)
    return {"tests": [
        {"id": "uudistukset", "design": "ajoitus", "result": t1, "date": today,
         "summary": f"{len(S)} sarjaa, {nobs} sarja-vuotta (1999–2016): aihepiirin hallituksen esitysten määrä vuosina t−3…t ja Suomen eron liike naapureihin vuosina t…t+3, ρ = {f2(rR)} (p = {pR:.2f}). Aihepiireittäin: " + ", ".join(f"{k} {f2(v['rho'])}" for k, v in bydom.items()) + ".",
         "detail": {"rhoR": round(rR, 3), "pR": round(pR, 3), "nSeries": len(S), "nObs": nobs, "byDomain": bydom}},
        {"id": "vari", "design": "tasmallisyys", "result": t2, "date": today,
         "summary": f"Hallituksen värin muutos (|sijainnin muutos neljässä vuodessa|) ja eron liike: ρ = {f2(rC)}. Ero uudistusten hyväksi {f2(rR - rC)} (p = {pD:.2f}).",
         "detail": {"rhoC": round(rC, 3), "diff": round(rR - rC, 3), "pDiff": round(pD, 3), "positions": {y: round(v, 2) for y, v in POS.items() if y >= 1995}}},
    ], "predictions": []}



def h96(prev=None):
    """H96: suurten rakenneuudistusten vaikutus (docs/naytto-rekisteri.md, 2.12.2026)."""
    import glob
    import pandas as pd
    fp = sorted(glob.glob(os.path.join(os.environ.get("PARLGOV_EXTRACT", os.path.join(ROOT, "scan-data", "parlgov")), "*.xlsx")))
    if not fp:
        print("H96: ParlGov-aineistoa ei löydy, käytetään aiempaa tulosta"); return prev
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "kuntotesti"))
    from velka import ameco_all  # noqa: E402
    today = str(date.today()); C4 = ("FI", "SE", "DK", "NO"); geos = "&".join(f"geo={g}" for g in C4)
    one = lambda ds, q: {k[-1]: v for k, v in eurostat_multi(ds, f"{q}&{geos}")[1].items()}
    S = {"R1": one("lfsa_ergan", "sex=T&age=Y55-64&citizen=TOTAL&unit=PC"),  # poikkeama: lfsi_emp_a alkaa Suomelle vasta 2009
         "R2": one("lfsa_ergan", "sex=T&age=Y60-64&citizen=TOTAL&unit=PC"),
         "R3": one("nasa_10_ki", "na_item=P51G_RAT_GDP_BUS")}
    pl = ameco_all("3.1.0.0.PLCD", years=range(1990, 2025))  # AMECO PLCD, indeksi
    S["R4"] = {g: {y: math.log(v) for y, v in pl[g].items() if v > 0} for g in C4 if g in pl}
    META = {"R1": ("Työeläkeuudistus 2005", 2005, "Työllisyysaste 55–64", +1), "R2": ("Työeläkeuudistus 2017", 2017, "Työllisyysaste 60–64", +1),
            "R3": ("Yhteisöveron alennus 2014", 2014, "Yritysten investoinnit, % BKT", +1), "R4": ("Kilpailukykysopimus 2017", 2017, "Yksikkötyökustannukset (ln)", -1)}
    gaps = {}
    for r, d in S.items():
        yrs = sorted(set(d.get("FI", {})) & set.union(*[set(d[g]) for g in ("SE", "DK", "NO") if g in d]))
        gaps[r] = {y: d["FI"][y] - float(np.mean([d[g][y] for g in ("SE", "DK", "NO") if g in d and y in d[g]])) for y in yrs if "FI" in d}
    def E(gp, T):
        if T - 5 not in gp or T not in gp:
            return None
        k = max([k for k in range(3, 6) if T + k in gp], default=None)
        if k is None:
            return None
        return (gp[T + k] - gp[T]) * 5 / k - (gp[T] - gp[T - 5])
    res = []
    for r, (name, T, lab, sgn) in META.items():
        gp = gaps[r]; e = E(gp, T)
        plac = [sgn * E(gp, t) for t in gp if abs(t - T) >= 3 and E(gp, t) is not None]
        p90 = float(np.percentile(plac, 90)) if plac else None
        hit = e is not None and sgn * e > 0 and p90 is not None and sgn * e > p90
        rank = None if e is None else float(np.mean([x < sgn * e for x in plac]))
        res.append({"id": r, "name": name, "year": T, "measure": lab, "sign": sgn, "E": None if e is None else round(e, 3), "p90": None if p90 is None else round(p90, 3),
                    "nPlacebo": len(plac), "share": None if rank is None else round(rank, 2), "hit": bool(hit), "wrong": bool(e is not None and sgn * e < 0),
                    "gap": {y: round(v, 3) for y, v in sorted(gp.items())}})
    nh = sum(x["hit"] for x in res); nw = sum(x["wrong"] for x in res)
    t1 = "tukee" if nh >= 2 else "kumoaa" if nh <= 1 and nw >= 2 else "ei-ratkea"
    # värin vaihdokset
    cab = pd.read_excel(fp[0], sheet_name="cabinet"); cab["start_date"] = pd.to_datetime(cab["start_date"])
    lst = []
    for cid, g in cab[(cab["country_name_short"] == "FIN") & (cab["cabinet_party"] == 1)].groupby("cabinet_id"):
        g = g.dropna(subset=["left_right", "seats"])
        if g["seats"].sum() > 0:
            lst.append((g["start_date"].iloc[0], float((g["seats"] * g["left_right"]).sum() / g["seats"].sum())))
    lst.sort(); POS = {}
    for y in range(1985, 2025):
        acc = []
        for i, (st, p) in enumerate(lst):
            en = lst[i + 1][0] if i + 1 < len(lst) else pd.Timestamp("2025-01-01")
            a = max(st, pd.Timestamp(f"{y}-01-01")); b = min(en, pd.Timestamp(f"{y + 1}-01-01"))
            if (b - a).days > 0:
                acc.append(((b - a).days, p))
        if acc:
            POS[y] = sum(d * p for d, p in acc) / sum(d for d, _ in acc)
    shifts = [y for y in POS if y - 1 in POS and abs(POS[y] - POS[y - 1]) >= 1.0]
    cres = []
    for y in shifts:
        for r in META:
            gp = gaps[r]; e = E(gp, y)
            if e is None:
                continue
            plac = [abs(E(gp, t)) for t in gp if abs(t - y) >= 3 and E(gp, t) is not None]
            p90 = float(np.percentile(plac, 90))
            cres.append({"year": y, "measure": r, "E": round(e, 3), "p90": round(p90, 3), "hit": bool(abs(e) > p90)})
    sr = nh / len(res); sc = (sum(c["hit"] for c in cres) / len(cres)) if cres else 0.0
    t2 = "tukee" if sr >= sc + 0.25 else "kumoaa" if sr <= sc else "ei-ratkea"
    f2 = lambda x: "–" if x is None else f"{x:+.2f}"
    lines = "; ".join(f"{x['name']} ({x['measure']}): E = {f2(x['E'])}, tavallisen vaihtelun 90. persentiili {f2(x['p90'])}, suurempi kuin {0 if x['share'] is None else round(100 * x['share'])} % muista vuosista → {'vaikutti' if x['hit'] else 'väärä suunta' if x['wrong'] else 'ei erotu'}" for x in res)
    return {"tests": [
        {"id": "uudistukset", "design": "luonnollinen", "result": t1, "date": today,
         "summary": f"Suomen ero Ruotsin, Tanskan ja Norjan keskiarvoon, suunnan muutos viiden vuoden aikana uudistuksen jälkeen verrattuna viiteen vuoteen ennen: {lines}.",
         "detail": {"reforms": res}},
        {"id": "vari", "design": "tasmallisyys", "result": t2, "date": today,
         "summary": f"Hallituksen värin vaihdokset (sijainti muuttui ≥ 1,0): {', '.join(str(y) for y in shifts)}. Tavallisen vaihtelun ylittäneitä {sum(c['hit'] for c in cres)}/{len(cres)} ({100 * sc:.0f} %); uudistuksista {nh}/{len(res)} ({100 * sr:.0f} %).",
         "detail": {"shifts": shifts, "colour": cres, "shareReforms": round(sr, 2), "shareColour": round(sc, 2)}},
    ], "predictions": []}



def h96b(prev=None):
    """H96b: suurten uudistusten testi laajennettuna (docs/naytto-rekisteri.md, 2.12.2026)."""
    import glob
    import pandas as pd
    fp = sorted(glob.glob(os.path.join(os.environ.get("PARLGOV_EXTRACT", os.path.join(ROOT, "scan-data", "parlgov")), "*.xlsx")))
    if not fp:
        print("H96b: ParlGov-aineistoa ei löydy, käytetään aiempaa tulosta"); return prev
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "kuntotesti"))
    from velka import ameco_all  # noqa: E402
    today = str(date.today()); C4 = ("FI", "SE", "DK", "NO"); geos = "&".join(f"geo={g}" for g in C4)
    def one(ds, q):
        out = {}
        for k, v in eurostat_multi(ds, f"{q}&{geos}")[1].items():
            for y, x in v.items():
                out.setdefault(k[-1], {})[y] = out.get(k[-1], {}).get(y, 0.0) + x
        return out
    S = {"R1": one("lfsa_ergan", "sex=T&age=Y55-64&citizen=TOTAL&unit=PC"), "R2": one("lfsa_ergan", "sex=T&age=Y60-64&citizen=TOTAL&unit=PC"),
         "R3": one("nasa_10_ki", "na_item=P51G_RAT_GDP_BUS")}
    pl = ameco_all("3.1.0.0.PLCD", years=range(1990, 2025))
    S["R4"] = {g: {y: math.log(v) for y, v in pl[g].items() if v > 0} for g in C4 if g in pl}
    cc = one("ilc_caindformal", "age=Y_LT3&duration=H1-29&duration=H_GE30&unit=PC")
    S["R5"] = cc; S["R6"] = cc
    S["R7"] = one("ilc_peps01", "age=Y_GE65&sex=T&unit=PC")
    S["R8"] = one("edat_lfse_20", "age=Y15-24&sex=T&wstatus=NEMP&training=NO_FE_NO_NFE&unit=PC")
    S["R9"] = one("edat_lfse_14", "age=Y18-24&sex=T&wstatus=POP&unit=PC")
    META = {"R1": ("Työeläkeuudistus 2005", 2005, "Työllisyysaste 55–64", +1), "R2": ("Työeläkeuudistus 2017", 2017, "Työllisyysaste 60–64", +1),
            "R3": ("Yhteisöveron alennus 2014", 2014, "Yritysinvestoinnit, % BKT", +1), "R4": ("Kilpailukykysopimus 2017", 2017, "Yksikkötyökustannukset (ln)", -1),
            "R5": ("Varhaiskasvatusoikeuden rajaus 2016", 2016, "Alle 3-vuotiaat varhaiskasvatuksessa, %", -1),
            "R6": ("Varhaiskasvatusoikeuden palautus 2020", 2020, "Alle 3-vuotiaat varhaiskasvatuksessa, %", +1),
            "R7": ("Takuueläke 2011", 2011, "Köyhyys- tai syrjäytymisriski 65+, %", -1), "R8": ("Nuorisotakuu 2013", 2013, "NEET 15–24, %", -1),
            "R9": ("Oppivelvollisuuden laajennus 2021", 2021, "Koulutuksen keskeyttäneet 18–24, %", -1)}
    gaps = {}
    for r, d in S.items():
        if "FI" not in d:
            gaps[r] = {}; continue
        nb = [g for g in ("SE", "DK", "NO") if g in d]
        gaps[r] = {y: d["FI"][y] - float(np.mean([d[g][y] for g in nb if y in d[g]])) for y in sorted(d["FI"]) if any(y in d[g] for g in nb)}
    def E(gp, T):
        if T - 5 not in gp or T not in gp:
            return None
        k = max([k for k in range(3, 6) if T + k in gp], default=None)
        return None if k is None else (gp[T + k] - gp[T]) * 5 / k - (gp[T] - gp[T - 5])
    res = []
    for r, (name, T, lab, sgn) in META.items():
        gp = gaps[r]; e = E(gp, T)
        plac = [sgn * E(gp, t) for t in gp if abs(t - T) >= 3 and E(gp, t) is not None]
        p90 = float(np.percentile(plac, 90)) if plac else None
        res.append({"id": r, "name": name, "year": T, "measure": lab, "sign": sgn, "E": None if e is None else round(e, 3), "p90": None if p90 is None else round(p90, 3),
                    "nPlacebo": len(plac), "share": None if (e is None or not plac) else round(float(np.mean([x < sgn * e for x in plac])), 2),
                    "hit": bool(e is not None and p90 is not None and sgn * e > 0 and sgn * e > p90), "wrong": bool(e is not None and sgn * e < 0),
                    "gap": [[y, round(v, 4)] for y, v in sorted(gp.items())], "placebo": [round(x, 4) for x in plac]})
    nh = sum(x["hit"] for x in res); new = [x for x in res if x["id"] in ("R5", "R6", "R7", "R8", "R9")]; nhn = sum(x["hit"] for x in new)
    t1 = "tukee" if nh >= 4 else "kumoaa" if nh <= 1 else "ei-ratkea"
    t3 = "tukee" if nhn >= 2 else "kumoaa" if nhn == 0 else "ei-ratkea"
    cab = pd.read_excel(fp[0], sheet_name="cabinet"); cab["start_date"] = pd.to_datetime(cab["start_date"])
    lst = []
    for cid, g in cab[(cab["country_name_short"] == "FIN") & (cab["cabinet_party"] == 1)].groupby("cabinet_id"):
        g = g.dropna(subset=["left_right", "seats"])
        if g["seats"].sum() > 0:
            lst.append((g["start_date"].iloc[0], float((g["seats"] * g["left_right"]).sum() / g["seats"].sum())))
    lst.sort(); POS = {}
    for y in range(1985, 2025):
        acc = []
        for i, (st, p) in enumerate(lst):
            en = lst[i + 1][0] if i + 1 < len(lst) else pd.Timestamp("2025-01-01")
            a = max(st, pd.Timestamp(f"{y}-01-01")); b = min(en, pd.Timestamp(f"{y + 1}-01-01"))
            if (b - a).days > 0:
                acc.append(((b - a).days, p))
        if acc:
            POS[y] = sum(d * p for d, p in acc) / sum(d for d, _ in acc)
    shifts = [y for y in POS if y - 1 in POS and abs(POS[y] - POS[y - 1]) >= 1.0]
    cres = []
    for y in shifts:
        for r in META:
            if r == "R6":
                continue  # sama mittari kuin R5
            gp = gaps[r]; e = E(gp, y)
            if e is None:
                continue
            plac = [abs(E(gp, t)) for t in gp if abs(t - y) >= 3 and E(gp, t) is not None]
            if not plac:
                continue
            p90 = float(np.percentile(plac, 90))
            cres.append({"year": y, "measure": r, "E": round(e, 3), "p90": round(p90, 3), "hit": bool(abs(e) > p90)})
    sr = nh / len(res); sc = (sum(c["hit"] for c in cres) / len(cres)) if cres else 0.0
    t2 = "tukee" if sr - sc >= 0.2 - 1e-9 else "kumoaa" if sr <= sc else "ei-ratkea"  # toleranssi: liukulukujen pyöristys
    f2 = lambda x: "–" if x is None else f"{x:+.2f}"
    def line(x):
        v = "vaikutti" if x["hit"] else "väärä suunta" if x["wrong"] else ("ei laskettavissa" if x["E"] is None else "ei erotu")
        return f"{x['name']} ({x['measure']}): E = {f2(x['E'])}, raja {f2(x['p90'])} → {v}"
    return {"tests": [
        {"id": "kaikki", "design": "luonnollinen", "result": t1, "date": today,
         "summary": f"Yhdeksän uudistusta, vaikutti {nh}: " + "; ".join(line(x) for x in res) + ".", "detail": {"reforms": res}},
        {"id": "vari", "design": "tasmallisyys", "result": t2, "date": today,
         "summary": f"Hallituksen värin vaihdokset {', '.join(str(y) for y in shifts)}: tavallisen vaihtelun ylittäneitä {sum(c['hit'] for c in cres)}/{len(cres)} ({100 * sc:.0f} %); uudistuksista {nh}/{len(res)} ({100 * sr:.0f} %).",
         "detail": {"shifts": shifts, "colour": cres, "shareReforms": round(sr, 2), "shareColour": round(sc, 2)}},
        {"id": "uudet", "design": "toisto", "result": t3, "date": today,
         "summary": f"Uudet uudistukset R5–R9: vaikutti {nhn}/5.", "detail": {"nNew": nhn}},
    ], "predictions": []}



def h97():
    """H97: raha- ja ikärajauudistukset vai palveluuudistukset (docs/naytto-rekisteri.md, 2.12.2026)."""
    today = str(date.today()); C4 = ("FI", "SE", "DK", "NO"); geos = "&".join(f"geo={g}" for g in C4)
    def one(ds, q):
        out = {}
        for k, v in eurostat_multi(ds, f"{q}&{geos}")[1].items():
            for y, x in v.items():
                out.setdefault(k[-1], {})[y] = out.get(k[-1], {}).get(y, 0.0) + x
        return out
    S = {"M1": one("une_ltu_a", "indic_em=LTU&age=Y15-74&sex=T&unit=PC_UNE"),
         "M2": one("nasa_10_ki", "na_item=DIR_S14_S15")}
    se, em = one("lfsa_esgan", "wstatus=SELF&citizen=TOTAL&sex=T&age=Y15-64&unit=THS_PER"), one("lfsa_egan", "citizen=TOTAL&sex=T&age=Y15-64&unit=THS_PER")
    S["M3"] = {g: {y: 100 * se[g][y] / em[g][y] for y in se[g] if y in em.get(g, {}) and em[g][y]} for g in se}
    ue = lfs_flows("UNE_EMP", list(C4))
    S["P1"] = {g: {y: float(np.mean(v)) for y in range(1995, 2026) if len(v := [x for q, x in d.items() if q.startswith(str(y))]) >= 3} for g, d in ue.items()}
    S["P2"] = one("hlth_silc_08", "reason=TXP_TFAR_WLIST&quant_inc=TOTAL&age=Y_GE16&sex=T&unit=PC")
    S["P3"] = one("edat_lfse_20", "age=Y20-24&sex=T&wstatus=NEMP&training=NO_FE_NO_NFE&unit=PC")
    META = {"M1": ("Ansiosidonnaisen keston lyhennys 2017", 2017, "Pitkäaikaistyöttömien osuus työttömistä, %", -1, "raha"),
            "M2": ("Korkovähennyksen alentaminen 2012", 2012, "Kotitalouksien velka, % tuloista", -1, "raha"),
            "M3": ("Yrittäjävähennys 2017", 2017, "Yrittäjien osuus työllisistä, %", +1, "raha"),
            "P1": ("TE-palvelu-uudistus 2013", 2013, "Työttömistä töihin neljänneksessä, %", +1, "palvelut"),
            "P2": ("Terveydenhuoltolaki 2011", 2011, "Lääkärinhoito jäi saamatta, %", -1, "palvelut"),
            "P3": ("Ammatillisen koulutuksen reformi 2018", 2018, "NEET 20–24, %", -1, "palvelut")}
    def E(gp, T):
        if T - 5 not in gp or T not in gp:
            return None
        k = max([k for k in range(3, 6) if T + k in gp], default=None)
        return None if k is None else (gp[T + k] - gp[T]) * 5 / k - (gp[T] - gp[T - 5])
    res = []
    for r, (name, T, lab, sgn, cls) in META.items():
        d = S[r]; nb = [g for g in ("SE", "DK", "NO") if g in d]
        gp = {y: d["FI"][y] - float(np.mean([d[g][y] for g in nb if y in d[g]])) for y in sorted(d.get("FI", {})) if any(y in d[g] for g in nb)}
        e = E(gp, T)
        plac = [sgn * E(gp, t) for t in gp if abs(t - T) >= 3 and E(gp, t) is not None]
        p90 = float(np.percentile(plac, 90)) if plac else None
        res.append({"id": r, "name": name, "year": T, "measure": lab, "sign": sgn, "class": cls, "neighbours": nb,
                    "E": None if e is None else round(e, 3), "p90": None if p90 is None else round(p90, 3), "nPlacebo": len(plac),
                    "share": None if (e is None or not plac) else round(float(np.mean([x < sgn * e for x in plac])), 2),
                    "hit": bool(e is not None and p90 is not None and sgn * e > 0 and sgn * e > p90), "wrong": bool(e is not None and sgn * e < 0),
                    "gap": [[y, round(v, 4)] for y, v in sorted(gp.items())]})
    # Poikkeama (kirjattu tuloksiin): P1- ja P2-sarjat alkavat 2010 ja 2008, joten viiden vuoden
    # esijakso puuttuu. Herkkyystarkastelu: lyhyempi esijakso (vähintään 3 v) skaalattuna viiteen vuoteen.
    def Es(gp, T):
        if T not in gp: return None
        j = max(min(gp), T - 5)
        k = max([k for k in range(3, 6) if T + k in gp], default=None)
        return None if T - j < 3 or k is None else (gp[T + k] - gp[T]) * 5 / k - (gp[T] - gp[j]) * 5 / (T - j)
    for x in res:
        if x["E"] is None:
            gp = {y: v for y, v in x["gap"]}; e = Es(gp, x["year"])
            pl = [x["sign"] * Es(gp, t) for t in gp if abs(t - x["year"]) >= 3 and Es(gp, t) is not None]
            p9 = float(np.percentile(pl, 90)) if pl else None
            x["sensitivity"] = {"E": None if e is None else round(e, 3), "p90": None if p9 is None else round(p9, 3), "preYears": x["year"] - max(min(gp), x["year"] - 5),
                                "hit": bool(e is not None and p9 is not None and x["sign"] * e > 0 and x["sign"] * e > p9)}
    m = [x for x in res if x["class"] == "raha"]; p = [x for x in res if x["class"] == "palvelut"]
    hm, hp = sum(x["hit"] for x in m), sum(x["hit"] for x in p)
    np_ = sum(x["E"] is not None for x in p)
    hps = hp + sum(x.get("sensitivity", {}).get("hit", False) for x in p)
    t1 = "tukee" if hm >= 2 and hp <= 1 else "kumoaa" if hp / len(p) >= hm / len(m) else "ei-ratkea"
    f2 = lambda x: "–" if x is None else f"{x:+.2f}"
    def line(x):
        v = "vaikutti" if x["hit"] else "väärä suunta" if x["wrong"] else ("ei laskettavissa" if x["E"] is None else "ei erotu")
        return f"{x['name']} ({x['measure']}): E = {f2(x['E'])}, raja {f2(x['p90'])} → {v}"
    return {"tests": [{"id": "luokat", "design": "tasmallisyys", "result": t1, "date": today,
                       "summary": f"Rahaan ja ikärajoihin kohdistuneista vaikutti {hm}/{len(m)}, palveluihin kohdistuneista {hp}/{len(p)} ({len(p) - np_} ei laskettavissa: sarja alkaa liian myöhään). Herkkyystarkastelu lyhyemmällä esijaksolla: palveluista vaikutti {hps}/{len(p)}, eli suunta on hypoteesia vastaan. " + "; ".join(line(x) for x in res) + ".",
                       "detail": {"reforms": res, "hitsMoney": hm, "hitsServices": hp, "computableServices": np_, "hitsServicesSensitivity": hps}}], "predictions": []}



def h98(prev=None):
    """H98: työttömyysturvan taso ja työn vastaanottamisen veroaste, annos–vaste (docs/naytto-rekisteri.md, 2.12.2026)."""
    import csv, subprocess
    today = str(date.today()); D = os.environ.get("TAXBEN_EXTRACT", os.path.join(ROOT, "scan-data", "taxben"))
    URL = "https://sdmx.oecd.org/public/rest/data/OECD.ELS.JAI,{},/{}?dimensionAtObservation=AllDimensions&format=csvfile"
    src = {"nrr.csv": ("DSD_TAXBEN_NRR@DF_NRR", "FIN+SWE+DNK+NOR.NHIDU..S_C0+C_C2..AW67+AW100.._Z+M2+M12+M24+M60...A"),
           "ptr.csv": ("DSD_TAXBEN_PTR@DF_PTRUB", "FIN+SWE+DNK+NOR" + "." * 14 + "A")}
    os.makedirs(D, exist_ok=True)
    for f, (flow, key) in src.items():
        p = os.path.join(D, f)
        if not os.path.exists(p):  # OECD estää Pythonin oletusasiakkaan; curl toimii
            subprocess.run(["curl", "-sf", "-o", p, URL.format(flow, key)], check=False)
    if not all(os.path.exists(os.path.join(D, f)) for f in src):
        print("H98: TaxBEN-aineistoa ei saatu, käytetään aiempaa tulosta"); return prev
    ISO = {"FIN": "FI", "SWE": "SE", "DNK": "DK", "NOR": "NO"}
    def cell_ok(r):
        return (r["HOUSEHOLD_TYPE"] == "S_C0" and r["INCOME_PART"] == "_Z") or (r["HOUSEHOLD_TYPE"] == "C_C2" and r["INCOME_PART"] == "NOEARN_UNEMP_WO_CONBEN")
    def dose(f, keep):
        acc = {}
        for r in csv.DictReader(open(os.path.join(D, f))):
            if r["SOC_ASS_BENEFIT"] == "YES" and r["HOUSE_BENEFIT"] == "YES" and cell_ok(r) and keep(r) and r["OBS_VALUE"] not in ("", "NaN"):
                acc.setdefault((ISO[r["REF_AREA"]], int(r["TIME_PERIOD"])), []).append(float(r["OBS_VALUE"]))
        n = max(len(v) for v in acc.values())
        return {k: float(np.mean(v)) for k, v in acc.items() if len(v) == n}, n
    D1, n1 = dose("nrr.csv", lambda r: r["INCOME_PREV"] in ("AW67", "AW100") and r["UNEMP_DURATION"] in ("M2", "M12", "M24", "M60"))
    D2, n2 = dose("ptr.csv", lambda r: r["INCOME_CURR"] == "AW67" and r["UNEMP_DURATION"] in ("M2", "M12") and r["TEMP_INTOWORK_BENEFIT"] == "NO")
    C4 = ("FI", "SE", "DK", "NO"); geos = "&".join(f"geo={g}" for g in C4)
    def es(ds, q):
        out = {}
        for k, v in eurostat_multi(ds, f"{q}&{geos}")[1].items():
            out.setdefault(k[-1], {}).update(v)
        return out
    new, old = es("une_ltu_a", "indic_em=LTU&age=Y15-74&sex=T&unit=PC_UNE"), es("une_ltu_a_h", "indic_em=LTU&age=Y15-74&sex=T&unit=PC_UNE")
    Y1, shift = {}, {}
    for g in C4:
        ov = [y for y in new.get(g, {}) if y in old.get(g, {})]
        shift[g] = round(float(np.mean([new[g][y] - old[g][y] for y in ov])), 3) if ov else 0.0
        for y, v in old.get(g, {}).items():
            if y < min(new[g]):
                Y1[(g, y)] = v + shift[g]
        for y, v in new[g].items():
            Y1[(g, y)] = v
    ue = lfs_flows("UNE_EMP", list(C4)); Y2 = {}
    for g, d in ue.items():
        for y in range(2010, 2026):
            v = [x for q, x in d.items() if q.startswith(str(y))]
            if len(v) >= 3:
                Y2[(g, y)] = float(np.mean(v))
    rng = np.random.default_rng(98)
    def fit(Y, X, lag=1):
        rows = [(g, y, X[(g, y - lag)], Y[(g, y)]) for (g, y) in Y if (g, y - lag) in X]
        cs = sorted({r[0] for r in rows}); ys = sorted({r[1] for r in rows})
        A = np.array([[1.0] + [float(r[0] == c) for c in cs[1:]] + [float(r[1] == t) for t in ys[1:]] + [r[2]] for r in rows])
        b = np.linalg.lstsq(A, np.array([r[3] for r in rows]), rcond=None)[0]
        return float(b[-1]), rows
    def test(Y, X, sign):
        b, rows = fit(Y, X)
        ser = {g: sorted((y, v) for (gg, y), v in X.items() if gg == g) for g in C4}
        null = []
        for _ in range(2000):
            Xs = {}
            for g, s in ser.items():
                n = len(s); k = int(rng.integers(3, n - 2)) if n > 6 else 0
                vals = [v for _, v in s]; vals = vals[k:] + vals[:k]
                Xs.update({(g, y): v for (y, _), v in zip(s, vals)})
            null.append(fit(Y, Xs)[0])
        null = np.array(null)
        p = float(np.mean(sign * null >= sign * b))
        res = "tukee" if sign * b > 0 and p < 0.05 else "kumoaa" if sign * b <= 0 else "ei-ratkea"
        span = (min(r[1] for r in rows), max(r[1] for r in rows))
        return res, {"beta10": round(b * 10, 3), "p": round(p, 3), "n": len(rows), "years": list(span),
                     "doseRange": {g: [round(min(v for (gg, _), v in X.items() if gg == g), 1), round(max(v for (gg, _), v in X.items() if gg == g), 1)] for g in C4}}
    r1, d1 = test(Y1, D1, +1); r2, d2 = test(Y2, D2, -1)
    def ser(X):
        return {g: [[y, round(v, 2)] for (gg, y), v in sorted(X.items()) if gg == g] for g in C4}
    d1.update({"cells": n1, "shift": shift, "dose": ser(D1), "outcome": ser(Y1)}); d2.update({"cells": n2, "dose": ser(D2), "outcome": ser(Y2)})
    f = lambda x: f"{x:+.2f}"
    return {"tests": [
        {"id": "nrr-ltu", "design": "annos", "result": r1, "date": today,
         "summary": f"Kun nettokorvausaste (TaxBEN, {n1} mallisolun keskiarvo) nousee 10 %-yksikköä, pitkäaikaistyöttömien osuus työttömistä muuttuu seuraavana vuonna {f(d1['beta10'])} %-yks. (maan ja vuoden vaikutukset vakioitu, {d1['n']} maa-vuotta {d1['years'][0]}–{d1['years'][1]}; kehämäinen siirto p = {d1['p']:.3f}).",
         "detail": d1},
        {"id": "ptr-flow", "design": "annos", "result": r2, "date": today,
         "summary": f"Kun työhön siirtymisen efektiivinen veroaste nousee 10 %-yksikköä, työttömistä seuraavalla neljänneksellä työllistyvien osuus muuttuu {f(d2['beta10'])} %-yks. ({d2['n']} maa-vuotta {d2['years'][0]}–{d2['years'][1]}; p = {d2['p']:.3f}).",
         "detail": d2}], "predictions": []}



def h99(prev=None):
    """H99: CHES-talousakseli (lrecon) ja arvoakseli (galtan) hallituksen sijaintina (docs/naytto-rekisteri.md, 2.12.2026)."""
    import glob
    import pandas as pd
    fc = sorted(glob.glob(os.path.join(os.environ.get("CPDS_EXTRACT", os.path.join(ROOT, "scan-data", "cpds")), "*.xlsx")))
    fp = sorted(glob.glob(os.path.join(os.environ.get("PARLGOV_EXTRACT", os.path.join(ROOT, "scan-data", "parlgov")), "*.xlsx")))
    fh = sorted(glob.glob(os.path.join(os.environ.get("CHES_EXTRACT", os.path.join(ROOT, "scan-data", "ches")), "*1999-2024*.csv")))
    if not fc or not fp or not fh:
        print("H99: CPDS-, ParlGov- tai CHES-aineistoa ei löydy, käytetään aiempaa tulosta"); return prev
    today = str(date.today())
    ches = pd.read_csv(fh[0], encoding="latin-1")
    AX = ("lrecon", "galtan", "lrgen")
    PP = {}
    for pid, g in ches.groupby("party_id"):
        g = g.sort_values("year")
        for a in AX:
            s = g[["year", a]].dropna()
            if len(s):
                PP[(int(pid), a)] = (s["year"].to_numpy(float), s[a].to_numpy(float))
    def ppos(pid, a, y):
        t = PP.get((pid, a))
        return None if t is None else float(np.interp(y, t[0], t[1]))
    par = pd.read_excel(fp[0], sheet_name="party")[["party_id", "chess"]]
    cab = pd.read_excel(fp[0], sheet_name="cabinet"); cab["start_date"] = pd.to_datetime(cab["start_date"])
    cab = cab[cab["cabinet_party"] == 1].merge(par, on="party_id", how="left")
    cp = pd.read_excel(fc[0]); cp = cp[(cp["year"] >= 1995) & (cp["year"] <= 2024)].copy()
    cabs = {}
    for (cc, cid), g in cab.groupby(["country_name_short", "cabinet_id"]):
        g = g.dropna(subset=["seats"])
        if g["seats"].sum() > 0:
            cabs.setdefault(cc, []).append((g["start_date"].iloc[0], [(int(r.chess) if pd.notna(r.chess) else None, float(r.seats)) for r in g.itertuples()]))
    POS = {}
    for cc, lst in cabs.items():
        lst.sort(key=lambda x: x[0])
        for y in range(1999, 2025):
            acc = {a: [] for a in AX}; cov = []
            for i, (st, parties) in enumerate(lst):
                en = lst[i + 1][0] if i + 1 < len(lst) else pd.Timestamp("2025-01-01")
                days = (min(en, pd.Timestamp(f"{y + 1}-01-01")) - max(st, pd.Timestamp(f"{y}-01-01"))).days
                if days <= 0:
                    continue
                tot = sum(s for _, s in parties)
                for a in AX:
                    got = [(s, ppos(c, a, y)) for c, s in parties if c is not None and ppos(c, a, y) is not None]
                    if got and sum(s for s, _ in got) > 0:
                        acc[a].append((days, sum(s * p for s, p in got) / sum(s for s, _ in got), sum(s for s, _ in got) / tot))
            for a in AX:
                if acc[a]:
                    dd = sum(d for d, _, _ in acc[a]); cv = sum(d * c for d, _, c in acc[a]) / dd
                    if cv >= 0.75 and dd >= 300:
                        POS[(cc, y, a)] = sum(d * p for d, p, _ in acc[a]) / dd
    OUT_ = [("realgdpgr", "BKT:n reaalikasvu, % vuodessa", "flow", 0.5), ("unemp", "Työttömyysasteen muutos, %-yks.", "chg", 1.0),
            ("empratio", "Työllisyysasteen muutos, %-yks.", "chg", 1.0), ("debt", "Julkisen velan muutos, % BKT", "chg", 5.0),
            ("pbal", "Perusjäämä, % BKT", "flow", 1.0), ("inflation", "Inflaatio, %", "flow", 1.0),
            ("postfisc_gini", "Tuloerojen (Gini) muutos, pistettä", "chg", 1.0), ("socexp_t_pmp", "Sosiaalimenojen muutos, % BKT", "chg", 1.0)]
    for v, *_ in OUT_:
        cp[v] = pd.to_numeric(cp[v], errors="coerce")
    G = {c: g.set_index("year") for c, g in cp.groupby("iso")}
    rng = np.random.default_rng(99)
    def panel(v, kind, axes):
        rows = []
        for c, g in G.items():
            for w in range(6):
                y0 = 2000 + 4 * w; ys = list(range(y0, y0 + 4)); end, pend = ys[-1], y0 - 1
                xs = {}
                for a in axes:
                    vals = [POS[(c, y, a)] for y in ys if (c, y, a) in POS]
                    if len(vals) >= 3:
                        xs[a] = float(np.mean(vals))
                if len(xs) < len(axes) or pd.isna(g[v].get(pend, np.nan)):
                    continue
                if kind == "flow":
                    vals = g[v].reindex(ys).dropna()
                    if len(vals) < 3:
                        continue
                    y = float(vals.mean())
                else:
                    if pd.isna(g[v].get(end, np.nan)):
                        continue
                    y = float(g[v][end] - g[v][pend])
                rows.append({"c": c, "w": w, **xs, "y": y, "lag": float(g[v][pend])})
        return pd.DataFrame(rows)
    def fitb(P, cols, fe):
        X = pd.concat([P[cols]] + [pd.get_dummies(P[f], drop_first=True, dtype=float) for f in fe], axis=1).to_numpy(float)
        X = np.column_stack([np.ones(len(P)), X])
        return float(np.linalg.lstsq(X, P["y"].to_numpy(float), rcond=None)[0][1])
    def est(P, cols, reps=1000):
        b = fitb(P, cols, ["c", "w"]) * -3.0; cs = P["c"].unique(); groups = {c: P[P["c"] == c] for c in cs}; bs = []
        for _ in range(reps):
            pick = rng.choice(cs, len(cs))
            Q = pd.concat([groups[c].assign(c=f"{c}_{i}") for i, c in enumerate(pick)], ignore_index=True)
            try:
                bs.append(fitb(Q, cols, ["c", "w"]) * -3.0)
            except Exception:
                pass
        bs = np.array(bs)
        return b, [float(np.percentile(bs, 5)), float(np.percentile(bs, 95))], float(min(1.0, 2 * min(np.mean(bs <= 0), np.mean(bs >= 0))))
    def judge(res):
        ps = [r["p"] for r in res]; order = np.argsort(ps); q = [0.0] * len(ps); pv = 1.0
        for rank_, i in reversed(list(enumerate(order, 1))):
            pv = min(pv, ps[i] * len(ps) / rank_); q[i] = pv
        for r, qq in zip(res, q):
            r["q"] = qq; r["clear"] = bool(qq < 0.1 and abs(r["effect"]) >= r["thr"]); r["ciExcl0"] = bool(r["ci"][0] > 0 or r["ci"][1] < 0)
        n = sum(r["clear"] for r in res)
        return ("tukee" if n >= 2 else "kumoaa" if not any(r["ciExcl0"] for r in res) else "ei-ratkea"), n
    def run(cols, axes):
        res = []
        for v, lab, kind, thr in OUT_:
            P = panel(v, kind, axes)
            e, ci, p = est(P, cols + ["lag"])
            res.append({"var": v, "label": lab, "thr": thr, "effect": e, "ci": ci, "p": p, "n": len(P), "countries": int(P["c"].nunique())})
        return res
    R1 = run(["lrecon"], ("lrecon", "galtan", "lrgen")); t1, n1 = judge(R1)
    R2 = run(["lrecon", "galtan"], ("lrecon", "galtan", "lrgen")); t2, n2 = judge(R2)
    R3 = run(["lrgen"], ("lrecon", "galtan", "lrgen")); _, n3 = judge(R3)
    t3 = "tukee" if n1 >= 2 and n3 < n1 else "kumoaa" if n1 <= n3 else "ei-ratkea"
    nordic = {cc: {a: [[y, round(POS[(cc, y, a)], 2)] for y in range(1999, 2025) if (cc, y, a) in POS] for a in AX} for cc in ("FIN", "SWE", "DNK")}
    f2 = lambda x: f"{x:+.2f}"
    lines = lambda R: "; ".join(f"{r['label']}: {f2(r['effect'])} (90 % väli {f2(r['ci'][0])} … {f2(r['ci'][1])}, q = {r['q']:.2f})" for r in R)
    det = lambda R: [{k: (round(v, 3) if isinstance(v, float) else ([round(x, 2) for x in v] if k == "ci" else v)) for k, v in r.items()} for r in R]
    nc = R1[0]["countries"]
    return {"tests": [
        {"id": "talous", "design": "tasmallisyys", "result": t1, "date": today,
         "summary": f"Neljän vuoden jaksot 2000–2023, {nc} maata, hallituksen talouspoliittinen sijainti (CHES lrecon); vasemmalla (3,5) ja oikealla (6,5) olevan hallituksen ero: {lines(R1)}. Selviä vaikutuksia: {n1}.",
         "detail": {"results": det(R1), "nordic": nordic}},
        {"id": "molemmat", "design": "toisto", "result": t2, "date": today,
         "summary": f"Talous- ja arvoakseli samassa mallissa, talousakselin vaikutus: {lines(R2)}. Selviä vaikutuksia: {n2}.",
         "detail": {"results": det(R2)}},
        {"id": "peittaako", "design": "tasmallisyys", "result": t3, "date": today,
         "summary": f"Yleinen vasemmisto–oikeisto-akseli (CHES lrgen) samassa otoksessa: {lines(R3)}. Selviä vaikutuksia: talousakseli {n1}, yleinen akseli {n3}.",
         "detail": {"results": det(R3), "clearEcon": n1, "clearGeneral": n3}},
    ], "predictions": []}



def main():
    _, t = px("synt/12dt.px", [("contentscode", ["tfr"]), ("timeperiod_y", "*")])
    fi_tfr = {int(k[0]): v for k, v in t.items()}
    out = {"built": str(date.today()), "hypotheses": {"h1": h1(turso_nordic(), fi_tfr), "h1e": h1e(fi_tfr), "h1f": h1f(fi_tfr), "h1g": h1g(fi_tfr), "h2": h2(), "h3": h3(), "h4": h4(), "h5": h5(), "h6": h6(), "h7": h7()}}
    out["hypotheses"]["h8"], out["hypotheses"]["h9"] = h8_h9()
    out["hypotheses"]["h10"] = h10()
    out["hypotheses"]["h11"] = h11()
    out["hypotheses"]["h12"] = h12()
    out["hypotheses"]["h13"] = h13()
    out["hypotheses"]["h14"] = h14()
    out["hypotheses"]["h15"] = h15()
    out["hypotheses"]["h16"] = h16()
    out["hypotheses"]["h17"] = h17()
    out["hypotheses"]["h18"] = h18()
    out["hypotheses"]["h19"] = h19()
    out["hypotheses"]["h20"] = h20()
    out["hypotheses"]["h21"] = h21()
    out["hypotheses"]["h22"] = h22()
    out["hypotheses"]["h23"] = h23()
    out["hypotheses"]["h24"] = h24()
    out["hypotheses"]["h24b"] = out["hypotheses"]["h24"].pop("kesto")
    out["hypotheses"]["h24c"] = out["hypotheses"]["h24"].pop("kierre")
    out["hypotheses"]["h24d"] = out["hypotheses"]["h24"].pop("reaali")
    out["hypotheses"]["h24e"] = h24e()
    out["hypotheses"]["h24f"] = h24f()
    out["hypotheses"]["h25"], out["hypotheses"]["h25b"] = h25()
    out["hypotheses"]["h25c"], out["hypotheses"]["h25d"] = h25cd()
    (out["hypotheses"]["h26"], out["hypotheses"]["h26b"], out["hypotheses"]["h26c"],
     out["hypotheses"]["h26d"], out["hypotheses"]["h26e"]) = h26()
    out["hypotheses"]["h27"], out["hypotheses"]["h27b"] = h27()
    out["hypotheses"]["h28"], out["hypotheses"]["h28b"] = h28()
    out["hypotheses"]["h29"], out["hypotheses"]["h29b"], out["hypotheses"]["h29c"] = h29()
    out["hypotheses"]["h30"], out["hypotheses"]["h30b"], out["hypotheses"]["h30c"] = h30()
    out["hypotheses"]["h31"], out["hypotheses"]["h31b"], out["hypotheses"]["h31c"] = h31()
    out["hypotheses"]["h32"] = h32()
    out["hypotheses"]["h33"], out["hypotheses"]["h33b"] = h33(out["hypotheses"]["h32"])
    out["hypotheses"]["h34"] = h34(out["hypotheses"]["h33"])
    out["hypotheses"]["h35"] = h35()
    out["hypotheses"]["h36"], out["hypotheses"]["h36b"], out["hypotheses"]["h36c"] = h36()
    out["hypotheses"]["h37"], out["hypotheses"]["h37b"] = h37()
    out["hypotheses"]["h38"], out["hypotheses"]["h38b"], out["hypotheses"]["h38c"] = h38()
    out["hypotheses"]["h39"], out["hypotheses"]["h39b"], out["hypotheses"]["h39c"] = h39()
    out["hypotheses"]["h40"] = h40()
    out["hypotheses"]["h41"] = h41()
    out["hypotheses"]["h42"], out["hypotheses"]["h42b"], out["hypotheses"]["h42c"] = h42()
    out["hypotheses"]["h43"], out["hypotheses"]["h43b"], out["hypotheses"]["h43c"] = h43()
    out["hypotheses"]["h44"], out["hypotheses"]["h44b"] = h44(out["hypotheses"]["h43"])
    out["hypotheses"]["h45"], out["hypotheses"]["h45b"] = h45(out["hypotheses"]["h44"])
    out["hypotheses"]["h46"] = h46()
    out["hypotheses"]["h47"], out["hypotheses"]["h47b"] = h47(out["hypotheses"]["h46"])
    out["hypotheses"]["h48"] = h48()
    out["hypotheses"]["h49"] = h49()
    out["hypotheses"]["h50"], out["hypotheses"]["h51"], out["hypotheses"]["h52"] = h50_52()
    out["hypotheses"]["h53"], out["hypotheses"]["h54"], out["hypotheses"]["h55"] = h53_55()
    out["hypotheses"]["h56"], out["hypotheses"]["h57"] = h56_57()
    out["hypotheses"]["h58"], out["hypotheses"]["h59"] = h58_59()
    out["hypotheses"]["h60"], out["hypotheses"]["h61"] = h60_61()
    out["hypotheses"]["h62"], out["hypotheses"]["h62b"] = h62()
    out["hypotheses"]["h63"], out["hypotheses"]["h63b"] = h63()
    out["hypotheses"]["h64"], out["hypotheses"]["h65"] = h64_65()
    out["hypotheses"]["h66"], out["hypotheses"]["h67"] = h66_67()
    out["hypotheses"]["h68"], out["hypotheses"]["h68b"] = h68()
    out["hypotheses"]["h69"] = h69()
    out["hypotheses"]["h70"], out["hypotheses"]["h70b"], out["hypotheses"]["h70c"] = h70()
    out["hypotheses"]["h71"], out["hypotheses"]["h72"], out["hypotheses"]["h73"], out["hypotheses"]["h74"], out["hypotheses"]["h74b"] = h71_74()
    out["hypotheses"]["h75"] = h75()
    out["hypotheses"]["h76"], out["hypotheses"]["h76b"] = h76()
    out["hypotheses"]["h77"], out["hypotheses"]["h77b"], out["hypotheses"]["h77c"] = h77()
    out["hypotheses"]["h78"], out["hypotheses"]["h78b"], out["hypotheses"]["h78c"] = h78()
    out["hypotheses"]["h79"] = h79()
    out["hypotheses"]["h80"], out["hypotheses"]["h81"], out["hypotheses"]["h82"], out["hypotheses"]["h83"], out["hypotheses"]["h84"] = h80_84()
    out["hypotheses"]["h85"] = h85()
    out["hypotheses"]["h86"] = h86()
    out["hypotheses"]["h87"], out["hypotheses"]["h87b"] = h87()
    out["hypotheses"]["h88"] = h88()
    out["hypotheses"]["h89"] = h89()
    out["hypotheses"]["h89b"] = h89b()
    out["hypotheses"]["h90"] = h90()
    out["hypotheses"]["h91"] = h91(json.load(open(OUT))["hypotheses"].get("h91") if os.path.exists(OUT) else None)
    _old = json.load(open(OUT))["hypotheses"] if os.path.exists(OUT) else {}
    out["hypotheses"]["h92"], out["hypotheses"]["h92b"] = h92((_old.get("h92"), _old.get("h92b")))
    out["hypotheses"]["h93"] = h93(_old.get("h93"))
    out["hypotheses"]["h94"] = h94(_old.get("h94"))
    out["hypotheses"]["h95"] = h95(_old.get("h95"))
    out["hypotheses"]["h96"] = h96(_old.get("h96"))
    out["hypotheses"]["h96b"] = h96b(_old.get("h96b"))
    out["hypotheses"]["h97"] = h97()
    out["hypotheses"]["h98"] = h98(_old.get("h98"))
    out["hypotheses"]["h99"] = h99(_old.get("h99"))
    out["hypotheses"]["h1"]["fiTfrLast"] = [max(fi_tfr), fi_tfr[max(fi_tfr)]]
    # Kerran kirjattua ennustetta ei lasketa uudelleen: piste, väli ja kirjauspäivä säilyvät.
    # Toteutunut arvo täytetään vasta, kun virallinen luku on julkaistu.
    if os.path.exists(OUT):
        old = json.load(open(OUT))
        for hk, h in out["hypotheses"].items():
            prev = {p["id"]: p for p in old.get("hypotheses", {}).get(hk, {}).get("predictions", [])}
            kept = []
            for p in h["predictions"]:
                q = dict(prev.get(p["id"], p))
                if q.get("actual") is None and q["year"] in fi_tfr and "tfr" in q["id"]:
                    q["actual"] = fi_tfr[q["year"]]
                # Lukittu väli pysyy; vain toteutunut arvo otetaan uudesta laskennasta.
                if q.get("actual") is None and p.get("actual") is not None:
                    q["actual"] = p["actual"]
                kept.append(q)
            kept += [q for pid, q in prev.items() if pid not in {p["id"] for p in h["predictions"]}]
            h["predictions"] = kept
    # Suomalainen lukuasu teksteihin: desimaalipilkku ja miinusmerkki.
    fi = lambda t: re.sub(r"(?<![\w])-(?=\d)", "−", re.sub(r"(?<=\d)\.(?=\d)", ",", t))
    for h in out["hypotheses"].values():
        for t in h["tests"] + [h[k] for k in ("expectations", "temporary", "firstborn", "firstbornCohorts") if k in h]:
            t["summary"] = fi(t["summary"])
        for p in h["predictions"]:
            p["basis"] = fi(p["basis"])
    json.dump(out, open(OUT, "w"), ensure_ascii=False, separators=(",", ":"))
    for k, h in out["hypotheses"].items():
        print(k)
        for x in h["tests"]:
            print("  ", x["id"], x["result"], "|", x["summary"])
        for p in h["predictions"]:
            print("   ennuste", p["year"], p["point"], [p["lo"], p["hi"]], p["basis"])
    print("ilman Suomea", out["hypotheses"]["h1"]["tests"][0]["detail"]["others"], "TFR viimeisin", out["hypotheses"]["h1"]["fiTfrLast"])
    print("odotukset", json.dumps({k: v for k, v in out["hypotheses"]["h1"]["expectations"].items() if k != "detail"}, ensure_ascii=False))
    e = out["hypotheses"]["h1"]["expectations"]["detail"]
    print("  maittain", e["countries"], "pitkä", e["confidenceLong"], e["confidenceYears"])
    tm = out["hypotheses"]["h1"]["temporary"]
    print("maaraaikaisuus", tm["result"], tm["summary"]); print("  osittais", tm["detail"]["partial"], "maittain", tm["detail"]["countries"])
    fb = out["hypotheses"]["h1"]["firstborn"]
    print("esikoiset", fb["result"], fb["summary"], "tarkistus", fb["detail"]["check"]); print("  maittain", fb["detail"]["countries"])
    fc = out["hypotheses"]["h1"]["firstbornCohorts"]
    print("esikoisika", fc["result"], fc["summary"]); print("  by40", {k: fc["detail"]["by40"][k] for k in ("r", "p", "n", "per5")})
    print("  rows", [(r["born"], r["exposure"], round(r["outcome"], 3)) for r in fc["detail"]["rows"]])
    print("  rows40", [(r["born"], round(r["outcome"], 3)) for r in fc["detail"]["by40"]["rows"]])
    e6 = out["hypotheses"]["h6"]
    for t in e6["tests"]: print("h6", t["id"], t["result"], "|", t["summary"])
    d4 = e6["tests"][3]["detail"]; print("  ilman 2004", d4["without2004"], "myynti", d4["sales"]); print("  reaalihinta", d4["realPrice"])
    d5 = e6["tests"][4]["detail"]; print("  hinta", d5["priceChange"]); print("  kuolleisuus t+1", d5["nextMortChange"])
    print("  extra", e6["extra"])
    for t in out["hypotheses"]["h7"]["tests"]: print("h7", t["id"], t["result"], "|", t["summary"])
    for t in out["hypotheses"]["h11"]["tests"]: print("h11", t["id"], t["result"], "|", t["summary"])
    print("  tarkistukset", out["hypotheses"]["h11"]["tests"][0]["detail"]["checks"])
    for t in out["hypotheses"]["h10"]["tests"]: print("h10", t["id"], t["result"], "|", t["summary"])
    x10 = out["hypotheses"]["h10"]["extra"]; print("  extra", {k: (v if k != "students18" else {kk: vv for kk, vv in v.items() if kk != "series"}) for k, v in x10.items()})
    print("  sarja18", [x for x in out["hypotheses"]["h10"]["tests"][0]["detail"]["series"] if x[0] >= 2008])
    print("  sarja21", [x for x in out["hypotheses"]["h10"]["tests"][1]["detail"]["series"] if x[0] >= 2008])
    for hk in ("h8", "h9"):
        for t in out["hypotheses"][hk]["tests"]:
            print(hk, t["id"], t["result"], "|", t["summary"]); print("   ", t["detail"].get("countries", ""))
    d7 = out["hypotheses"]["h7"]["tests"][1]["detail"]; print("  miehet", d7["men"], "naiset", d7["women"]); print("  sarja", [x for x in d7["series"] if x[0] <= 2005])
    for t in out["hypotheses"]["h18"]["tests"]: print("h18", t["id"], t["result"], "|", t["summary"])
    for t in out["hypotheses"]["h17"]["tests"]: print("h17", t["id"], t["result"], "|", t["summary"])
    for t in out["hypotheses"]["h16"]["tests"]: print("h16", t["id"], t["result"], "|", t["summary"]); print("   ", [x for x in t["detail"]["series"] if x[0] <= 1940])
    for t in out["hypotheses"]["h15"]["tests"]: print("h15", t["id"], t["result"], "|", t["summary"]); print("   ", {k: v for k, v in t["detail"].items() if k != "diff"})
    for t in out["hypotheses"]["h14"]["tests"]: print("h14", t["id"], t["result"], "|", t["summary"])
    print("  h14 extra", out["hypotheses"]["h14"]["extra"], [x for x in out["hypotheses"]["h14"]["tests"][0]["detail"]["series"] if 1980 <= x[0] <= 1996])
    for t in out["hypotheses"]["h13"]["tests"]: print("h13", t["id"], t["result"], "|", t["summary"])
    for t in out["hypotheses"]["h12"]["tests"]: print("h12", t["id"], t["result"], "|", t["summary"]); print("   ", t["detail"].get("countries", ""))
    for hk, tid in (("h1", "annos"), ("h1e", "annos"), ("h1g", "annos"), ("h7", "annos")):
        t = next(x for x in out["hypotheses"][hk]["tests"] if x["id"] == tid)
        print("TARKISTUS", hk, t["result"], "|", t["detail"].get("checks"))
    print("malli", out["hypotheses"]["h1"]["model"])
    print("toisto maittain", json.dumps(out["hypotheses"]["h1"]["tests"][0]["detail"]["countries"]))
    print("miehet maittain", json.dumps(out["hypotheses"]["h1"]["tests"][2]["detail"]["menCountries"]))


if __name__ == "__main__":
    main()
