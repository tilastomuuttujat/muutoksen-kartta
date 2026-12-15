# Tapahtumakaista klusterikartassa

Kirjattu 14.12.2026 ennen kuin aineisto koottiin tai yhtään ikkunaa laskettiin. Muutokset lisätään loppuun päivättyinä merkintöinä.

Kaista näyttää klusterikartan raitojen alla, mitä Suomessa säädettiin ja päätettiin ja mitä ulkoa tuli. Se ei väitä, että tapahtuma aiheutti eron muutoksen. Kaistan luvut kuvaavat samanaikaisuutta.

## Aineisto (Turso, otos `src/data/tapahtumat.json`)

Otos tehdään skriptillä `scripts/tapahtumakaista/build.py`, joka lukee Tursoa (ei kirjoita).

| Kaista | Taulu | Valinta |
| --- | --- | --- |
| Lait | `lakikartta__historical_legal_events` + nimet tauluista `historical_statute_snapshots` ja `statute_catalog` | yksi merkki säädöstä kohden, ks. alla |
| Päätökset ja sokit | `selitysatlas__decisions`, `selitysatlas__exogenous_events` | kaikki rivit |
| Hallitukset | `lakikartta__ministerial_governments` | kaikki; puuttuva loppupäivä = seuraavan hallituksen alku |

**Lait, yksi merkki säädöstä kohden.** Valitaan säädöksen varhaisin voimaantulotapahtuma (`statutory_commencement`, `general_commencement`, `commencement`, `actual_commencement`, `implementation_commencement`). Jos sellaista ei ole, käytetään antamista tai julkaisua (`issued`, `issued_gregorian`, `publication`). Säädös jätetään pois, jos sillä on vain muita tapahtumia: määräaikoja, valmisteluvaiheita, muutosten voimaantuloja, voimassaolon päättymisiä tai vastuunsiirtoja. Ne ovat saman säädöksen alatapahtumia. Mukaan otetaan vain vuodet 1870–2024, eli klusterikartan akseli.

**Pois jätetään valtionyhtiötapahtumat** (`lakikartta__state_enterprise_events`, 137 riviä). Ne ovat enimmäkseen 2005–2019 tehtyjä salkkukauppoja (omistusosuuden osto tai myynti). Kauppoja on 64, eivätkä ne ole rakennepoliittisia ratkaisuja samassa mielessä kuin lait.

Kaistalla näkyvät myös sivun aiemmat ohjausmerkinnät (sisällissota, sodat, lama, finanssikriisi). Ne eivät ole valittavia tapahtumia.

## Tapahtuman kytkentä klusteriin (tulkinta)

Kytkentä tehdään sääntöjen perusteella. Kytkentä kertoo, mihin klusteriin tapahtuman voi kuvitella vaikuttavan, ei sitä, että se vaikutti.

- **Lait:** säädöksen nimestä haetaan sanoja (pienillä kirjaimilla, osamerkkijono). Säädös voi kytkeytyä useaan klusteriin. Jos mikään sana ei osu, säädös näytetään kytkemättömänä.

| Klusteri | Sanat |
| --- | --- |
| Työ ja palkat (`tyo`) | työ, vuosiloma, irtolai, palkkaus, palkollis |
| Tuottavuus ja osaaminen (`tuottavuus`) | koulu, oppivelvollis, ammatilli, ammattioppil |
| Väestö ja terveys (`vaesto`) | äitiys, neuvol, kansanterveys, terveydenhuol, sairaala, lääkärinhoi, lapsilisä, päivähoi, varhaiskasvatus, avioliitto, isyys, lastensuojelu, sairausvakuutus |
| Tulonjako (`tulonjako`) | eläke, huoltoapu, sosiaalihuolto, perustulo, vaivais, työttömyy, tapaturmavakuutus, vammais |
| Julkinen talous (`julkinen`) | vero, kehysmenettely, rahoituksesta |
| Rahoitus ja hinnat (`rahoitus`) | konkurssi, ulosotto, asuntolain |
| Kasvu ja elintaso (`kasvu`) | elinkeino, kauppa, saha, maanhankinta, vuokra-alue |

- **Päätökset ja sokit:** kytkentä tehdään käsin.

| Tunniste | Klusterit |
| --- | --- |
| D01 Kansanterveyslaki 1972 | `vaesto` |
| D02 Kehysmenettely 1998 | `julkinen` |
| D03 Peruskoulu 1968 | `tuottavuus` |
| D04 EU-jäsenyys 1994 | `ulkoinen` |
| X01 Idänkaupan romahdus 1991 | `ulkoinen`, `kasvu` |
| X02 Finanssikriisi 2008 | `rahoitus`, `kasvu` |

## Ikkuna ja perustaso

Kun lukija valitsee tapahtuman vuodelta t, jokaiselle kytketylle klusterille ja vertailulle lasketaan kolme lukua.

- **Ennen** on klusterin arvon keskiarvo vuosilta t−5…t−1.
- **Jälkeen** on vastaava keskiarvo vuosilta t+1…t+5. Tapahtumavuosi jätetään pois.
- Klusterin arvo on sama, joka värittää raidan, ja se lasketaan lukijan valitsemista mittareista (docs/klusterinakyma.md). Arvotettu klusteri antaa osuuden (0–1), arvottamaton keskimääräisen suhteellisen eron (−1…1).
- Molemmissa ikkunoissa tarvitaan vähintään 3 vuotta, joilla klusterilla on arvo. Muuten luku jää tyhjäksi.
- **Muutos** Δ = jälkeen − ennen.
- **Perustaso:** Δ lasketaan samalla tavalla jokaiselle vuodelle s, jolle se on määritelty, samasta klusterista ja vertailusta. Tapahtuman |Δ|:n persentiili näiden joukossa kertoo, kuinka tavallinen yhtä suuri muutos on ilman mitään tapahtumaa. Persentiili on niiden vuosien osuus, joilla |Δ_s| < |Δ_t|.
- **Teksti:** "suurempi kuin X %:ssa kaikista kymmenen vuoden ikkunoista". Persentiilin alle 80 muutos kuvataan tavalliseksi vaihteluksi.

Ikkunan pituus (5 + 5 vuotta) on valinta. Monien sosiaalilakien vaikutus näkyisi vasta vuosikymmenten päästä, jos ollenkaan, ja ikkuna ei tavoita sitä.

## Merkinnät

- Tapahtuman vuosi, nimi ja tyyppi ovat **lähteen varassa** (Turson lakikartta- ja selitysatlas-taulut).
- Kytkentä klusteriin on **tulkinta**.
- Ennen/jälkeen-luvut ja persentiili ovat **tarkistettu datasta**. Kortissa lukee aina: "Samanaikaisuus, ei vaikutusarvio."

## Merkintä 14.12.2026 (aineiston koonnin jälkeen, ennen julkaisua)

- Otoksessa on 66 lakia, 6 päätöstä tai sokkia ja 77 hallitusta. Kytkemättä jää 12 lakia, esimerkiksi rikoslaki, perustuslaki, tasa-arvolaki ja asevelvollisuuslaki.
- Sanataulukon klusterinimet tarkennetaan vastaamaan sivua: `tyo` on "Työ" ja `rahoitus` on "Rahoitus, korot ja hinnat". Säännöt ja tunnisteet eivät muutu.
- **Rajoitus:**
  - Väestö- ja terveysklusterin ainoa arvotettu mittari (elinajanodote) alkaa 1980, ja tulonjakoklusterin sarjat alkavat 1980 (palkkaosuus 1950). Siksi useimmille ennen 1980 voimaan tulleille sosiaali- ja terveyslaeille ikkuna jää tyhjäksi. Tämä näytetään kortissa tekstillä "ei laskettavissa", eikä sääntöjä muuteta.
  - Kun klusterissa on yksi arvotettu mittari, osuus on 0 tai 1. Silloin Δ = 0 on tavallinen, ja kortti näyttää "Ei muutosta".
- **Käyttöliittymä:** merkit ovat vuoden levyisiä. Osoitin valitsee lähimmän tapahtumavuoden (enintään ±3 v), koska vierekkäiset vuodet ovat kapeilla näytöillä vain muutaman pikselin levyisiä. Näppäimistöllä jokainen vuosi on oma painikkeensa.

## Merkintä 14.12.2026: kortti ja kytkentä korvattu

Sivulla tapahtumakaistan kortti, sanasääntöihin ja käsin tehtyyn taulukkoon perustuva kytkentä klustereihin sekä klusteriarvon ±5 vuoden ikkuna on korvattu poikkeamakäyrillä (docs/poikkeamakayrat.md). Käyttäjä piti korttia liian valmiiksi tulkittuna. Aineiston valintasäännöt (lait, päätökset ja sokit, hallitukset) pysyvät ennallaan, ja otos `src/data/tapahtumat.json` on edelleen käytössä. Kytkentätaulukot jäävät tähän dokumenttiin historiaksi, mutta niitä ei enää käytetä.

## Merkintä 15.12.2026: pankkikriisit

- Tapahtumiin lisätään kaista `kriisi`: JST R6 `crisisJST`, alkuvuodet neljälle maalle.
- Lähde on `src/data/pohjoismaat-taydennys.json` (kenttä `kriisit`), ei Turso.
- Kriisi on tapahtuma "pankkikriisi alkaa", ja maa mainitaan. Kriisin kestoa ei esitetä.
