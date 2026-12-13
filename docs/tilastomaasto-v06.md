# Tilastomaasto v0.6 – kriisiprofiilit (13.12.2026)

Erillinen näkymä /maasto-v06/ käyttää suoraan v0.5:n dataset.bin-tiedostoa. v0.5:n luokitus ja havaitut arvot säilyvät. Oletus skannerikelpoiset ja kriisikohtainen 80 % vakiojoukko. Vaihtoehtona kaikki tai A–B sekä vaihtuva joukko. Kriisikohtaiset n/N, vaihtoehtoisen kokoonpanon n ja keskimääräinen itseisero näkyvät seismogrammissa; solun hover kertoo vaihtoehtoisen arvon.

Kriisien rajat, trendi (12 vuotta, ≥8 havaintoa), log-muunnos ja mittakaava sekä 3/5/10 vuoden jälkiluokat seuraavat crisis-trace.ts:n periaatteita. Havaintoaineisto ja valinta poikkeavat skannerista, joten tuloksia ei pidä sekoittaa. t=0 on kriisin alku, jälkihorisontti lasketaan lopusta. Puuttuvat ja pidätetyt arvot jätetään pois; n<3 peitetään. Vakiojoukko valitaan kriisikohtaisesti t−3…max(t+10, lopusta valittu horisontti), rajattuna 2025:een. Jäljen luokittelu ei tarkoita pysyvää syyvaikutusta. Lumejaksovertailu säilyy vanhassa skannerissa eikä ole osa v0.6:ta. Varhaisin kerroksen signaali: osuus ≥25 %, n≥3 iskujaksolla. Ei lähtösyyn tunnistus.

Testit: node public/maasto-v06/test.cjs (synteettinen trendi, isku, paluu, aineiston puute, laatuseula, vakiojoukko). Laskenta ajettu myös v0.4:n 1029 valitulle sarjalle kaikissa seitsemässä kriisissä; v0.5 lisää auditointitiedot ja yksiköt. Ei muuttanut tietokantoja eikä kopioinut havaintoaineistoa. Selaimen live-toiminta tarkistetaan julkaisun jälkeen.

## Muutos 13.12.2026

Katselmoinnin korjaukset (vertailu tavallisiin jaksoihin, teemakoostumus, sattumataso, testit vitestissä) on kirjattu tiedostoon docs/tilastomaasto-tutkivat-korjaukset.md. Tämän dokumentin tekstiä ei ole muutettu.
