# Pitkä erkaantuminen: Suomi, Ruotsi ja Tanska 1860–2024 – ennakkorekisteröinti

Kirjattu 13.12.2026 ennen ensimmäistä ajoa. Säännöt ovat kiinteät. Jos niitä muutetaan, muutos
kirjataan loppuun uutena päivättynä merkintänä, eikä vanhoja merkintöjä tai tuloksia poisteta.

## Kysymys

Erkaantumiskartta (docs/erkaantuminen.md) katsoi vuosia 1980–2025. Tässä kysytään samaa
pitkällä aikavälillä:

1. Onko Suomen jääminen jälkeen Ruotsista ja Tanskasta vuoden 2008 jälkeen rauhan ajan
   historiassa poikkeuksellinen, vai onko vastaavia jaksoja ollut ennenkin? (E1)
2. Palauttaako Suomi kriisissä menettämänsä etumatkan myöhemmin, vai jääkö tappio pysyväksi, ja
   eroaako Suomi tässä Ruotsista ja Tanskasta? (E2)
3. Kuroiko Suomi muita kiinni reaalisen devalvaation jälkeisinä vuosina? (E3)
4. Missä vaiheissa kurotus ja jälkeen jääminen ovat vaihtuneet? (E4, kuvaileva)

Kaikki testit vertailevat kasvua. Yksikään ei osoita, mikä kasvueron aiheutti.

## Mitä on jo nähty (rehellisyysvaraus)

- **Erkaantumiskartta (28.11.2026):** BKT asukasta kohden (G1) ei tuottanut Suomelle
  merkitsevää erkaantumiskatkosta vuosina 1980–2024. Tulos on julkaistu.
- **Kriisilinssi (13.12.2026):**
  - Suomen jaksot 1989 (F) ja 2008 (U) on laskettu ja luettu: 2008 S 8,5 %, ei toipumista
    10 vuodessa, J −0,23; 1989 S 11,4 %, K 8, J −0,24.
  - Kaikki Pohjoismaiden jaksot ovat tiedostossa `src/data/kriisilinssi.json`.
- **Keskustelussa 13.12.2026** ennen tätä kirjausta laskettiin ja luettiin Suomen BKT asukasta
  kohden (USD, 2015 hinnoin) suhteessa Ruotsin, Tanskan ja **Norjan** keskiarvoon vuosina 1870,
  1900, 1938, 1950, 1973, 1990, 2008, 2015 ja 2024: 58, 56, 61, 56, 72, 76, 78, 70 ja 68 %.
  - Suomi kurottui muita kiinni 1950–2008 ja menetti osan etumatkasta 2008–2024.
  - Ennuste E1 on siksi osin muotoiltu nähdyn pohjalta. Uutta tietoa tuo se, miten muut
    rauhanajan jaksot sijoittuvat. Niitä ei ole laskettu.
- **Devalvaatiot:** Suomen 1900-luvun devalvaatiot (1957, 1967, 1977–1978, 1991–1992) ja niihin
  liitetty kurotus ovat tunnettuja. GMD:n REER-sarjaa ei ole luettu.

## Aineisto

- **Lähde:** Global Macro Database, julkaisu 2026_09, Tursosta sarjat `gmd.2026_09.nordic.*`.
- **Tarkistus:** 13.12.2026 kaikki 59 986 Turson arvoa täsmäsivät tiedostoon `GMD_2026_09.dta`
  (sha256 `7da344e1…b20470`). Laskenta tehdään Turson arvoista. Ajoskripti tarkistaa saman
  vastaavuuden uudelleen, jos .dta-tiedosto on saatavilla.
- **Maat:** Suomi (FI), Ruotsi (SE) ja Tanska (DK).
  - Norja on mukana vain herkkyystarkastelussa. Sen BKT:hen vaikuttaa öljy vuodesta 1975, kuten
    H76:ssa.
- **Vuodet:** 1860–2024.
  - Vuotta 2025 ei käytetä: se on GMD:ssä arvio.
  - **Sotavuodet** ovat 1914–1919 ja 1939–1947, kuten kriisilinssissä.
- **Muuttujat:** `rgdp_pc` (reaalinen BKT asukasta kohden, kansallinen valuutta 2015 hinnoin),
  `reer` (reaalinen efektiivinen valuuttakurssi, 2015 = 100) ja `rgdp` (herkkyystarkasteluun).

## Mittarit

- **Kasvuero:** d(t) = Δln rgdp_pc_FI(t) − ½ [Δln rgdp_pc_SE(t) + Δln rgdp_pc_DK(t)].
  - Kasvuja verrataan, ei tasoja. Kansallisten valuuttojen tasoja ei voi verrata ilman
    ostovoimakorjausta, mutta kasvuvauhteja voi.
  - d(t) on määritelty vuosille 1861–2024, jos kaikilla kolmella maalla on arvot t−1 ja t.
- **Kumulatiivinen ero:** G(t) = Σ d(s), kun s = 1861…t, ja G(1860) = 0.
  - Vuoden 2024 kohdalla G kertoo, kuinka paljon Suomen asukasta kohden laskettu BKT kasvoi
    vuodesta 1860 lokaritmisesti enemmän tai vähemmän kuin vertailumaiden.
- **Jakson muutos:** W(a, b) = G(b) − G(a).
  - 100 × W on likimain prosenttiyksikköjä, joilla Suomen kasvu jäi vertailumaiden
    kasvusta jälkeen tai ylitti sen välillä a–b.
- **Symmetrinen ero (E2):** maalle c ∈ {FI, SE, DK} lasketaan d_c(t) = Δln rgdp_pc_c(t) − kahden muun
  maan Δln-keskiarvo. Siitä lasketaan G_c(t) samoin kuin edellä.

## E1: Onko vuodesta 2008 alkanut jälkeen jääminen rauhan ajan pahin?

- **Väite (julkisesta keskustelusta):** Suomen jääminen jälkeen Ruotsista ja Tanskasta vuosina
  2008–2024 on rauhan ajan pahin vastaava jakso.
- **Kohdejakso:** W(2008, 2024), eli 16 vuotta.
- **Vertailujaksot:** kaikki 16 vuoden jaksot W(a, a+16), joissa a = 1860…1991.
  - Jakso hylätään, jos jokin vuosista a…a+16 on sotavuosi.
  - Hyväksyttyjä jaksoja on a = 1860…1897 ja 1948…1991, enintään 82.
  - Vertailujaksot eivät ole toisistaan riippumattomia. Siksi tulos on sijoitus, ei p-arvo.

| Testi | Sääntö |
|---|---|
| **E1** | **Tukee:** W(2008, 2024) on pienempi kuin jokainen vertailujakso. **Kumoaa:** W(2008, 2024) on suurempi kuin vertailujaksojen 10. persentiili. **Muuten:** ei ratkea. |

- **Raportoidaan myös:**
  - kohdejakson sijoitus
  - viisi pienintä vertailujaksoa ja niiden alkuvuodet
  - sama 10 vuoden jaksoilla (kohde W(2014, 2024)), kuvailevana.

## E2: Jääkö kriisitappio pysyväksi?

- **Väite:** Suomi menettää kriisissä Ruotsiin ja Tanskaan nähden, eikä tappio palaudu
  myöhemmin. Ruotsissa ja Tanskassa vastaava tappio palautuu suuremmalta osin.
- **Taantumajaksot:** maakohtaisesti kriisilinssin säännöillä (huippuvuosi t: rgdp_pc laskee
  vuodesta t vuoteen t+1, eikä laskenut vuonna t; saman maan huippujen väli vähintään 3 vuotta).
  - Lisäksi vaaditaan syvyys S = 100 × (1 − min rgdp_pc(t…t+3) / rgdp_pc(t)) ≥ 2 %.
  - Jakso hylätään, jos jokin vuosista t…t+10 on sotavuosi tai yli vuoden 2024. Mukaan tulevat siis
    huiput t ≤ 2014.
  - Jaksot lasketaan erikseen kullekin kolmesta maasta.
- **Mittarit maan c jaksolle:**
  - **Tappio:** L = G_c(t+2) − G_c(t).
  - **Palautus:** R = G_c(t+10) − G_c(t+2).
  - **Palautusosuus:** Q = R / (−L), vain jos L ≤ −0,01 (tappio vähintään noin 1 %).
- **Testi:** mediaani Q Suomen jaksoissa verrattuna mediaaniin Ruotsin ja Tanskan jaksoissa.
  - Permutaatiotesti: maamerkinnät (FI / muu) sekoitetaan 10 000 kertaa, yksisuuntainen,
    siemen 20261214.
  - **Ei testattavissa:** alle 4 Suomen jaksoa tai alle 6 vertailujaksoa, joissa L ≤ −0,01.

| Testi | Sääntö |
|---|---|
| **E2** | **Tukee:** Suomen mediaani Q < 0,5, se on pienempi kuin vertailumaiden ja p < 0,10. **Kumoaa:** Suomen mediaani Q ≥ 1 (täysi palautuminen) tai se on vähintään vertailumaiden mediaanin suuruinen. **Muuten:** ei ratkea. |

- **Raportoidaan myös:** kaikkien jaksojen L, R ja Q maittain ja vuosittain.

## E3: Kuroiko Suomi kiinni reaalisen devalvaation jälkeen?

- **Väite:** Suomen kasvu oli Ruotsia ja Tanskaa nopeampaa kolmena vuonna reaalisen
  devalvaation jälkeen.
- **Suunta:** REER-sarjan nousu on reaalista vahvistumista (IMF:n ja BIS:n käytäntö).
  - Suunta tarkistetaan ennen ajoa yhdestä tunnetusta tapahtumasta: markan kellutus syyskuussa
    1992. ln REER_FI(1993) − ln REER_FI(1991) < 0 vahvistaa suunnan. Jos se on > 0, sarjan merkki
    käännetään ja asia kirjataan. Kasvueroja ei katsota tätä tarkistusta varten.
- **Tapahtumavuodet:** t, jolloin ln REER_FI(t) − ln REER_FI(t−2) ≤ −0,10 eli reaalinen
  heikkeneminen kahdessa vuodessa on vähintään noin 10 %.
  - Vuodet 1950–2021. Edellisestä tapahtumavuodesta on oltava vähintään 3 vuotta, ja ryppäästä
    otetaan ensimmäinen.
- **Tunnusluku:** D = d:n keskiarvo tapahtumavuosia seuraavina vuosina t+1…t+3 miinus d:n
  keskiarvo muina vuosina 1951–2024 (vuodet, jotka eivät kuulu minkään tapahtuman jaksoon
  t+1…t+3; sotavuosia ei ole tällä välillä).
- **Testi:** tapahtumavuosia siirretään syklisesti (kaikilla mahdollisilla siirroilla vuosien
  1950–2021 sisällä, jolloin määrä ja välit säilyvät). p on niiden siirtojen osuus, joissa D on
  vähintään havaittu.
  - **Ei testattavissa:** alle 3 tapahtumavuotta.

| Testi | Sääntö |
|---|---|
| **E3** | **Tukee:** D > 0 ja p < 0,05. **Kumoaa:** D ≤ 0. **Muuten:** ei ratkea. |

- **Sekoittava tekijä:** devalvaatio osuu usein laman pohjalle, ja d kasvaa laman jälkeen joka
  tapauksessa. Herkkyystarkastelu 3 poistaa tapahtumat, joiden vuosiin t−2…t osuu Suomen
  taantuman huippuvuosi (E2:n säännöt, ilman syvyysrajaa).

## E4: Kurotuksen ja jälkeen jäämisen vaiheet (kuvaileva)

- G(t):lle 1860–2024 sovitetaan jatkuva paloittain lineaarinen malli, jossa on 0–5 katkosta.
  - Katkosten väli on vähintään 8 vuotta.
  - Katkosten määrä valitaan BIC:llä.
- Raportoidaan katkosvuodet ja kunkin vaiheen kulmakerroin (prosenttiyksikköä vuodessa).
- Raportoidaan d:n keskiarvo jaksoilla 1861–1913, 1920–1938, 1948–1990, 1991–2007 ja 2008–2024.
- Kuvaileva, ei tukee- tai kumoaa-luokkaa.

## Herkkyystarkastelut

Herkkyystarkastelut raportoidaan, mutta ne eivät muuta luokkia.
1. Norja mukaan vertailuun (kolmen maan keskiarvo; E2:ssa myös Norjan jaksot).
2. Kokonais-BKT (`rgdp`) asukasta kohden lasketun sijaan.
3. E3 ilman lamojen pohjalle osuvia tapahtumia (ks. E3).
4. E1 sotavuodet mukana (kaikki jaksot a = 1860…1991).
5. E2 palautusikkuna t+2…t+8 eli R = G_c(t+8) − G_c(t+2).

## Mitä tulos ei tarkoita

- Kasvuerot eivät kerro syitä. Esimerkiksi E3:n tuki ei osoittaisi devalvaation aiheuttaneen
  kurotusta.
- Vertailumaiden oma kehitys vaikuttaa d:hen yhtä paljon kuin Suomen. Raportoidaan siksi E1:n
  kohdejaksolle myös Suomen ja vertailumaiden oma kasvu erikseen.
- BKT asukasta kohden mittaa tuotantoa, ei hyvinvointia tai tulonjakoa.
- GMD yhdistää historialliset sarjat useista lähteistä. 1800-luvun luvut ovat
  rekonstruktioita, ja niiden epävarmuus on suurempi kuin nykyisten.

## Toteutus ja tulosten käyttö

- `scripts/gmd-pohjoismaat/fetch.py` hakee sarjat Tursosta tiedostoon
  `scan-data/gmd-pohjoismaat.json` (ei repoon).
- `scripts/gmd-pohjoismaat/pitka-erkaantuminen.py` laskee tulokset tiedostoon
  `src/data/pitka-erkaantuminen.json`.
- `src/lib/pitka-erkaantuminen.test.ts` tarkistaa tähän dokumenttiin lisättävät luvut.
- Tulokset lisätään tämän dokumentin loppuun päivättynä merkintänä luokkineen. Sivustolle niitä
  viedään vasta erillisellä päätöksellä.

## Täsmennys ennen ajoa (14.12.2026)

Kirjattu ennen ajoa. Mitään tuloksia ei ole laskettu.

1. **Aineistotiedosto.** Päähaaraan tuli 14.12.2026 repoon tallennettu poiminta
   `src/data/pohjoismaat-macro.json` (docs/pohjoismaat-macro.md). Sen lähde on saman julkaisun
   `GMD.csv`, ja tiedosto on lukittu tarkistussummalla.
   - Laskenta lukee tätä tiedostoa eikä Tursoa, jolloin ajo toistuu ilman verkkoyhteyttä.
   - Muuttujat ovat tiedoston nimillä: `rGDP_pc`, `rGDP` ja `REER`.
   - Tarkistus 14.12.2026: tiedoston kaikki 24 327 arvoa täsmäsivät `GMD_2026_09.dta`:han.
     Pyöristys on kuusi merkitsevää numeroa, mikä on tässä merkityksetöntä.
   - Erillistä hakuskriptiä `scripts/gmd-pohjoismaat/fetch.py` ei tehdä.
2. **Vuosi 2025.** Aiempi perustelu ("2025 on GMD:ssä arvio") oli epätarkka. GMD merkitsee
   näissä maissa ennusteeksi vuodet 2026– ja vuodelta 2025 vain Norjan velkasarjat. Vuosi 2025
   jätetään silti pois, koska poiminta päättyy vuoteen 2024 ja vuoden 2025 luvut ovat ennakollisia.
   Säännöt eivät muutu.
