"""Kenellä on varaa lähteä? (/varaa-lahtea): muuttoliikkeen pitkät sarjat Tilastokeskuksesta.

StatFin 11ad (Väestönmuutokset ja väkiluku 1749–): maahanmuutto, maastamuutto, kuntien välinen
muutto ja väkiluku vuodesta 1945. Tulos: src/data/varaa-lahtea.json.
Asuntojen hinnat (13mx) ja kaupungistuminen luetaan sivulla jo olevista aineistoista.
"""
import json, os, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
URL = "https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/muutl/11ad.px"
CODES = {"muutl-vm41": "in", "muutl-vm42": "out", "muutl-vm43_tilv": "internal", "muutl-vaesto": "pop"}


def main():
    q = {"query": [{"code": "contentscode", "selection": {"filter": "item", "values": list(CODES)}}],
         "response": {"format": "json-stat2"}}
    req = urllib.request.Request(URL, data=json.dumps(q).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        d = json.load(r)
    yd, cd = d["id"]
    years = list(d["dimension"][yd]["category"]["index"])
    codes = list(d["dimension"][cd]["category"]["index"])
    v, n = d["value"], len(codes)
    rows = []
    for i, y in enumerate(years):
        if int(y) < 1945:
            continue
        row = {"year": int(y)}
        for j, c in enumerate(codes):
            row[CODES[c]] = v[i * n + j]
        if all(row[k] is not None for k in CODES.values()):
            rows.append(row)
    out = {"source": "Tilastokeskus, StatFin 11ad (Väestönmuutokset ja väkiluku)", "updated": d.get("updated"), "rows": rows}
    with open(os.path.join(ROOT, "src", "data", "varaa-lahtea.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(len(rows), rows[0], rows[-1])


if __name__ == "__main__":
    main()
