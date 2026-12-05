"""Liikkumavara (/liikkumavara): mitä tuloista jää asumisen jälkeen, ja keille.

Tilastokeskus, tulonjakotilasto (StatFin tjt), kaikki keskiarvot kulutusyksikköä kohden, tuet mukana:
  152w  tuloviidennekset: tulot ja tulot asumiskustannusten jälkeen, asumiskustannukset yli 40 % tuloista (henkilöt)
  12g4  pienituloiset ja muut hallintasuhteen mukaan
  12g9  elinvaihe vuokra-asunnoissa
  12ci  sosioekonominen asema (vain tulot)
  15bu  perusturvan varassa olevat 2010– (määrä ja tulot)
  khi/11xt  kuluttajahintaindeksi 2010=100 (reaalitulot)
Tulos: src/data/liikkumavara.json. Euroa vuodessa; sivu jakaa kahdellatoista.
"""
import itertools, json, os, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
API = "https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/tjt/"
YEAR = "2024"
INC = "Käytettävissä olevat rahatulot kulutusyksikköä kohti, keskiarvo"
AFTER = "Käytettävissä olevat rahatulot asumiskustannusten jälkeen kulutusyksikköä kohti, keskiarvo"
PERSONS = "Henkilöitä perusjoukossa"
OVER40 = "Henkilöt (%),  asumiskustannusten tulo-osuus (netto) yli 40 %"


def get(url, body=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)


def query(table, sel, api=API):
    """sel: muuttujan koodi -> lista tekstejä (puuttuva = kaikki). Palauttaa {(teksti, ...): arvo}."""
    meta = get(api + table + ".px")
    q = []
    for v in meta["variables"]:
        want = sel.get(v["code"])
        vals = v["values"] if want is None else [c for c, t in zip(v["values"], v["valueTexts"]) if t in want]
        if want is not None and len(vals) != len(want):
            raise SystemExit(f"{table}: {v['code']} ei löytynyt kaikkia: {want}")
        q.append({"code": v["code"], "selection": {"filter": "item", "values": vals}})
    d = get(api + table + ".px", {"query": q, "response": {"format": "json-stat2"}})
    cats = [list(d["dimension"][k]["category"]["label"].values()) for k in d["id"]]
    return d["id"], dict(zip(itertools.product(*cats), d["value"]))


def pick(rows, *keys):
    hit = [v for k, v in rows.items() if all(x in k for x in keys)]
    if len(hit) != 1:
        raise SystemExit(f"ei yksiselitteinen: {keys} -> {hit}")
    return hit[0]


def main():
    _, q = query("152w", {"timeperiod_y": [YEAR], "contentscode": [PERSONS, INC, AFTER, OVER40]})
    quint = []
    for name, label in [("I (pienituloisimmat 20 %)", "I"), ("II", "II"), ("III", "III"), ("IV", "IV"), ("V (suurituloisimmat 20 %)", "V"), ("Yhteensä", "kaikki")]:
        quint.append({"id": label, "persons": pick(q, name, PERSONS), "income": pick(q, name, INC), "after": pick(q, name, AFTER), "over40": pick(q, name, OVER40)})

    _, g4 = query("12g4", {"timeperiod_y": [YEAR], "hallintasuhde_3_20120501": ["Vuokra-asunto", "Oma asunto"], "pienituloisuus_2_20131220": ["Pienituloiset"], "contentscode": [PERSONS, INC, AFTER]})
    _, g9 = query("12g9", {"timeperiod_y": [YEAR], "hallintasuhde_3_20120501": ["Vuokra-asunto"],
                           "elinvaihe_5_20200201": ["1.1 Yhden hengen taloudet, ikä alle 35 vuotta", "1.3 Yhden hengen taloudet, ikä yli 64 vuotta", "3.2 Yhden huoltajan taloudet"],
                           "contentscode": [PERSONS, INC, AFTER]})
    groups = [
        {"id": "pienituloiset-vuokra", "label": "Pienituloiset vuokralla", "src": "12g4", "rows": g4, "keys": ("Vuokra-asunto",)},
        {"id": "pienituloiset-oma", "label": "Pienituloiset omistusasunnossa", "src": "12g4", "rows": g4, "keys": ("Oma asunto",)},
        {"id": "nuori-yksin-vuokra", "label": "Alle 35-vuotias yksin vuokralla", "src": "12g9", "rows": g9, "keys": ("1.1 Yhden hengen taloudet, ikä alle 35 vuotta",)},
        {"id": "vanha-yksin-vuokra", "label": "Yli 64-vuotias yksin vuokralla", "src": "12g9", "rows": g9, "keys": ("1.3 Yhden hengen taloudet, ikä yli 64 vuotta",)},
        {"id": "yksinhuoltaja-vuokra", "label": "Yksinhuoltaja vuokralla", "src": "12g9", "rows": g9, "keys": ("3.2 Yhden huoltajan taloudet",)},
    ]
    measured = [{"id": g["id"], "label": g["label"], "src": g["src"], "persons": pick(g["rows"], *g["keys"], PERSONS),
                 "income": pick(g["rows"], *g["keys"], INC), "after": pick(g["rows"], *g["keys"], AFTER)} for g in groups]

    ci_inc = "Käytettävissä oleva rahatulo kulutusyksikköä kohden, keskiarvo"
    socio_names = [("3 Opiskelijat", "Opiskelijat"), ("5 Työttömät", "Työttömät"), ("4.5 Eläkkeellä olevat työntekijät", "Eläkkeellä olevat työntekijät"),
                   ("2.3 Työntekijät", "Työntekijät"), ("2.2 Alemmat toimihenkilöt", "Alemmat toimihenkilöt"), ("1 Yrittäjät ja maatalousyrittäjät", "Yrittäjät"),
                   ("2.1 Ylemmät toimihenkilöt", "Ylemmät toimihenkilöt")]
    _, ci = query("12ci", {"timeperiod_y": [YEAR], "sosioekon_asema_4_20200214": [n for n, _ in socio_names], "contentscode": ["Kotitalouksien lukumäärä", ci_inc]})
    socio = [{"label": lab, "households": pick(ci, n, "Kotitalouksien lukumäärä"), "income": pick(ci, n, ci_inc)} for n, lab in socio_names]

    _, bu = query("15bu", {"ikaryhma_10_20180101": ["Yhteensä"], "sukupuoli_9_20180101": ["Yhteensä"], "tulonsaajaryhma_10_20241201": ["Koko asuntoväestö"],
                           "tulonsaajaryhma_3_20110101": ["Kokonaan perusturvan varassa", "Pitkittyneesti perusturvan varassa"],
                           "contentscode": ["Asuntoväestö, henkilöä", "Käytettävissä oleva rahatulo kulutusyksikköä kohden, keskiarvo"]})
    years = sorted({k[-1] for k in bu})
    basic = {key: [{"year": int(y), "persons": pick(bu, name, "Asuntoväestö, henkilöä", y),
                    "income": pick(bu, name, "Käytettävissä oleva rahatulo kulutusyksikköä kohden, keskiarvo", y)} for y in years]
             for key, name in [("full", "Kokonaan perusturvan varassa"), ("long", "Pitkittyneesti perusturvan varassa")]}

    _, khi = query("11xt", {"timeperiod_y": years, "indeksisarja_1_20160101": ["KHI 2010=100"]}, API.replace("/tjt/", "/khi/"))
    cpi = {int(y): pick(khi, y) for y in years}

    out = {"year": int(YEAR), "source": "Tilastokeskus, tulonjakotilasto: StatFin 152w, 12g4, 12g9, 12ci, 15bu", "unit": "euroa vuodessa kulutusyksikköä kohden",
           "quintiles": quint, "measured": measured, "socio": socio, "basic": basic, "cpi2010": cpi}
    with open(os.path.join(ROOT, "src", "data", "liikkumavara.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(json.dumps(out, ensure_ascii=False)[:1500])


if __name__ == "__main__":
    main()
