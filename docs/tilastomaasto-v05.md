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
