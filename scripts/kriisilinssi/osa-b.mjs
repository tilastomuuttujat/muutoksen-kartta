// Kriisilinssi, osa B: Suomen kerroslinssi (docs/kriisilinssi.md, täsmennykset 9–11).
// Ajo: node scripts/kriisilinssi/osa-b.mjs  → lisää avaimen "osaB" tiedostoon src/data/kriisilinssi.json.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const load = (p) => {
  const module = { exports: {} };
  new Function("module", "exports", readFileSync(resolve(root, p), "utf8"))(module, module.exports);
  return module.exports;
};
const C6 = load("public/maasto-v06/core.js");
const C7 = load("public/maasto-v07/core.js");
const D = JSON.parse(gunzipSync(readFileSync(resolve(root, "public/maasto-v05/dataset.bin"))).toString("utf8"));
const sel = new Set(D.selected);
const ROWS = D.rows.filter((r) => sel.has(r.id));
const H = 5, MIN = 5, MIN_WINDOWS = 5;
const LAYERS = ["Työ ja tuotanto", "Toimeentulo ja asuminen", "Väestö ja perhe", "Julkinen talous ja rahoitus",
  "Instituutiot ja osaaminen", "Terveys ja hoiva", "Ympäristö ja resurssit", "Muut / luokittelematon"];
const ep = (id) => C6.EPISODES.find((x) => x.id === id);
const r1 = (x) => (x === null ? null : Math.round(x * 10) / 10);

function share(rows, e) {
  const c = C6.cohort(rows, e, "fixed", H);
  if (c.length < MIN) return { n: c.length, share: null };
  const hit = c.filter((t) => t.shock !== null && Math.abs(t.shock) >= 2).length;
  return { n: c.length, hit, share: (100 * hit) / c.length };
}
function ordinaryShares(rows, e) {
  const L = e.to - e.from, out = [];
  for (let s = 1850 + 12; s + L + H <= 2025; s++) {
    const w = { from: s, to: s + L }, end = Math.max(s + 10, s + L + H);
    if (C6.EPISODES.some((x) => !(end < x.from || s - 12 > x.to))) continue;
    const v = share(rows, w);
    if (v.share !== null) out.push(v.share);
  }
  return out;
}
function layerTable(q, e) {
  const series = ROWS.filter((r) => C6.quality(r, q)).map(C6.series);
  return Object.fromEntries(LAYERS.map((d) => {
    const rows = series.filter((s) => s.r.domain === d);
    const k = share(rows, e);
    const o = ordinaryShares(rows, e);
    const p95 = o.length >= MIN_WINDOWS ? C6.quantile(o, 0.95) : null;
    const testable = k.share !== null && p95 !== null;
    return [d, { n: k.n, osuma: k.hit ?? null, osuus: r1(k.share), ikkunoita: o.length, p95: r1(p95),
      testattava: testable, poikkeuksellinen: testable ? k.share > p95 : null }];
  }));
}
function signals(q, e) {
  const rows = ROWS.filter((r) => C7.quality(r, q === "scanner" ? "scanner" : "all"));
  return Object.fromEntries(LAYERS.map((d) => {
    const p = C7.profile(rows.filter((r) => r.domain === d), e.from - 3, e.to, "fixed");
    if (p.pool.length < MIN) return [d, { N: p.pool.length, vuosi: null, testattava: false }];
    const s = C7.firstSignal(p, e.from, e.to);
    return [d, { N: p.pool.length, vuosi: s.year, ennen: s.preSignal, testattava: true }];
  }));
}
const T = "Työ ja tuotanto", TA = "Toimeentulo ja asuminen", VP = "Väestö ja perhe", JR = "Julkinen talous ja rahoitus";
function run(q) {
  const lama = ep("lama"), fin = ep("2009");
  const kL = layerTable(q, lama), kF = layerTable(q, fin);
  const sL = signals(q, lama), sF = signals(q, fin);
  const count = (k) => Object.values(k).filter((x) => x.poikkeuksellinen).length;
  const res = {};
  // B1
  res.B1 = { lama: count(kL), finanssikriisi: count(kF),
    luokka: count(kL) > count(kF) ? "sopii" : "ei sovi" };
  // B2
  const asym = (k) => [T, TA, VP].every((d) => k[d].osuus !== null)
    ? k[T].osuus - (k[TA].osuus + k[VP].osuus) / 2 : null;
  const aL = asym(kL), aF = asym(kF);
  res.B2 = { lama: r1(aL), finanssikriisi: r1(aF),
    luokka: aL === null || aF === null ? "ei testattavissa" : aF > aL ? "sopii" : "ei sovi" };
  // B3
  const y = (s, d) => (s[d].testattava ? s[d].vuosi : null);
  const [yJ, yT, yA] = [y(sL, JR), y(sL, T), y(sL, TA)];
  res.B3 = { vuodet: { [JR]: yJ, [T]: yT, [TA]: yA },
    luokka: [yJ, yT, yA].some((v) => v === null) ? "ei testattavissa" : yJ <= yT && yT <= yA ? "sopii" : "ei sovi" };
  // B4
  const yT8 = y(sF, T);
  const others = LAYERS.filter((d) => d !== T && sF[d].testattava).map((d) => sF[d].vuosi);
  res.B4 = { vuodet: Object.fromEntries(LAYERS.filter((d) => sF[d].testattava).map((d) => [d, sF[d].vuosi])),
    luokka: yT8 === null ? "ei testattavissa" : others.every((v) => v === null || yT8 <= v) ? "sopii" : "ei sovi" };
  return { kerrokset: { lama: kL, finanssikriisi: kF }, signaalit: { lama: sL, finanssikriisi: sF }, ennusteet: res };
}
const out = resolve(root, "src/data/kriisilinssi.json");
const J = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
J.osaB = { skanneri: run("scanner"), kaikki_valitut: run("all") };
writeFileSync(out, JSON.stringify(J, null, 1) + "\n");
for (const k of ["skanneri", "kaikki_valitut"]) {
  console.log(k, JSON.stringify(J.osaB[k].ennusteet));
  for (const c of ["lama", "finanssikriisi"]) for (const [d, v] of Object.entries(J.osaB[k].kerrokset[c])) console.log(" ", c, d, JSON.stringify(v), JSON.stringify(J.osaB[k].signaalit[c][d]));
}
