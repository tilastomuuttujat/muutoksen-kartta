"""Poimii TTT-sivun pohjoismainen-peili-3-visuaalinen.html täydennysdatan peileihin 2 ja 3.

Säännöt: docs/pohjoismainen-peili-2.md (lisäys 17.12.2026). Lukuja ei muokata.

Käyttö:
  git -C <TTT-klooni> show <commit>:pohjoismainen-peili-3-visuaalinen.html > /tmp/vis.html
  python3 scripts/peili2/ttt-taydennys.py /tmp/vis.html <commit>
"""

import hashlib
import json
import sys
from pathlib import Path

ULOS = Path(__file__).resolve().parents[2] / "src/data/peili2-ttt.json"
KENTAT = {"id", "nimi", "yksikko", "teema", "lahde", "lisenssi", "laji", "huom", "muunnos", "rinnakkainen", "erillis", "d"}


def poimi(html: str, nimi: str) -> dict:
    alku = html.index(f"window.{nimi}=") + len(f"window.{nimi}=")
    loppu = html.index(";</script>", alku)
    return json.loads(html[alku:loppu])


def main() -> None:
    polku, commit = sys.argv[1], sys.argv[2]
    raaka = Path(polku).read_bytes()
    html = raaka.decode("utf-8")
    kult = poimi(html, "__KULT")
    vapaa = poimi(html, "__VAPAA")
    teemat = kult["teemat"]
    for s in kult["sarjat"]:
        assert set(s) == KENTAT, (s["id"], set(s) ^ KENTAT)
        assert s["teema"] in teemat, s["id"]
        assert s["muunnos"] in ("taso", "log", "kasvu10"), s["id"]
    assert len({s["id"] for s in kult["sarjat"]}) == len(kult["sarjat"])
    tap = [
        {k: t[k] for k in ("v", "maa", "laji", "t", "mk", "u", "sp")}
        for t in sorted(vapaa["tap"], key=lambda t: (t["v"], t["t"]))
    ]
    out = {
        "lahde": {
            "repo": "tilastomuuttujat/TTT",
            "tiedosto": "pohjoismainen-peili-3-visuaalinen.html",
            "commit": commit,
            "sha256": hashlib.sha256(raaka).hexdigest(),
        },
        "teemat": teemat,
        "min1": kult.get("min1", []),
        "sarjat": kult["sarjat"],
        "merkkipaalut": tap,
    }
    ULOS.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(teemat)} teemaa, {len(kult['sarjat'])} sarjaa, {len(tap)} merkkipaalua -> {ULOS}")


if __name__ == "__main__":
    main()
