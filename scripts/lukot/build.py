"""Lukkojen ajoitus taaksepäin (docs/lukot.md). Säännöt on kirjattu ennen laskentaa.

Hakee seitsemän lukon mittarit (Eurostat, Gapminder/Maailmanpankki), tallentaa raakahaut
välimuistiin $LUKOT_EXTRACT (oletus scan-data/lukot/, gitignored) ja kirjoittaa tulokset
src/data/lukot.json-tiedostoon.
"""
import csv, io, json, os, sys, urllib.request
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE = os.environ.get("LUKOT_EXTRACT", os.path.join(ROOT, "scan-data", "lukot"))
OUT = os.path.join(ROOT, "src", "data", "lukot.json")
C4 = ["FI", "SE", "DK", "NO"]
ISO3 = {"fin": "FI", "swe": "SE", "dnk": "DK", "nor": "NO"}
MIN_LOCK = 10
EUROSTAT = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"


def fetch(name, url):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, name)
    if not os.path.exists(path):
        with urllib.request.urlopen(url, timeout=180) as r:
            data = r.read()
        with open(path, "wb") as f:
            f.write(data)
    with open(path, "rb") as f:
        return f.read()


def eurostat(name, dataset, params, keep):
    """{geo: {vuosi: arvo}} rivistä, jonka muut ulottuvuudet täyttävät keep-ehdot."""
    geos = "&".join(f"geo={c}" for c in C4)
    d = json.loads(fetch(name + ".json", f"{EUROSTAT}{dataset}?{geos}&{params}&format=JSON&lang=en"))
    ids, size = d["id"], d["size"]
    cats = [{v: k for k, v in d["dimension"][i]["category"]["index"].items()} for i in ids]
    out = {}
    for pos, v in d["value"].items():
        p, idx = int(pos), []
        for s_ in reversed(size):
            idx.append(p % s_); p //= s_
        idx.reverse()
        k = {ids[j]: cats[j][idx[j]] for j in range(len(ids))}
        if all(k.get(a) == b for a, b in keep.items()):
            out.setdefault(k["geo"], {})[int(k["time"][:4])] = float(v)
    return out


def series():
    S = {}
    raw = fetch("urban.csv", "https://raw.githubusercontent.com/open-numbers/ddf--gapminder--systema_globalis/master/"
                "countries-etc-datapoints/ddf--datapoints--urban_population_percent_of_total--by--geo--time.csv").decode()
    urb = {}
    for row in csv.DictReader(io.StringIO(raw)):
        if row["geo"] in ISO3:
            urb.setdefault(ISO3[row["geo"]], {})[int(row["time"])] = float(row["urban_population_percent_of_total"])
    S["maa"] = urb
    S["elake"] = eurostat("gov_old_age", "gov_10a_exp", "cofog99=GF1002&sector=S13&na_item=TE&unit=PC_GDP", {})
    cc = eurostat("childcare", "ilc_caindformal", "age=Y_LT3&duration=H0&unit=PC", {})
    S["perhe"] = {c: {y: round(100 - v, 3) for y, v in s.items()} for c, s in cc.items()}
    S["koulutus"] = eurostat("tertiary", "edat_lfse_03", "sex=T&age=Y25-34&isced11=ED5-8&unit=PC", {})
    S["asuminen"] = eurostat("owners", "ilc_lvho02", "tenure=OWN&unit=PC", {"rskpovth": "TOTAL", "hhcomp": "TOTAL"})
    q = {qu: eurostat(f"unmet_{qu}", "hlth_silc_08", f"reason=TXP_TFAR_WLIST&quant_inc={qu}&sex=T&age=Y_GE16&unit=PC", {})
         for qu in ("QU1", "QU5")}
    S["terveys"] = {c: {y: round(q["QU1"][c][y] - q["QU5"][c][y], 3) for y in q["QU1"].get(c, {})
                        if y in q["QU5"].get(c, {}) and y >= 2009} for c in C4}
    S["rahoitus"] = eurostat("hh_debt", "tipspd22", "unit=PC_GDP&sector=S14_S15&finpos=LIAB&co_nco=CO", {})
    return {k: {c: dict(sorted(v.items())) for c, v in s.items() if v} for k, s in S.items()}


SPEC = {  # kaari: (mittari, lähde, puoli)
    "maa": ("Kaupunkiväestön osuus, %", "Gapminder Systema Globalis (Maailmanpankki)", "alempana"),
    "elake": ("Vanhuusmenot, % BKT:sta", "Eurostat gov_10a_exp (GF1002)", "ylempänä"),
    "perhe": ("Alle 3-vuotiaat varhaiskasvatuksessa, %", "Eurostat ilc_caindformal", "alempana"),
    "koulutus": ("Korkea-asteen tutkinto 25–34-vuotiailla, %", "Eurostat edat_lfse_03", "alempana"),
    "asuminen": ("Omistusasujien osuus väestöstä, %", "Eurostat ilc_lvho02", "ylempänä"),
    "terveys": ("Hoitoa saamatta, alin miinus ylin tuloviidennes, %-yks.", "Eurostat hlth_silc_08", "ylempänä"),
    "rahoitus": ("Kotitalouksien velka, % BKT:sta", "Eurostat tipspd22", "ylempänä"),
}


def signed(v, others, side):
    """Etäisyys käytävän reunaan: positiivinen = ulkopuolella kirjatulla puolella."""
    return min(others) - v if side == "alempana" else v - max(others)


def analyse(S, who, side):
    """Kirjatut säännöt yhdelle maalle suhteessa muihin (who vastaan muut neljästä)."""
    years = sorted(y for y in S.get(who, {}) if sum(1 for c in C4 if c != who and y in S.get(c, {})) >= 2)
    if not years:
        return None
    d = {y: signed(S[who][y], [S[c][y] for c in C4 if c != who and y in S.get(c, {})], side) for y in years}
    out = [d[y] > 0 for y in years]
    first = next((years[i] for i, o in enumerate(out) if o), None)
    # Loppuun ulottuva jakso; yksittäinen sisävuosi kahden ulkovuoden välissä ei katkaise.
    run_start, i = None, len(years) - 1
    if out[i]:
        while i >= 0:
            if out[i]:
                run_start = i; i -= 1
            elif i > 0 and out[i - 1] and years[i + 1] - years[i - 1] == 2:
                i -= 1
            else:
                break
    length = years[-1] - years[run_start] + 1 if run_start is not None else 0
    return {"years": years, "dist": d, "out": out, "first": first, "runStart": years[run_start] if run_start is not None else None,
            "runLength": length}


def classify(a):
    if a["first"] is None:
        return "ei vinoumaa"
    if not a["out"][-1]:
        return "ei lukkoa nyt"
    if a["runLength"] < MIN_LOCK:
        return "vinouma, ei lukkoa"
    return "lukko jo mittauksen alussa" if a["runStart"] == a["years"][0] else "lukko"


def depth(a):
    ys = [y for y in a["years"] if y >= a["runStart"]]
    if len(ys) < 3:
        return None, None
    x = np.array(ys, float); v = np.array([a["dist"][y] for y in ys])
    slope = np.polyfit(x, v, 1)[0]
    rel = slope * (ys[-1] - ys[0]) / v.mean()
    return float(rel), "syvenee" if rel > 0.25 else "kapenee" if rel < -0.25 else "pysyy"


def main():
    import re
    src = open(os.path.join(ROOT, "src", "lib", "paatokset.ts"), encoding="utf-8").read()
    phases = {}
    for m in re.finditer(r'id: "(\w+)", title:.*?phases: \[(.*?)\]', src, re.S):
        phases[m.group(1)] = [(int(y), k) for y, k in re.findall(r'year: (\d+),[^}]*?kind: "(\w+)"', m.group(2))]
    S = series()
    res = {}
    for arc, (label, source, side) in SPEC.items():
        s = S[arc]
        a = analyse(s, "FI", side)
        status = classify(a)
        rel, trend = depth(a) if status.startswith("lukko") else (None, None)
        placebo = []
        for c in ("SE", "DK", "NO"):
            for sd in ("alempana", "ylempänä"):
                b = analyse(s, c, sd)
                if b:
                    placebo.append({"country": c, "side": sd, "runLength": b["runLength"], "runStart": b["runStart"]})
        maxp = max((p["runLength"] for p in placebo), default=0)
        dec = [y for y, k in phases[arc] if k == "paatos"]
        edit = next((y for y, k in phases[arc] if k == "lukko"), None)
        start = a["years"][0]
        lock = a["runStart"] if status.startswith("lukko") else None
        res[arc] = {
            "label": label, "source": source, "side": side,
            "countries": [c for c in C4 if c in s], "from": start, "to": a["years"][-1],
            "status": status, "vinoumaStart": a["first"], "vinoumaAtStart": a["first"] == start,
            "lockStart": lock, "runLength": a["runLength"],
            "depthChange": None if rel is None else round(rel, 3), "depth": trend,
            "lastDistance": round(a["dist"][a["years"][-1]], 2),
            "placeboMax": maxp, "placebo": placebo,
            "exceptional": status.startswith("lukko") and a["runLength"] > maxp,
            "decisionYears": dec,
            "order": "ei arvioitavissa" if start > max(dec) else ("vinouma ennen päätöstä" if a["first"] is not None and a["first"] < min(dec) else "vinouma päätöksen jälkeen"),
            "editorialLock": edit, "diffToEditorial": None if lock is None or edit is None else lock - edit,
            "series": {c: [[y, round(v, 2)] for y, v in s[c].items()] for c in C4 if c in s},
        }
        print(f"{arc:9s} {status:28s} vinouma {a['first']} lukko {lock} pituus {a['runLength']} syvyys {trend} "
              f"plasebo-max {maxp} toim. {edit} ({start}–{a['years'][-1]})", file=sys.stderr)
    for arc in ("teollisuus", "jarjestot"):
        res[arc] = {"status": "ei testattu", "editorialLock": next((y for y, k in phases[arc] if k == "lukko"), None)}
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"rules": "docs/lukot.md", "minLock": MIN_LOCK, "arcs": res}, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
