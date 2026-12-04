"""H100: testit T1–T3 asetelmille A (VM:n ehdotus) ja B (hallituksen esitys) + kuvailevat osat.

Säännöt: docs/naytto-rekisteri.md, H100 ja sen muutos. Tulos: scripts/naytto/h100/results.json
"""
import csv, json, math, random
from pathlib import Path

HERE = Path(__file__).parent
SEED, REPS = 100, 2000
GOV = {"Sipilä": range(2016, 2020), "Rinne/Marin": range(2020, 2024), "Orpo": range(2024, 2027)}

goals = {g["id"]: g for g in csv.DictReader(open(HERE / "goals.tsv"), delimiter="\t")}
coding = {r["id"]: r for r in csv.DictReader(open(HERE / "coding.tsv"), delimiter="\t")}
pairs = list(csv.DictReader(open(HERE / "pairs.tsv"), delimiter="\t"))


def rows(setting):
    out = []
    for i, c in coding.items():
        v = c[setting]
        if v == "":
            continue
        e = c["euro_" + setting]
        out.append(dict(id=i, org=goals[i]["org"], year=int(goals[i]["budget"]), kind=goals[i]["kind"],
                        topic=goals[i]["topic"], reactive=goals[i]["reactive"] == "kyllä",
                        v=int(v), euro=float(e) if e not in ("",) else None))
    return out


def mean(xs):
    return sum(xs) / len(xs) if xs else float("nan")


def diff(rs):
    return mean([r["v"] for r in rs if r["org"] == "EK"]) - mean([r["v"] for r in rs if r["org"] == "SAK"])


def t1(rs, rng):
    years = sorted({r["year"] for r in rs})
    by = {y: [r for r in rs if r["year"] == y] for y in years}
    d = diff(rs)
    boots = []
    while len(boots) < REPS:
        s = [r for y in (rng.choice(years) for _ in years) for r in by[y]]
        if any(r["org"] == "EK" for r in s) and any(r["org"] == "SAK" for r in s):
            boots.append(diff(s))
    boots.sort()
    lo, hi = boots[int(0.05 * REPS)], boots[int(0.95 * REPS) - 1]
    verdict = "tukee" if d >= 0.2 and lo > 0 else "kumoaa" if d <= 0 else "ei ratkea"
    return dict(ek=mean([r["v"] for r in rs if r["org"] == "EK"]), sak=mean([r["v"] for r in rs if r["org"] == "SAK"]),
                n_ek=sum(r["org"] == "EK" for r in rs), n_sak=sum(r["org"] == "SAK" for r in rs),
                diff=d, ci90=[lo, hi], verdict=verdict)


def binom_p(k, n):  # yksisuuntainen P(X >= k), p = 1/2
    return sum(math.comb(n, i) for i in range(k, n + 1)) / 2 ** n


def t2(setting):
    res = []
    for p in pairs:
        a, b = coding[p["ek"]][setting], coding[p["sak"]][setting]
        if a == "" or b == "":
            res.append(dict(p, ek_v=None, sak_v=None, outcome="ei asetelmassa"))
            continue
        a, b = int(a), int(b)
        out = "EK" if a > b else "SAK" if b > a else "ratkeamaton"
        res.append(dict(p, ek_v=a, sak_v=b, outcome=out))
    k = sum(r["outcome"] == "EK" for r in res)
    n = sum(r["outcome"] in ("EK", "SAK") for r in res)
    share = k / n if n else float("nan")
    p = binom_p(k, n) if n else float("nan")
    verdict = "tukee" if n and share >= 2 / 3 and p < 0.05 else "kumoaa" if n and share <= 0.5 else "ei ratkea"
    return dict(pairs=res, k_ek=k, n_resolved=n, share=share, p=p, verdict=verdict)


def t3(rs):
    out = {}
    for g, yrs in GOV.items():
        s = [r for r in rs if r["year"] in yrs]
        out[g] = dict(diff=diff(s), n_ek=sum(r["org"] == "EK" for r in s), n_sak=sum(r["org"] == "SAK" for r in s))
    neg = sum(v["diff"] <= 0 for v in out.values())
    verdict = "tukee" if all(v["diff"] > 0 for v in out.values()) else "kumoaa" if neg >= 2 else "ei ratkea"
    return dict(by_government=out, verdict=verdict)


def describe(rs):
    d = {}
    for org in ("EK", "SAK"):
        s = [r for r in rs if r["org"] == org]
        d[org] = dict(
            mean=mean([r["v"] for r in s]),
            counts={str(k): sum(r["v"] == k for r in s) for k in (1, 0, -1)},
            by_kind={k: dict(n=len(x), mean=mean([r["v"] for r in x]), share_plus=mean([r["v"] == 1 for r in x]))
                     for k in ("muutos", "torjunta") for x in [[r for r in s if r["kind"] == k]]},
            by_topic={t: dict(n=len(x), mean=mean([r["v"] for r in x]))
                      for t in sorted({r["topic"] for r in s}) for x in [[r for r in s if r["topic"] == t]]},
            euro_realised=round(sum(r["euro"] for r in s if r["v"] == 1 and r["euro"] is not None), 1),
            euro_realised_n=sum(1 for r in s if r["v"] == 1 and r["euro"] is not None),
        )
    return d


def status(t1r, t2r, t3r):
    if t1r["verdict"] == "kumoaa":
        return "kumottu"
    if t1r["verdict"] == "tukee" and t2r["verdict"] == "tukee" and t3r["verdict"] != "kumoaa":
        return "tuettu"
    return "ehdokas"


res = {"seed": SEED, "reps": REPS, "settings": {}}
for s in ("A", "B"):
    rng = random.Random(SEED)
    rs = rows(s)
    r = dict(t1=t1(rs, rng), t2=t2(s), t3=t3(rs), describe=describe(rs),
             years=sorted({x["year"] for x in rs}))
    r["status_rule"] = status(r["t1"], r["t2"], r["t3"])
    res["settings"][s] = r
res["status"] = res["settings"]["A"]["status_rule"]
# A − B samoilla tavoitteilla (molemmissa koodatut)
both = [i for i, c in coding.items() if c["A"] != "" and c["B"] != ""]
res["a_minus_b"] = {org: dict(n=len(x), mean_A=mean([int(coding[i]["A"]) for i in x]), mean_B=mean([int(coding[i]["B"]) for i in x]),
                              changed=sum(coding[i]["A"] != coding[i]["B"] for i in x))
                    for org in ("EK", "SAK") for x in [[i for i in both if goals[i]["org"] == org]]}
res["reactive_removed_from_A"] = {org: sum(1 for g in goals.values() if g["org"] == org and g["reactive"] == "kyllä") for org in ("EK", "SAK")}
res["review"] = dict(sample=29, agree=29, share=1.0, seed=100)
json.dump(res, open(HERE / "results.json", "w"), ensure_ascii=False, indent=1)

for s in ("A", "B"):
    r = res["settings"][s]
    print(f"== {s} years {r['years'][0]}–{r['years'][-1]}")
    t = r["t1"]; print(f"T1 EK {t['ek']:.3f} (n {t['n_ek']}) SAK {t['sak']:.3f} (n {t['n_sak']}) diff {t['diff']:+.3f} CI90 [{t['ci90'][0]:+.3f}, {t['ci90'][1]:+.3f}] → {t['verdict']}")
    t = r["t2"]; print(f"T2 {t['k_ek']}/{t['n_resolved']} EK share {t['share']:.2f} p {t['p']:.3f} → {t['verdict']}")
    for p in t["pairs"]: print("   ", p["pair"], p["year"], p["ek_v"], p["sak_v"], p["outcome"])
    t = r["t3"]; print("T3", {k: (round(v['diff'], 3), v['n_ek'], v['n_sak']) for k, v in t["by_government"].items()}, "→", t["verdict"])
    print("status rule:", r["status_rule"])
    for org, d in r["describe"].items():
        print(f"  {org} mean {d['mean']:+.3f} counts {d['counts']} kind {{{', '.join(f'{k}: n{v['n']} m{v['mean']:+.2f} +{v['share_plus']:.2f}' for k, v in d['by_kind'].items())}}} euro+1 {d['euro_realised']} ({d['euro_realised_n']})")
        print("     topics", {k: (v['n'], round(v['mean'], 2)) for k, v in d['by_topic'].items()})
print("A-B", res["a_minus_b"]); print("reactive", res["reactive_removed_from_A"])
