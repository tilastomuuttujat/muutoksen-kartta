# Tilastomaasto v0.5 – esirekisteröinti

Kirjattu 12.12.2026 ennen ensimmäistä ajoa. Muutokset ja tulokset lisätään loppuun uusina merkintöinä, vanhoja ei muokata.

v0.5 on v0.4:n (docs/tilastomaasto-v04.md) korjausversio. Havainnot, sarjat, teemat, kerrokset ja sarjakohtaiset pinnat (muutosnopeuden poikkeama, trendipoikkeama, palautuminen 1990 ja 2008) luetaan sellaisinaan tiedostosta public/maasto-v04/dataset.bin. v0.5 ei laske niitä uudelleen eikä muuta yhtään havaintoa. Se korjaa kolme asiaa, jotka vaikuttavat siihen, mitä maastosta voi lukea kaukaa.

## 1. Kokoonpano ja ruudun luotettavuus (L0 ja L1)

v0.4:ssä kerroksen tai teeman ruutu on niiden sarjojen sarjakohtaisten mediaanien mediaani, joilla ruudun vuosina on arvo. Sarjajoukko vaihtuu ruudusta toiseen (esim. Instituutiot ja osaaminen: 14 sarjaa 1990-luvulla, 204 sarjaa 2010-luvulla), joten ruudun muutos voi johtua kokoonpanosta.

- **Aikakaudet (lukittu):** 1850–1913, 1914–1949, 1950–1989, 1990–2025.
- **Vakiojoukko:** sarja kuuluu aikakauden vakiojoukkoon tietyllä pinnalla, jos pinnalla on arvo vähintään 80 %:na aikakauden vuosista. Palautumispinnoilla aikakauden vuodet lasketaan vertailuvuodesta (1990 tai 2008) alkaen.
- **Kaksi kokoonpanoa:** "kaikki sarjat" (v0.4:n sääntö sellaisenaan) ja "vakiojoukko aikakausittain" (ruudun mediaani vain aikakauden vakiojoukon sarjoista). Ruudut eivät ylitä aikakauden rajaa vakiojoukkotilassa: L0:n vuosikymmenet ja L1:n viisivuotiskaudet katkaistaan aikakauden rajalla.
- **Luotettavuus:** n = sarjojen määrä ruudussa. n < 3: ruutua ei väritetä (harmaa, "liian harva"). n = 3–4: peittävyys 45 %. n = 5–9: 75 %. n ≥ 10: täysi.
- **Kokoonpanovaikutus** raportoidaan kerroksittain: trendipoikkeaman ruutumediaanien keskimääräinen itseisero kokoonpanojen välillä niissä ruuduissa, joissa molemmissa n ≥ 3.

## 2. Laatutieto

- **Lähde:** vivid-data-visions/docs/data-readiness/series-ledger.json (1 609 sarjaa). Repoon kopioidaan vain tarvittavat kentät tiedostoon scripts/maasto-v05/laatu.json, ja tiedostoon kirjataan lähteen commit.
- **Yhdistäminen** tapahtuu sarjatunnisteella (`series_key` = v0.4:n `key`), ei nimellä.
- **Laatuluokka:** A, B, C tai D rekisterin `readiness`-kentän ensimmäisestä kirjaimesta. Muuten "ei luokitusta".
- **Havaintolaji** sarjalle:
  - "havainto", jos rekisterin `value_audit.kinds` on pelkkä `observed`
  - "sis. arvioita", jos lajeissa on `estimate`
  - "sis. ennusteita", jos lajeissa on `projection`
  - rekisterin ulkopuolisille sarjoille v0.4:n havaintotason laji, jos se on tallennettu (`observed`/`derived`)
  - muuten "tuntematon".
- **Laatusuodattimet:**
  - "kaikki"
  - "luokitellut A–B"
  - "skannerikelpoinen" = laatuluokka A ja havaintolaji "havainto".
- L0- ja L1-ruudut lasketaan jokaiselle suodattimelle ja kokoonpanolle erikseen. L2 näyttää vain suodattimen sarjat.
- v0.5 ei aja skanneria. Skannerikelpoisuus kirjataan valmiiksi tulevaa linssiä varten.

## 3. Rivien järjestys (L2)

- **Yhteisliike:** jokaisen teeman sisällä sarjat järjestetään muutosnopeuden poikkeaman (change_z) yhteisliikkeen mukaan.
- **Etäisyys:** 1 − r. Tässä r on kahden sarjan change_z-arvojen Pearsonin korrelaatio yhteisinä vuosina, ja arvot rajataan välille ±4 ennen laskua. Jos yhteisiä vuosia on alle 15, etäisyys on 1.
- **Järjestäminen:** keskiarvokytkentäinen hierarkkinen klusterointi. Lehtien järjestys luetaan puusta niin, että kussakin yhdistämisessä ensin tulee haara, jonka ensimmäinen sarja on aakkosissa aiemmin. Näin tulos on deterministinen.
- Sarjat, joilla ei ole yhtään vähintään 15 vuoden yhteistä jaksoa saman teeman sarjan kanssa, tulevat teeman loppuun aakkosjärjestyksessä.
- Aakkosjärjestys säilyy valittavana.
- Järjestys on lukuapu. Vierekkäisyys ei tarkoita yhteyttä eikä syytä.

## Mitä v0.5 ei väitä

- Poikkeamat ovat tutkimusvihjeitä, eivät merkitsevyystestejä.
- Samanaikaisuus ei ole syy.
- Nousu ei ole hyvä eikä lasku huono.
- Tyhjä tai harmaa ruutu tarkoittaa, ettei mittauksia ole riittävästi, ei sitä, ettei mitään tapahtunut.
- Lähdevariantteja ei edelleenkään ole yhdistetty semanttisesti.

## Tulokset 12.12.2026 (ensimmäinen ajo)

`python3 scripts/maasto-v05/build.py` → public/maasto-v05/dataset.bin ja src/data/maasto-v05-yhteenveto.json. Laatutieto on otettu vividin commitista bcbc282. Tila "kaikki sarjat" toistaa v0.4:n jokaisen L0-ruudun täsmälleen; skripti tarkistaa tämän ja pysähtyy, jos ero löytyy. Tässä luokassa olevat luvut on **tarkistettu datasta**, ja src/lib/maasto-v05.test.ts tarkistaa ne.

**Laatu.** Valituista 1 029 sarjasta laaturekisterissä on 381:
- luokka A: 289
- luokka B: 21
- luokka C: 49
- luokka D: 22.

Ilman luokitusta jää 648 sarjaa, joista 494 on Turson StatFin-vientejä. Suodattimiin jää:
- "luokitellut A–B": 310 sarjaa
- "skannerikelpoinen": 145 sarjaa, kaikki skannerin viennistä.

Turson StatFin-sarjoja ei siis voi vielä käyttää skannerissa. Syy ei ole se, että ne olisivat huonoja, vaan ettei niitä ole auditoitu.

**Vakiojoukot.** Trendipoikkeamassa sarjoja on aikakausittain:

| Aikakausi | Sarjoja |
|---|---|
| 1850–1913 | 22 |
| 1914–1949 | 115 |
| 1950–1989 | 106 |
| 1990–2025 | 347 |

Vuoden 1990 jälkeinen vakiojoukko jättää pois lyhyet uudet sarjat. Esimerkiksi Instituutiot ja osaaminen putoaa 2020-luvulla 205 sarjasta 12:een, joten vakiotila on tällä aikakaudella kapeampi mutta vertailukelpoinen.

**Ruutujen luotettavuus.** v0.4:n 144 L0-ruudusta (trendipoikkeama) sarjoja on:
- alle 3 seitsemässä ruudussa
- 3–4 kahdessatoista
- 5–9 kahdessakymmenessäkolmessa
- vähintään 10 sadassakahdessa.

**Kokoonpanovaikutus.** Keskimääräinen itseisero kokoonpanojen välillä on 0,07–0,25 robustia z-yksikköä kerroksesta riippuen. Yksittäisissä ruuduissa ero on suuri, ja suunta vaihtuu:

| Kerros ja ruutu | Kaikki sarjat | Vakiojoukko |
|---|---|---|
| Instituutiot ja osaaminen 1930–1939 | −1,66 (14 sarjaa) | +0,31 (8 sarjaa) |
| Väestö ja perhe 1960–1969 | −0,49 | +0,39 |
| Toimeentulo ja asuminen 2010–2019 | −0,10 | −0,71 |

Sivu käyttää siksi oletuksena vakiojoukkoa.

**Järjestys.** 1 817 rivistä 724 sai paikkansa klusteroinnissa. Loput eivät jaa vähintään 15 vuoden yhteistä jaksoa minkään saman teeman sarjan kanssa, ja ne ovat teeman lopussa aakkosjärjestyksessä.

## Muutos 13.12.2026: Turso-sarjojen laatuluokat

- **Mitä muuttui:** Turson 494 sarjaa saivat luokkansa auditoinnista, jonka säännöt on lukittu tiedostoon docs/turso-auditointi.md. Build-skripti lukee tiedoston scripts/maasto-v05/laatu-auditointi.json niille sarjoille, joita vividin rekisterissä ei ole.
- **Skannerikelpoisuus:** Turso-sarjoille se tulee auditoinnista, jossa vaatimuksena ovat lisäksi kalenterivuosi ja se, ettei sarja ole kaksoiskappale. Vividin kautta luokiteltujen sarjojen sääntö ei muutu.
- **Mikä pysyi:** kokoonpano, ruudut ja rivijärjestys.

Uudet luvut, jotka korvaavat 12.12. merkinnän laatuluvut:

| | Ennen | Nyt |
|---|---|---|
| Laatuluokka A | 289 | 741 |
| B | 21 | 27 |
| C | 49 | 82 |
| D | 22 | 25 |
| Ei luokitusta | 648 | 154 |
| Luokitellut A–B | 310 | 768 |
| Skannerikelpoiset | 145 | 369 (145 skannerin viennistä, 224 Tursosta) |

Ilman luokitusta jäävät 139 skannerin vientisarjaa, 7 Neon-sarjaa ja 8 rahoitussarjaa. L3 näyttää luokan lähteen, ja Turso-sarjoille lisäksi aikaperusteen, lähdeluokan, kaksoiskappaleen ja huomiot.
- Turso-sarjojen yksikkö puuttui v0.4:n viennistä. Se täydennetään tiedostosta src/data/perinto-turso.json, jos v0.4:ssä yksikkö on tyhjä. Arvoihin tämä ei vaikuta.
