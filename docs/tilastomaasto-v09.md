# Tilastomaasto v0.9 – tutkimussynteesi (13.12.2026)

Polku /maasto-v09/. Aineisto v0.5:n dataset.bin, ei muutoksia havaintoihin. engine.js sisältää nimetyt laskentaytimet v0.6–v0.8 (commit cf4e86b470e9395324ca0ea60e8272a45231031e); namespacet estävät nimikonfliktit. pilot-summary.json on tiivistelmä src/data/synteesi-pilotti.json -tiedostosta samassa commitissa.

## Kolme näyttökerrosta
1. Kriisin jälki: v0.6 vakiojoukko, isku ≥2 tavallista vuosimuutosta, jälki 3/5/10 v, n/N, n<3 peitetään. Kerroslaatu oletuksena scanner, tunnetut ei-kalenterivuodet ja duplikaatit pois v0.7:n säännöllä.
2. Kerrosparien yhteisliike: v0.7 stress (|change_z|≥2 osuus), kiinteä 80 % paneeli, sama aikatausta kaikilla 11 viiveellä, n≥20. Tutkiva ehdokasseula: vahvin |r| on positiivinen r≥0,4, k=+1…+5 ja |r|-ero nollaviiveeseen ≥0,1. Näytetään kaikki ehdot täyttävät parit aakkosjärjestyksessä, laskettavien ja mahdollisten parien määrä, kaksi aikapuoliskoa valitulla viiveellä jos mahdollista sekä molempien kerrosten jälkiosuus (jälki+syveni). Ei merkitsevyystestiä, pisteytystä tai kausaalista järjestystä. Kerrosten aineistot eivät välttämättä ole samoja.
3. Nimettyjen sarjaparien synteesi: v0.8:n kuusi paria, laatu erillinen (oletus kaikki tutkivasti). Sarjojen trendijälki v0.6:sta erikseen, ei samaa kuin kerrostulos. Samalla v0.8:n normilla ennen/jälkeen, yhtä pitkä kalenteri-ikkuna L=min(h, kriisin alun ja normijakson alun erotus, normijakson lopun ja kriisin lopun erotus, 2025-kriisin loppu), vähintään nolla. Ennen [alku−L, alku−1], jälkeen [loppu+1,loppu+L]. Molempien sarjojen koko liukuva ikkuna kuuluu jaksoon. Havaintomäärät voivat erota, tyhjä ei ole nolla. A vain, B vain, ja B:n kuormitus ennen A:n ikkunaa. V0.8:n kynnys 1. Ei automaattista parhaan viiveen valintaa. Dossier ilmoittaa kuvailevan ennen/jälkeen-vertailun sekä tarpeellisen lisänäytön.

Aiempi dokumentoitu vastakoe: synteesipilotin Q1 tilinpito- ja hintahajotelma ja Q4 Suomen/Tanskan toisto. Näytetään sellaisenaan, ei sovelleta muihin jaksoihin eikä yhdistetä uudeksi näyttöpisteeksi. Q1 ei todista velkarahoituksen kausaalivaikutusta; Q4 ei toistunut Tanskassa.

## Testit
node public/maasto-v09/test.cjs. Testattu myös 1029 valitun v0.4-sarjan havaintoaineistolla, kaikki seitsemän kriisiä, kahdeksan kerrosta ja kuusi paria. Finanssikriisin testiajo (1980–2025, w=3, lag=0, h=10, kaikki laatu): tulo/velka ennen 0/7 ja jälkeen 4/7, tulo/etuudet 0/7 ja 3/7, tuottavuus/työpanos 0/7 ja 0/7; muut parit kärsivät osin puuttuvasta ennen-jaksosta. Kuvailevat testitulokset eivät todista siirtymistä. Live-renderöinti ei vielä vahvistettu.

## Muutos 13.12.2026

Katselmoinnin korjaukset (vertailu tavallisiin jaksoihin, teemakoostumus, sattumataso, testit vitestissä) on kirjattu tiedostoon docs/tilastomaasto-tutkivat-korjaukset.md. Tämän dokumentin tekstiä ei ole muutettu.
