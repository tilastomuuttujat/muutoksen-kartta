"""Tilastomaasto v0.5: kokoonpanokorjaus, laatuluokat ja rivijärjestys.

Säännöt: docs/tilastomaasto-v05.md (lukittu ennen ajoa).
Syöte:  public/maasto-v04/dataset.bin (havainnot ja sarjakohtaiset pinnat sellaisinaan)
        scripts/maasto-v05/laatu.json (vividin laaturekisterin ote)
Tulos:  public/maasto-v05/dataset.bin (gzip JSON, v0.4:n rakenne + kentät v05)
        src/data/maasto-v05-yhteenveto.json (testien ja dokumentin luvut)

Ajo: python3 scripts/maasto-v05/build.py  (numpy)
"""

from __future__ import annotations

import gzip
import json
import statistics as st
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "public/maasto-v04/dataset.bin"
LAATU = ROOT / "scripts/maasto-v05/laatu.json"
AUDIT = ROOT / "scripts/maasto-v05/laatu-auditointi.json"  # docs/turso-auditointi.md
OUT = ROOT / "public/maasto-v05/dataset.bin"
SUMMARY = ROOT / "src/data/maasto-v05-yhteenveto.json"

MIN_YEAR, MAX_YEAR = 1850, 2025
ERAS = [(1850, 1913), (1914, 1949), (1950, 1989), (1990, 2025)]
PANEL_SHARE = 0.8
METRIC_CELL = [4, 5, 6, 7]  # change_z, trend_z, baseline_1990, baseline_2008
BASELINE = {2: 1990, 3: 2008}
MIN_OVERLAP = 15
FILTERS = ["kaikki", "ab", "skanneri"]
COMPOSITIONS = ["kaikki", "vakio"]
BAD_STATUS = {"held", "missing", "duplicate_coordinate"}


def r6(x):
    return None if x is None else round(float(x), 6)


# ---------- laatu ----------

def quality(row, ledger, observations, audit=None):
    """Palauttaa (luokka, havaintolaji, skannerikelpoinen, luokan lähde)."""
    rec = ledger.get(row["key"])
    if not rec and audit and row["key"] in audit:
        a = audit[row["key"]]
        return a["readiness"], a["hl"], a["sk"], "auditointi"
    if rec:
        grade = rec["readiness"][0]
        kinds = set(rec["kinds"])
        if "projection" in kinds:
            kind = "sis. ennusteita"
        elif "estimate" in kinds:
            kind = "sis. arvioita"
        elif kinds == {"observed"}:
            kind = "havainto"
        else:
            kind = "tuntematon"
    else:
        grade = "-"
        kinds = set()
        for c in row["cells"].values():
            o = observations.get(str(c[0])) if c[0] is not None else None
            if o and o[1]:
                kinds.add(o[1])
        if not kinds:
            kind = "tuntematon"
        elif kinds == {"observed"}:
            kind = "havainto"
        elif kinds <= {"observed", "derived"}:
            kind = "johdettu"
        else:
            kind = "tuntematon"
    return grade, kind, grade == "A" and kind == "havainto", ("vivid" if rec else "-")


def passes(row, f):
    if f == "kaikki":
        return True
    if f == "ab":
        return row["q"] in ("A", "B")
    return row["sk"]


# ---------- ruudut ----------

def value(row, year, m):
    c = row["cells"].get(str(year))
    if not c:
        return None
    return c[METRIC_CELL[m]]


def tiles_for(step, cut_eras):
    out = []
    if not cut_eras:
        y = MIN_YEAR
        while y <= MAX_YEAR:
            out.append((y, min(MAX_YEAR, y + step - 1)))
            y += step
        return out
    for a, b in ERAS:
        y = a
        while y <= b:
            end = min(b, (y // step) * step + step - 1)
            out.append((y, end))
            y = end + 1
    return out


def era_of(year):
    for a, b in ERAS:
        if a <= year <= b:
            return (a, b)
    raise ValueError(year)


def in_panel(row, era, m):
    a, b = era
    if m in BASELINE:
        a = max(a, BASELINE[m])
        if a > b:
            return False
    years = b - a + 1
    have = sum(1 for y in range(a, b + 1) if value(row, y, m) is not None)
    return have >= PANEL_SHARE * years


def metric_stats(rows, start, end, m, panel):
    per = []
    for r in rows:
        if panel is not None and r["id"] not in panel[(era_of(start), m)]:
            continue
        v = [value(r, y, m) for y in range(start, end + 1)]
        v = [x for x in v if x is not None]
        if v:
            per.append(st.median(v))
    if not per:
        return {"median": None, "mad": None, "n": 0, "minimum": None, "maximum": None}
    med = st.median(per)
    return {
        "median": r6(med),
        "mad": r6(st.median([abs(x - med) for x in per])),
        "n": len(per),
        "minimum": r6(min(per)),
        "maximum": r6(max(per)),
    }


def coverage(rows, start, end):
    numeric = possible = 0
    for r in rows:
        for y in range(max(start, r["first"]), min(end, r["last"]) + 1):
            possible += 1
            c = r["cells"].get(str(y))
            if c and c[1] is not None and c[8] not in BAD_STATUS:
                numeric += 1
    return {"numeric": numeric, "possible_active": possible}


def build_tiles(groups, step, cut, panel):
    out = []
    for gid, extra, rows in groups:
        tiles = []
        for a, b in tiles_for(step, cut):
            tiles.append(
                {
                    "start": a,
                    "end": b,
                    "metrics": [metric_stats(rows, a, b, m, panel) for m in range(4)],
                    "coverage": coverage(rows, a, b),
                }
            )
        out.append({"id": gid, **extra, "series_count": len(rows), "tiles": tiles})
    return out


# ---------- järjestys ----------

def order_theme(rows):
    """Keskiarvokytkentä 1 − r:llä; deterministinen lehtijärjestys."""
    rows = sorted(rows, key=lambda r: (r["title"], r["id"]))
    n = len(rows)
    years = list(range(MIN_YEAR, MAX_YEAR + 1))
    X = np.full((n, len(years)), np.nan)
    for i, r in enumerate(rows):
        for j, y in enumerate(years):
            v = value(r, y, 0)
            if v is not None:
                X[i, j] = max(-4.0, min(4.0, v))
    D = np.ones((n, n))
    linked = np.zeros(n, dtype=bool)
    for i in range(n):
        D[i, i] = 0.0
        for j in range(i + 1, n):
            mask = ~np.isnan(X[i]) & ~np.isnan(X[j])
            if mask.sum() < MIN_OVERLAP:
                continue
            a, b = X[i, mask], X[j, mask]
            if a.std() == 0 or b.std() == 0:
                continue
            r = float(np.corrcoef(a, b)[0, 1])
            D[i, j] = D[j, i] = 1.0 - r
            linked[i] = linked[j] = True
    core = [i for i in range(n) if linked[i]]
    rest = [i for i in range(n) if not linked[i]]
    clusters = {i: [i] for i in core}
    size = {i: 1 for i in core}
    dist = {(i, j): D[i, j] for i in core for j in core if i < j}
    alive = set(core)

    def key(c):
        f = clusters[c][0]
        return (rows[f]["title"], rows[f]["id"])

    while len(alive) > 1:
        (i, j), _ = min(dist.items(), key=lambda kv: (kv[1], kv[0]))
        first, second = (i, j) if key(i) <= key(j) else (j, i)
        clusters[i] = clusters[first] + clusters[second]
        for k in alive:
            if k in (i, j):
                continue
            dik = dist[(min(i, k), max(i, k))]
            djk = dist[(min(j, k), max(j, k))]
            dist[(min(i, k), max(i, k))] = (size[i] * dik + size[j] * djk) / (size[i] + size[j])
        size[i] += size[j]
        alive.discard(j)
        for k in list(dist):
            if j in k:
                del dist[k]
        del clusters[j]
    order = clusters[next(iter(alive))] if alive else []
    return [rows[i]["id"] for i in order + rest], len(core)


# ---------- pääohjelma ----------

def main():
    D = json.loads(gzip.open(SRC).read())
    ledger_doc = json.loads(LAATU.read_text())
    ledger = ledger_doc["sarjat"]
    audit = json.loads(AUDIT.read_text())["sarjat"] if AUDIT.exists() else {}
    units = {
        x["key"]: x["unit"]
        for x in json.loads((ROOT / "src/data/perinto-turso.json").read_text())["series"]
        if x.get("unit")
    }
    obs = D["observations"]
    selected = set(D["selected"])

    for r in D["rows"]:
        r["q"], r["hl"], r["sk"], r["qsrc"] = quality(r, ledger, obs, audit)
        if r["source"] == "turso-export" and not r.get("unit") and r["key"] in units:
            r["unit"] = units[r["key"]]
        if r["qsrc"] == "auditointi":
            a = audit[r["key"]]
            r["audit"] = {k: a[k] for k in ("aikaperuste", "lahdeluokka", "kaksoiskappale", "liput")}

    sel_rows = [r for r in D["rows"] if r["id"] in selected]
    domains = [x["id"] for x in D["l0"]]
    themes = [(x["id"], x["domain"]) for x in D["l1"]]

    panel = {}
    for era in ERAS:
        for m in range(4):
            panel[(era, m)] = {r["id"] for r in sel_rows if in_panel(r, era, m)}

    variants = {}
    for f in FILTERS:
        rows_f = [r for r in sel_rows if passes(r, f)]
        for comp in COMPOSITIONS:
            pan = panel if comp == "vakio" else None
            cut = comp == "vakio"
            l0 = build_tiles(
                [(d, {}, [r for r in rows_f if r["domain"] == d]) for d in domains], 10, cut, pan
            )
            l1 = build_tiles(
                [
                    (t, {"domain": d}, [r for r in rows_f if r["theme"] == t and r["domain"] == d])
                    for t, d in themes
                ],
                5,
                cut,
                pan,
            )
            variants[f + "|" + comp] = {"l0": l0, "l1": l1}

    # järjestys teemoittain (kaikki rivit, myös lähdevariantit)
    by_theme = {}
    for r in D["rows"]:
        by_theme.setdefault((r["domain"], r["theme"]), []).append(r)
    clustered = 0
    pos = {}
    for k in sorted(by_theme):
        ids, nc = order_theme(by_theme[k])
        clustered += nc
        for i, rid in enumerate(ids):
            pos[rid] = i
    for r in D["rows"]:
        r["ord"] = pos[r["id"]]

    # tarkistus: kaikki|kaikki toistaa v0.4:n mediaanit
    ref = {x["id"]: x for x in D["l0"]}
    mism = 0
    for g in variants["kaikki|kaikki"]["l0"]:
        for t_new, t_old in zip(g["tiles"], ref[g["id"]]["tiles"]):
            for m in range(4):
                if t_new["metrics"][m] != t_old["metrics"][m]:
                    mism += 1
    if mism:
        raise SystemExit(f"v0.4:n ruudut eivät toistu: {mism} eroa")

    # kokoonpanovaikutus (trendipoikkeama, suodatin kaikki)
    effect = {}
    a_l0 = {g["id"]: g for g in variants["kaikki|kaikki"]["l0"]}
    for g in variants["kaikki|vakio"]["l0"]:
        old = {(t["start"], t["end"]): t for t in a_l0[g["id"]]["tiles"]}
        diffs, low = [], 0
        for t in g["tiles"]:
            o = old.get((t["start"], t["end"]))
            mn, mo = t["metrics"][1], (o["metrics"][1] if o else None)
            if mo and mn["n"] >= 3 and mo["n"] >= 3:
                diffs.append(abs(mn["median"] - mo["median"]))
            if 0 < mn["n"] < 3 or (mn["n"] == 0 and mo and mo["n"] > 0):
                low += 1
        effect[g["id"]] = {
            "vertailtuja_ruutuja": len(diffs),
            "keskim_itseisero": r6(sum(diffs) / len(diffs)) if diffs else None,
            "suurin_itseisero": r6(max(diffs)) if diffs else None,
            "harvat_tai_poistuneet": low,
        }

    def count(rows, key):
        out = {}
        for r in rows:
            out[r[key]] = out.get(r[key], 0) + 1
        return dict(sorted(out.items()))

    panel_sizes = {
        f"{a}-{b}": {str(m): len(panel[((a, b), m)]) for m in range(4)} for a, b in ERAS
    }
    reliability = {"0-2": 0, "3-4": 0, "5-9": 0, "10+": 0}
    for g in variants["kaikki|kaikki"]["l0"]:
        for t in g["tiles"]:
            n = t["metrics"][1]["n"]
            reliability["0-2" if n < 3 else "3-4" if n < 5 else "5-9" if n < 10 else "10+"] += 1

    summary = {
        "laatu_lahde_commit": ledger_doc["commit"],
        "valitut_sarjat": len(sel_rows),
        "laatuluokat": count(sel_rows, "q"),
        "havaintolajit": count(sel_rows, "hl"),
        "suodattimet": {f: sum(passes(r, f) for r in sel_rows) for f in FILTERS},
        "skannerikelpoiset_lahteittain": count([r for r in sel_rows if r["sk"]], "source"),
        "ilman_luokitusta_lahteittain": count([r for r in sel_rows if r["q"] == "-"], "source"),
        "luokan_lahde": count(sel_rows, "qsrc"),
        "vakiojoukot": panel_sizes,
        "l0_ruudut_trendipoikkeama_n": reliability,
        "kokoonpanovaikutus_l0_trendipoikkeama": effect,
        "jarjestys": {"teemoja": len(by_theme), "klusteroituja_riveja": clustered, "riveja": len(D["rows"])},
    }

    D["v05"] = {
        "versio": "0.5",
        "eras": ERAS,
        "panel_share": PANEL_SHARE,
        "variants": variants,
        "summary": summary,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    raw = json.dumps(D, ensure_ascii=False, separators=(",", ":")).encode()
    with open(OUT, "wb") as fh:
        with gzip.GzipFile(fileobj=fh, mode="wb", mtime=0, compresslevel=9) as gz:
            gz.write(raw)
    SUMMARY.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps(summary, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
