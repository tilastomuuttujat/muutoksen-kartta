# Seisminen profiili: Pohjoismaiden kriisit tapahtuma-ajassa – näkymän säännöt

Kirjattu 14.12.2026 ennen kuin näkymän lukuja on laskettu tai katsottu. Näkymä on **tutkiva**: se ei ole
ennalta rekisteröity testi, eikä sen perusteella anneta tukee- tai kumoaa-luokkia. Säännöt kirjataan
etukäteen, jotta "reagoi" ja "palautui" eivät muotoudu kuvan mukaan. Myöhemmät muutokset lisätään loppuun
päivättyinä merkintöinä.

## Kysymys

Kriisi ei näy yhtenä lukuna vaan aaltona usean mittarin läpi. Näkymä asettaa Pohjoismaiden suuret kriisit
yhteiseen tapahtuma-aikaan t−3…t+10 ja näyttää:

1. missä järjestyksessä mittarit reagoivat (sokkivaihe t0…t+2)
2. siirtyikö sokki työttömyyteen ja velkaan (pohjakosketus t+3…t+5)
3. palautuivatko mittarit lähtötasolle ja kasvu vanhalle uralle (jälkiaalto t+5…t+10)
4. oliko Suomen aalto samanlainen kuin Ruotsin ja Tanskan vai eriytyikö se.

## Aineisto

- `src/data/pohjoismaat-macro.json` (GMD 2026_09, docs/pohjoismaat-macro.md), vuodet 1860–2024.
- **Maat:** Suomi, Ruotsi ja Tanska. Norja on valinnainen, koska öljy vaikuttaa sen lukuihin vuodesta
  1975.
- **Mittarit (6):**

| Mittari | Sarja | Esitys | Haitallinen suunta |
|---|---|---|---|
| Kasvu | `rGDP_pc` | indeksi, t−1 = 100 | lasku |
| Työttömyys | `unemp` | muutos t−1:stä, %-yks. | nousu |
| Investoinnit | `inv_GDP` | muutos t−1:stä, %-yks. BKT:sta | lasku |
| Vienti | `exports_GDP` | muutos t−1:stä, %-yks. BKT:sta | lasku |
| Julkinen velka | `gen_govdebt_GDP` | muutos t−1:stä, %-yks. BKT:sta | nousu |
| Pitkä korko | `ltrate` | muutos t−1:stä, %-yks. | ei suuntaa |

- **Tuottavuutta ei ole mukana:** poiminnassa ei ole työtunteja. Investoinnit ja vienti ovat osuuksia
  BKT:sta, joten ne kuvaavat rakennetta, eivät määriä.

## Kriisit ja tapahtuma-aika

Kriisit ovat nimettyjä, yhteisiä tapahtumia. Kaikilla mailla käytetään samaa vuotta t0, jotta yhteinen
ulkoinen sokki ja maan oma reaktio voidaan erottaa. Maan oma BKT-huippu näytetään matriisissa tietona.

| Kriisi | t0 | Lähtövuosi t−1 | Seuranta |
|---|---|---|---|
| 1930-luvun lama | 1930 | 1929 | t+8 (1938). Sotavuodet 1939– jätetään pois |
| Öljykriisi | 1974 | 1973 | t+10 |
| 1990-luvun pankkikriisi | 1990 | 1989 | t+10 |
| Finanssikriisi | 2008 | 2007 | t+10 |
| Pandemia | 2020 | 2019 | t+4 (2024) |

## Mittarien vertailukelpoisuus: tavallinen vuosimuutos

- Jokaiselle maalle ja mittarille lasketaan **tavallinen vuosimuutos** τ. Se on vuosimuutoksen
  itseisarvon mediaani vuosina 1950–2024.
  - Kasvulla vuosimuutos on 100 × Δln rGDP_pc.
  - Muilla mittareilla vuosimuutos on prosenttiyksikköinä.
- **Seismogrammi (matriisi):** haitallinen poikkeama lähtövuodesta jaetaan τ:lla. Arvo 3 tarkoittaa, että
  mittari on liikkunut haitalliseen suuntaan kolmen tavallisen vuoden verran. Näin eri yksiköissä olevat
  mittarit mahtuvat samaan kuvaan.

## Reaktio ja palautuminen

- **Reaktiovuosi:** ensimmäinen vuosi t0…t+5, jona haitallinen poikkeama lähtövuodesta on yli 2τ.
  - Pitkällä korolla reaktio on itseisarvoltaan yli 2τ oleva muutos kumpaan tahansa suuntaan.
  - Jos rajaa ei ylitetä, mittari "ei reagoinut".
- **Palautuminen t+5:ssä ja t+10:ssä:**
  - Kasvu palautui, jos rGDP_pc on vähintään lähtövuoden tasolla.
  - Muut suunnalliset mittarit palautuivat, jos haitallinen poikkeama on enintään τ.
  - Pitkää korkoa ei lasketa palautumiseen.
  - Mittari, joka ei reagoinut, lasketaan palautuneeksi vain, jos myös palautumisehto täyttyy.
- **Palautumisaste:** palautuneiden osuus viidestä suunnallisesta mittarista, joilla on arvo. Puuttuvat
  mittarit näytetään erikseen.
- **Kasvu-ura:** kasvun ero kriisiä edeltäneestä urasta, 100 × [ln rGDP_pc(t+k) − (ln rGDP_pc(t−1) + (k+1) × g)].
  - g on keskimääräinen vuosikasvu t−11…t−1.
  - Raja on t+5 ja t+10. Negatiivinen arvo tarkoittaa, että kasvu jäi vanhan uran alle (L-muoto).
  - g = [ln rGDP_pc(t−1) − ln rGDP_pc(t−11)] / 10. 1930-luvun lamalle g lasketaan vuosista 1920–1929
    (jakajana 9), jolloin ensimmäinen maailmansota ja sisällissota jäävät pois.

## Mitä näkymä ei tarkoita

- Samanaikaisuus ja järjestys eivät osoita syitä. Se, että vienti reagoi ensin, ei todista viennin
  aiheuttaneen muuta.
- Rajat (2τ reaktiolle ja τ palautumiselle) ovat valintoja eivätkä merkitsevyystestejä. Näkymä
  näyttää rajat ja raakaluvut.
- Viisi kriisiä ja kolme maata on pieni joukko. Kriisien ennalta kirjattu vertailu on tehty
  kriisilinssissä (docs/kriisilinssi.md) ja kriisisopeutumisessa (docs/kriisisopeutuminen.md). Tämä
  näkymä havainnollistaa niitä.
- Osuudet BKT:sta muuttuvat myös nimittäjän mukana. Esimerkiksi velkasuhde nousee, kun BKT laskee.

## Toteutus

- `src/lib/seisminen-profiili.ts` (puhtaat funktiot, testit vieressä)
- `src/routes/seisminen-profiili.tsx`.
