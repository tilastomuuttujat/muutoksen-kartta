"""H100: tarkistusotos (20 %, vähintään 15 tavoitetta) käyttäjän tarkistettavaksi.

Otos poimitaan ennen testien laskemista. Siemen on kiinteä (100), jotta otos on toistettavissa.
Tulos: docs/h100-tarkistusotos.md
"""
import csv, math, random
from pathlib import Path

HERE = Path(__file__).parent
ROOT = HERE.parents[2]
SEED = 100

goals = list(csv.DictReader(open(HERE / "goals.tsv"), delimiter="\t"))
coding = {r["id"]: r for r in csv.DictReader(open(HERE / "coding.tsv"), delimiter="\t")}
n = max(15, math.ceil(0.2 * len(goals)))
rng = random.Random(SEED)
sample = sorted(rng.sample(goals, n), key=lambda g: (g["budget"], g["id"]))

def val(v):
    return {"1": "+1", "-1": "−1", "0": "0", "": "–"}[v]

out = [
    "# H100 tarkistusotos",
    "",
    f"Satunnaisotos {n}/{len(goals)} tavoitetta (20 %, siemen {SEED}), poimittu ennen testien laskemista.",
    "Tarkista jokaisesta (1) onko tavoite poimittu lähteestä oikein ja (2) onko arvo oikein.",
    "A = VM:n talousarvioehdotus, B = hallituksen talousarvioesitys. Reaktiiviset tavoitteet ja",
    "vuosi 2016 ovat vain B:ssä. Arvo: +1 tavoitteen suuntaan, 0 ei muutosta, −1 vastaan.",
    "",
]
for i, g in enumerate(sample, 1):
    c = coding[g["id"]]
    out += [
        f"## {i}. {g['id']} · {g['org']} · budjetti {g['budget']}",
        "",
        f"**Tavoite:** {g['goal']}  ",
        f"**Tyyppi:** {g['kind']}, {g['topic']}{' · reaktiivinen (vain B)' if g['reactive'] == 'kyllä' else ''}  ",
        f"**Lähde:** {g['source']}",
        "",
        f"- **A = {val(c['A'])}** — {c['note_A'] or '(ei A-arvoa)'}",
        f"- **B = {val(c['B'])}** — {c['note_B']}",
        "",
    ]
(ROOT / "docs" / "h100-tarkistusotos.md").write_text("\n".join(out))
print(n, [g["id"] for g in sample])
