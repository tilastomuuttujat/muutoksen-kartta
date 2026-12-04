"""H100: poimii järjestöjen julkaisut, jotka osuvat budjettikierroksen aikaikkunaan (1.5. – riihen alkua
edeltävä päivä) ja käsittelevät budjettia. Raakasivut ovat hakemistossa $H100_EXTRACT (oletus scan-data/h100/)."""
import hashlib, html, json, os, re, sys

ROOT = os.environ.get("H100_EXTRACT", "scan-data/h100")
# Riihen alkua edeltävä päivä: kirjauksen varasääntö (päivä ennen ensimmäistä EK:n tai SAK:n riihen
# tuloksia kommentoivaa tiedotetta). Reaktiotiedotteet on lueteltu, jotta raja on tarkistettavissa.
CUTOFF = {  # kierrosvuosi: (viimeinen päivä, reaktiotiedote josta raja johdettiin)
    2015: ("2015-09-07", "EK 8.9.2015 Jyri Häkämies: Hallituksen paketti …"),
    2016: ("2016-08-31", "EK 1.9.2016 Ennakkoluuloton asenne työllisyysryhmään"),
    2017: ("2017-08-30", "SAK ja EK 31.8.2017 (budjettiriihen hyviä uutisia; perhevapaauudistus)"),
    2018: ("2018-08-28", "SAK 29.8.2018 Budjettiriihen tasokorotus innovaatiotukiin …"),
    2019: ("2019-09-16", "SAK 17.9.2019 SAK budjettiriihestä: Aktiivimallin poistuminen …"),
    2020: ("2020-09-15", "SAK ja EK 16.9.2020 budjettiriihestä"),
    2021: ("2021-09-08", "SAK 9.9.2021 Hallituksen sopu on palkansaajille helpotus"),
    2022: ("2022-08-31", "SAK ja EK 1.9.2022 budjettisovusta / budjettiriihestä"),
    2023: ("2023-09-19", "SAK ja EK 20.9.2023 budjettiriihestä"),
    2024: ("2024-09-02", "SAK 3.9.2024 Hallituksen leikkauslinja sai budjettiriihessä uuden sinetin"),
    2025: ("2025-09-01", "SAK 2.9.2025 Budjettiriihi johti ojasta allikkoon"),
}
BUDGET = re.compile(r"budjet|riihe|riihi|talousarvio", re.I)

def page(org, url):
    f = os.path.join(ROOT, org, hashlib.md5(url.encode()).hexdigest()[:10] + ".html")
    return open(f, errors="ignore").read() if os.path.exists(f) else ""

def meta(s):
    d = re.search(r'article:published_time" content="([^"]+)', s) or re.search(r'"datePublished":"([^"]+)', s)
    t = re.search(r"<title>(.*?)</title>", s, re.S)
    return (d.group(1)[:10] if d else None), (html.unescape(t.group(1).strip()) if t else "")

def body(s):
    m = re.search(r"<main.*?</main>", s, re.S) or re.search(r"<article.*?</article>", s, re.S)
    x = m.group(0) if m else s
    x = re.sub(r"<(script|style|nav|header|footer)\b.*?</\1>", " ", x, flags=re.S)
    x = re.sub(r"<[^>]+>", " ", x)
    return re.sub(r"\s+", " ", html.unescape(x)).strip()

def screen(org, urls):
    out = []
    for u in urls:
        s = page(org, u)
        if not s: continue
        d, t = meta(s)
        if not d: continue
        y = int(d[:4])
        if y not in CUTOFF or not (f"{y}-05-01" <= d <= CUTOFF[y][0]): continue
        b = body(s)
        if not BUDGET.search(t + " " + b): continue
        out.append({"org": org, "cycle": y, "budget": y + 1, "date": d, "title": t, "url": u, "text": b})
    return sorted(out, key=lambda r: (r["cycle"], r["date"]))

if __name__ == "__main__":
    org, listfile = sys.argv[1], sys.argv[2]
    urls = [l.split("\t")[-1].strip() for l in open(listfile) if l.strip()]
    rows = screen(org, urls)
    json.dump(rows, open(os.path.join(ROOT, f"{org}_screened.json"), "w"), ensure_ascii=False, indent=1)
    for r in rows: print(r["date"], "|", r["title"][:100], "|", len(r["text"]))
