"""Tapahtumakaistan otos Tursosta (docs/tapahtumakaista.md). Vain luku.

Käyttö: python3 scripts/tapahtumakaista/build.py  → src/data/tapahtumat.json
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "scripts", "skannauskoe"))
from fetch import t  # noqa: E402

ALKU, LOPPU = 1870, 2024
VOIMAAN = ["statutory_commencement", "general_commencement", "commencement",
           "actual_commencement", "implementation_commencement"]
ANNETTU = ["issued", "issued_gregorian", "publication"]


def rivit(sql):
    (c, r), = t.q(sql)
    return [dict(zip(c, x)) for x in r]


tap = rivit("""SELECT e.event_key, e.statute_id, e.event_type, e.event_year, e.event_date, e.date_precision,
  e.interpretation, coalesce(s.title, c.title) AS nimi
FROM lakikartta__historical_legal_events e
LEFT JOIN (SELECT statute_id, max(official_title) AS title FROM lakikartta__historical_statute_snapshots GROUP BY 1) s
  ON s.statute_id = e.statute_id
LEFT JOIN lakikartta__statute_catalog c ON c.id = e.statute_id""")

saadokset = {}
for e in tap:
    saadokset.setdefault(e["statute_id"], []).append(e)

lait = []
for sid, es in sorted(saadokset.items()):
    def varhaisin(tyypit):
        xs = [e for e in es if e["event_type"] in tyypit and e["event_year"]]
        return min(xs, key=lambda e: (int(e["event_year"]), e["event_date"] or "")) if xs else None
    e = varhaisin(VOIMAAN)
    laji = "voimaan"
    if e is None:
        e, laji = varhaisin(ANNETTU), "annettu"
    if e is None:
        continue
    v = int(e["event_year"])
    if not ALKU <= v <= LOPPU:
        continue
    lait.append({
        "id": sid,
        "vuosi": v,
        "pvm": e["event_date"] if e["date_precision"] == "day" else None,
        "laji": laji,
        "tyyppi": e["event_type"],
        "nimi": (e["nimi"] or sid).strip().rstrip("."),
        "huom": (e["interpretation"] or "").strip(),
    })
lait.sort(key=lambda x: (x["vuosi"], x["pvm"] or "", x["id"]))

paatokset = []
for r in rivit("SELECT id, title, year, outcome, evidence, raw FROM selitysatlas__decisions"):
    raw = json.loads(r["raw"] or "{}")
    paatokset.append({"id": r["id"], "vuosi": int(r["year"]), "laji": "päätös", "nimi": r["title"],
                      "kuvaus": raw.get("summary") or "", "naytto": r["evidence"], "tulos": r["outcome"]})
for r in rivit("SELECT id, title, year, scope, evidence, raw FROM selitysatlas__exogenous_events"):
    raw = json.loads(r["raw"] or "{}")
    paatokset.append({"id": r["id"], "vuosi": int(r["year"]), "laji": "ulkoinen", "nimi": r["title"],
                      "kuvaus": raw.get("description") or "", "naytto": r["evidence"], "tulos": None})
paatokset.sort(key=lambda x: (x["vuosi"], x["id"]))

hallitukset = [{"nro": int(r["government_number"]), "nimi": r["display_name"], "alku": r["start_date"],
                "loppu": r["end_date"]}
               for r in rivit("SELECT government_number, display_name, start_date, end_date FROM lakikartta__ministerial_governments")]
hallitukset.sort(key=lambda x: x["alku"])
for a, b in zip(hallitukset, hallitukset[1:]):
    if a["loppu"] is None:
        a["loppu"] = b["alku"]

out = {
    "kuvaus": "docs/tapahtumakaista.md",
    "lahde": "Turso: lakikartta__historical_legal_events, lakikartta__historical_statute_snapshots, "
             "lakikartta__statute_catalog, lakikartta__ministerial_governments, selitysatlas__decisions, "
             "selitysatlas__exogenous_events",
    "lait": lait,
    "paatokset": paatokset,
    "hallitukset": hallitukset,
}
p = os.path.join(ROOT, "src", "data", "tapahtumat.json")
with open(p, "w") as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
    f.write("\n")
print("lait", len(lait), "päätökset", len(paatokset), "hallitukset", len(hallitukset))
