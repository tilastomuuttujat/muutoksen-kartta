"""Turso-sarjojen auditointi (docs/turso-auditointi.md, lukittu ennen ajoa).

Syöte:  src/data/perinto-turso.json (metatiedot ja arvot)
        public/maasto-v04/dataset.bin (havainnot, valitut sarjat)
        scripts/maasto-v05/laatu.json (vividin luokat: vertailujoukko kaksoiskappaleille)
Tulos:  scripts/maasto-v05/laatu-auditointi.json

Ajo: python3 scripts/maasto-v05/auditoi.py  (numpy)
"""

from __future__ import annotations

import gzip
import json
import re
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
PERINTO = ROOT / "src/data/perinto-turso.json"
DATASET = ROOT / "public/maasto-v04/dataset.bin"
LAATU = ROOT / "scripts/maasto-v05/laatu.json"
OUT = ROOT / "scripts/maasto-v05/laatu-auditointi.json"

OFFICIAL = {"ec.europa.eu", "sotkanet.fi", "www.ruokavirasto.fi", "www.rikosseuraamus.fi"}
RESEARCH = {
    "www.doria.fi",
    "gmd-releases.s3.ap-southeast-2.amazonaws.com",
    "ourworldindata.org",
    "splash-db.eu",
}
ESTIMATE = re.compile(r"arvio|estimoi|mallinn|imputoi|ennust|projek|skenaar", re.I)
PRELIM = re.compile(r"ennakko|alustav", re.I)
COMPOSITION = re.compile(r"koostumus|kokoonpano", re.I)
DUP_R, MIN_CHANGES = 0.97, 15
RANK = {"A": 0, "B": 1, "C": 2, "D": 3}


def host_class(url: str) -> str:
    if not url.startswith("https://"):
        return "muu"
    host = re.sub(r"https://([^/]+).*", r"\1", url)
    if host == "stat.fi" or host.endswith(".stat.fi") or host in OFFICIAL:
        return "virallinen"
    if host in RESEARCH:
        return "tutkimus"
    return "muu"


def changes(row):
    vals = {}
    for y, c in row["cells"].items():
        if c[1] is not None and c[8] not in ("held", "missing", "duplicate_coordinate"):
            vals[int(y)] = float(c[1])
    pos = all(v > 0 for v in vals.values())
    out = {}
    for y in sorted(vals):
        if y - 1 in vals:
            a, b = vals[y - 1], vals[y]
            out[y] = (b / a - 1) if pos else (b - a)
    return out


def corr(a, b):
    ys = sorted(set(a) & set(b))
    if len(ys) < MIN_CHANGES:
        return None
    x = np.array([a[y] for y in ys])
    z = np.array([b[y] for y in ys])
    if x.std() == 0 or z.std() == 0:
        return None
    return float(np.corrcoef(x, z)[0, 1])


def main():
    P = {s["key"]: s for s in json.loads(PERINTO.read_text())["series"]}
    D = json.loads(gzip.open(DATASET).read())
    ledger = json.loads(LAATU.read_text())["sarjat"]
    sel = set(D["selected"])
    rows = [r for r in D["rows"] if r["id"] in sel]
    turso = sorted((r for r in rows if r["source"] == "turso-export"), key=lambda r: r["key"])

    # vividin kautta skannerikelpoiset (A ja pelkät havainnot) = vertailujoukko
    eligible = [
        (r["key"], changes(r))
        for r in rows
        if r["key"] in ledger
        and ledger[r["key"]]["readiness"].startswith("A")
        and ledger[r["key"]]["kinds"] == ["observed"]
    ]

    out = {}
    for r in turso:
        p = P[r["key"]]
        checks, flags = {}, []
        grade = "A"

        def worse(g):
            nonlocal grade
            if RANK[g] > RANK[grade]:
                grade = g

        # 1 arvojen eheys
        mism = 0
        for i, v in enumerate(p["values"]):
            if v is None:
                continue
            c = r["cells"].get(str(p["from"] + i))
            if not c or c[1] is None or abs(float(c[1]) - v) > 1e-6 * max(1.0, abs(v)):
                mism += 1
        checks["arvot_tasmaavat"] = mism == 0
        if mism:
            worse("D")
        # 2 metatiedot
        checks["metatiedot"] = bool(p.get("title")) and bool(p.get("unit")) and r["frequency"] == "annual"
        if not checks["metatiedot"]:
            worse("D")
        # 3 lähde
        srcs = p.get("sources") or []
        classes = [host_class(u) for u in srcs] or ["muu"]
        src = "muu" if "muu" in classes else "tutkimus" if "tutkimus" in classes else "virallinen"
        checks["lahde"] = src
        if src == "muu":
            worse("D")
        elif src == "tutkimus":
            worse("C")
        # 4 arvon laji
        text = (p.get("title") or "") + " " + (p.get("note") or "")
        if ESTIMATE.search(text):
            kind = "sis. arvioita"
            worse("C")
        elif PRELIM.search(text):
            kind = "sis. ennakkotietoja"
        else:
            kind = "havainto"
        # 5 kattavuus
        years = [p["from"] + i for i, v in enumerate(p["values"]) if v is not None]
        span = (max(years) - min(years) + 1) if years else 0
        checks["kattavuus"] = len(years) >= 10 and len(years) >= 0.8 * span
        if not checks["kattavuus"]:
            worse("B")
        # tiedoksi
        if any("Passiivi" in u for u in srcs):
            flags.append("arkistoitu taulu")
        if len(srcs) > 1:
            flags.append("useasta taulusta yhdistetty")
        if COMPOSITION.search(p.get("note") or ""):
            flags.append("koostumus muuttuu")

        basis = p.get("yearBasis") or "tuntematon"
        dup_of = None
        sk = grade == "A" and kind == "havainto" and basis == "calendar"
        if sk:
            ch = changes(r)
            for key, other in eligible:
                c = corr(ch, other)
                if c is not None and c > DUP_R:
                    dup_of = key
                    break
            if dup_of:
                sk = False
            else:
                eligible.append((r["key"], ch))
        out[r["key"]] = {
            "readiness": grade,
            "hl": kind,
            "aikaperuste": basis,
            "lahdeluokka": src,
            "kaksoiskappale": dup_of,
            "sk": sk,
            "liput": flags,
            "tarkistukset": checks,
        }

    def count(f):
        c = {}
        for v in out.values():
            k = f(v)
            c[k] = c.get(k, 0) + 1
        return dict(sorted(c.items()))

    summary = {
        "sarjoja": len(out),
        "luokat": count(lambda v: v["readiness"]),
        "havaintolajit": count(lambda v: v["hl"]),
        "lahdeluokat": count(lambda v: v["lahdeluokka"]),
        "aikaperusteet": count(lambda v: v["aikaperuste"]),
        "kaksoiskappaleita": sum(v["kaksoiskappale"] is not None for v in out.values()),
        "skannerikelpoisia": sum(v["sk"] for v in out.values()),
        "arvoja_tarkistettu": sum(sum(x is not None for x in P[k]["values"]) for k in out),
        "liput": count(lambda v: ",".join(v["liput"]) or "-"),
    }
    OUT.write_text(
        json.dumps({"yhteenveto": summary, "sarjat": out}, ensure_ascii=False, indent=0, sort_keys=True)
        + "\n"
    )
    print(json.dumps(summary, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
