"""Lukijapolkujen julkaisut (/polku/...): maakuntatason sarjat Tilastokeskuksesta.

- 115d: korkea-asteen tutkinnon suorittaneiden osuus 18–64-vuotiaista maakunnittain 1987–
- 11ra: väkiluku maakunnittain 1990–
- 115x: työllisyys- ja työttömyysaste (18–64) maakunnittain 1987–
Tulos: src/data/lukijapolut.json. Muut sarjat luetaan sivuston aineistoista.
"""
import json, os, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
API = "https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/"
MK = ["SSS"] + [f"MK{n:02d}" for n in (1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19)]  # Ahvenanmaa pois


def px(table, query):
    q = {"query": [{"code": c, "selection": {"filter": "item", "values": v}} for c, v in query.items()], "response": {"format": "json-stat2"}}
    req = urllib.request.Request(API + table, data=json.dumps(q).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        d = json.load(r)
    ids, size = d["id"], d["size"]
    cats = [list(d["dimension"][i]["category"]["index"]) for i in ids]
    labels = {i: d["dimension"][i]["category"]["label"] for i in ids}
    out = {}
    for pos, v in enumerate(d["value"]):
        p, idx = pos, []
        for s in reversed(size):
            idx.append(p % s); p //= s
        idx.reverse()
        out[tuple(cats[j][idx[j]] for j in range(len(ids)))] = v
    return ids, out, labels


def meta(table):
    with urllib.request.urlopen(API + table, timeout=60) as r:
        return {v["code"]: v for v in json.load(r)["variables"]}


def main():
    res = {"regions": {}}
    m = meta("tyokay/115d.px"); area = next(c for c in m if c.startswith("alue"))
    names = dict(zip(m[area]["values"], m[area]["valueTexts"]))
    res["regions"] = {k: names[k].replace(k + " ", "").replace("KOKO MAA", "Koko maa") for k in MK}
    ids, d, _ = px("tyokay/115d.px", {area: MK, "paaasial_toimin_3_20180101": ["SSS"], "koulutusaste_17_20180101": ["SSS", "5_6", "7_8"],
                                      "sukupuoli_9_20180101": ["SSS"], "ikaryhma_10_20180101": ["18-64"]})
    ia, ik, iy = ids.index(area), ids.index("koulutusaste_17_20180101"), ids.index("timeperiod_y")
    tert = {}
    for key, v in d.items():
        tert.setdefault(key[ia], {}).setdefault(int(key[iy]), {})[key[ik]] = v
    res["tertiary"] = {a: [[y, round(100 * (x["5_6"] + x["7_8"]) / x["SSS"], 2)] for y, x in sorted(s.items()) if x.get("SSS")] for a, s in tert.items()}

    m = meta("vaerak/11ra.px"); area = next(c for c in m if c.startswith("alue"))
    ids, d, _ = px("vaerak/11ra.px", {area: MK, "contentscode": ["vaerak-vaesto"]})
    ia, iy = ids.index(area), ids.index("timeperiod_y")
    pop = {}
    for key, v in d.items():
        if v is not None:
            pop.setdefault(key[ia], {})[int(key[iy])] = v
    res["population"] = {a: sorted(s.items()) for a, s in pop.items()}

    m = meta("tyokay/115x.px"); area = next(c for c in m if c.startswith("alue"))
    ids, d, _ = px("tyokay/115x.px", {area: MK, "contentscode": ["tyokay-tyollisyysaste", "tyokay-tyottomyysaste"]})
    ia, iy, ic = ids.index(area), ids.index("timeperiod_y"), ids.index("contentscode")
    emp = {}
    for key, v in d.items():
        if v is not None:
            emp.setdefault(key[ic], {}).setdefault(key[ia], {})[int(key[iy])] = v
    res["employment"] = {a: sorted(s.items()) for a, s in emp["tyokay-tyollisyysaste"].items()}
    res["unemployment"] = {a: sorted(s.items()) for a, s in emp["tyokay-tyottomyysaste"].items()}
    res["source"] = "Tilastokeskus, StatFin 115d, 11ra ja 115x"
    with open(os.path.join(ROOT, "src", "data", "lukijapolut.json"), "w", encoding="utf-8") as f:
        json.dump(res, f, ensure_ascii=False, separators=(",", ":"))
    for k in ("tertiary", "population", "employment"):
        s = res[k]["SSS"]; print(k, s[0], s[-1], len(res[k]))


if __name__ == "__main__":
    main()
