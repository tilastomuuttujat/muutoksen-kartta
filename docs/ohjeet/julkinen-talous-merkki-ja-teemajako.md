# Ohje: julkisen talouden merkkisääntö ja teemajako

Laadittu 16.12.2026. Koskee Pohjoismaista peiliä 2 ja 3 (tilastomuuttujat/muutoksen-kartta) ja niistä tehtyjä
kopioita (tilastomuuttujat/TTT: `pohjoismainen-peili-3.html`, `pohjoismainen-peili-3-visuaalinen.html`).
Ohje kuvaa, mitä muutetaan, miksi ja miten tulos tarkistetaan. Se ei itsessään muuta mitään.

## 1. Miksi

Julkinen talous -teeman käyrä on viiden sarjan keskiarvo (menot, tulot, verotulot, yli-/alijäämä, velka).
Sarjat vetävät eri suuntiin: suuri velka nostaa käyrää, mutta suuri alijäämä laskee sitä, koska lähdesarja on
*ylijäämä*. Vuonna 2024 Suomen velka on verrokkeja paljon suurempi ja alijäämä selvästi huonompi, mutta käyrä
on vain +0,16, koska nämä kumoavat toisensa. Käyrästä ei voi lukea, poikkeaako Suomi verrokeista sektorin koon
vai talouden tasapainon osalta.

## 2. Periaatteet, jotka pysyvät

- Värit ja suunnat ovat arvottamattomia: "ylempänä" tarkoittaa suurempaa lukua, ei parempaa.
- Samanaikaisuutta ei esitetä syynä.
- Muutos kirjataan sääntöihin **ennen** laskentaa uutena päivättynä merkintänä; vanhoja merkintöjä ei muokata.
- Työkirjaa (tarkistussumma 0f4f5b7a…) ei muuteta. Muutokset tehdään sovelluksen datakerroksessa.
- Velkaan **ei** laiteta miinusmerkkiä: bruttovelka ei kerro julkisista varoista, joten "−velka" näyttäisi
  virheellisesti varallisuudelta.

## 3. Muutos A: ylijäämä esitetään alijäämänä

| Tunnus | Nykyinen nimi | Uusi nimi | Arvo |
|---|---|---|---|
| `govdef_GDP` | Julkinen ylijäämä tai alijäämä (pisin sarja) | Julkinen alijäämä (pisin sarja) | −1 × lähdearvo |
| `cgovdef_GDP` | Valtion ylijäämä tai alijäämä | Valtion alijäämä | −1 × lähdearvo |

- Yksikkö: "% BKT:sta, positiivinen = alijäämä, negatiivinen = ylijäämä".
- Merkki käännetään **kaikissa maissa ja kaikkina vuosina** heti datan latauksen jälkeen, ennen mitään
  laskentaa (käyrät, osuudet, ryhmät, paneelin luvut, kartan solut, "Kuhunkin erikseen").
- Sarjan kuvaukseen (huom-kenttä) lisätään: "Lähteen (GMD) ylijäämäsarja käännetty: positiivinen = alijäämä."
- Kääntö ei muuta tietosisältöä. Ulkona-osuudet ja ryhmittely eivät muutu (osuudessa ylä- ja alapuoli vain
  vaihtavat paikkaa, ryhmittely käyttää korrelaation itseisarvoa).

## 4. Muutos B: Julkinen talous jaetaan kolmeksi teemaksi

| Uusi teema | Laskettavat sarjat | Rinnakkaiset (näkyvät, eivät laske) | Ylempänä tarkoittaa |
|---|---|---|---|
| **Julkisen sektorin koko** | `govexp_GDP`, `govrev_GDP`, `govtax_GDP` | `cgovexp_GDP`, `cgovrev_GDP`, `cgovtax_GDP` | Suomessa suurempi julkinen sektori kuin verrokeilla |
| **Julkisen talouden tasapaino** | `govdef_GDP` (käännetty), `govdebt_GDP` | `cgovdef_GDP` (käännetty), `cgovdebt_GDP` | Suomessa enemmän alijäämää ja velkaa kuin verrokeilla |
| **Julkiset menot tehtävittäin** | `estat_cofog01` … `estat_cofog10` | – | Suomessa suuremmat menot tehtävittäin (% BKT) |

- "Julkinen talous" poistuu teemaluettelosta. Uudet teemat sijoitetaan sen paikalle tässä järjestyksessä.
- TTT:n visuaalisessa versiossa "Julkiset menot tehtävittäin" on jo tehty; sinne tehdään vain koko/tasapaino-jako.
- Teemakäyrän sääntö ei muutu: käyrä piirretään, kun vähintään puolet teeman laskettavista sarjoista ja
  vähintään 2 on havaittu. Tasapaino-teemassa tämä tarkoittaa, että molemmat sarjat on oltava olemassa.

## 5. Muutos C: selitteet sivulle

Lisätään teemakohtainen selite (paneeliin ja "Lue näin" -osioon) aina, kun teema on valittuna:

- **Julkisen talouden tasapaino:** "Ylempänä: Suomessa enemmän alijäämää ja velkaa suhteessa BKT:hen kuin
  verrokeilla. Alijäämä on esitetty positiivisena (lähteen ylijäämäsarja käännetty). Velka on bruttovelkaa:
  julkisia varoja ei ole vähennetty."
- **Kun Norja on verrokkina** ja tasapaino-teema on valittuna: "Norjan julkinen talous on öljytulojen ja
  valtion rahaston takia poikkeuksellinen: suuri ylijäämä ja bruttovelka, jota vastaavat moninkertaiset varat.
  Vertailu Norjaan liioittelee Suomen eroa."
- **Julkisen sektorin koko:** "Ylempänä: Suomessa suuremmat julkiset menot, tulot ja verotulot suhteessa
  BKT:hen. Suurempi ei tarkoita parempaa eikä huonompaa."
- Sivun yleinen huomautus "Ylempänä ei tarkoita parempaa" säilyy.

## 6. Mitä ei muuteta

- Muiden teemojen sarjoja, muunnoksia tai sääntöjä.
- Poikkeamapallojen, tapahtumien, perustason tai hallitusten logiikkaa.
- Peili 2:n 15.12.2026 kirjattuja tuloksia (ne jäävät voimaan; uudet tulokset kirjataan uutena merkintänä).
- Velan merkkiä.

## 7. Toteutus

### muutoksen-kartta

1. Kirjaa säännöt tiedostoon `docs/pohjoismainen-peili-2.md` uutena merkintänä
   ("Lisäys: julkisen talouden merkkisääntö ja teemajako", kohdat 3–6 tiivistettynä) ja lyhyt viittaus
   tiedostoon `docs/pohjoismainen-peili-3.md`. Commit ennen koodia.
2. `src/lib/peili2.ts`: lisää datan latauksen jälkeen
   - `KAANNETYT = new Set(["govdef_GDP", "cgovdef_GDP"])`: arvot kerrotaan −1:llä ja nimi/yksikkö/huom
     päivitetään kohdan 3 mukaan;
   - teemakartta, joka korvaa sarjojen `teema`-kentän kohdan 4 mukaan, ja `TEEMAT`-luettelo, jossa
     Julkinen talous on korvattu kolmella uudella teemalla.
   Älä muuta `scripts/peili2/build.py`-skriptiä tai `src/data/peili2.json`-tiedostoa.
3. Selitteet (kohta 5): `src/components/Peili3.tsx` (paneeli ja Lue näin) ja peili 2:n erokäyräosio.
4. Testit (`src/lib/peili2.test.ts`): merkki on käännetty kaikissa maissa; teemojen jäsenet kohdan 4 mukaan;
   tarkistusarvot kohdasta 8; ulkona-osuuksien summa ja ryhmien jäsenmäärät eivät muutu.
5. Lisää sääntörivi tiedostoon `src/routes/AGENTS.md`.
6. Aja `npx vitest run`, `npx tsc --noEmit -p .` ja Pages-build; tarkista sivut selaimessa.

### TTT

- `pohjoismainen-peili-3.html` kootaan uudelleen muutoksen-kartan lähdekoodista muutosten jälkeen.
- `pohjoismainen-peili-3-visuaalinen.html`: tee sama muutos sen sisäiseen dataan tai sovelluskoodiin.
  Merkin kääntö tehdään **yhdessä paikassa heti datan latauksen jälkeen**, ei pelkästään näytössä, jotta
  käyrä, paneeli, pallot ja "Kuhunkin erikseen" käyttävät samaa merkkiä.

## 8. Tarkistusarvot (hyväksymiskriteerit)

Laskettu 16.12.2026 nykyisestä aineistosta samalla säännöllä kuin sivu laskee (vuosiarvot ilman tasoitusta,
pyöristettynä kahteen desimaaliin). Toteutus on oikein, kun sivun paneeli näyttää nämä arvot.

**Ruotsi + Tanska**

| Teema | Alkaa | 1882 | 1914 | 1950 | 1991 | 2010 | 2024 |
|---|---|---|---|---|---|---|---|
| Julkisen sektorin koko | 1882 | +0,12 | +0,39 | +0,95 | −0,12 | −0,29 | +0,22 |
| Julkisen talouden tasapaino | 1914 | – | +0,09 | −0,24 | −0,53 | +0,20 | +0,92 |

**Ruotsi + Tanska + Norja**

| Teema | Alkaa | 1882 | 1914 | 1950 | 1991 | 2010 | 2024 |
|---|---|---|---|---|---|---|---|
| Julkisen sektorin koko | 1882 | +0,17 | +0,45 | +0,99 | +0,12 | −0,18 | +0,28 |
| Julkisen talouden tasapaino | 1914 | – | +0,01 | −0,23 | −0,46 | +0,62 | +1,00 |

Lisäksi:

- Käännetyn alijäämäsarjan oma skaalattu ero 2024 (Ruotsi + Tanska) on **+0,85** (ennen kääntöä −0,85).
- Nykyinen Julkinen talous -käyrä (ennen muutosta, Ruotsi + Tanska): 1882 +0,07, 1950 +0,48, 2024 +0,16.
  Jos nämä arvot vielä näkyvät, muutos ei ole voimassa.
- Teemaluettelossa ei ole enää "Julkinen talous" -teemaa.

## 9. Tulkintaesimerkki uudella jaolla (Ruotsi + Tanska)

- **1950:** sektorin koko +0,95 (sotakorvausten ja jälleenrakennuksen aikainen suuri julkinen sektori),
  tasapaino −0,24 (velka verrokkeja pienempi).
- **1991:** koko −0,12, tasapaino −0,53: velka oli vielä selvästi verrokkeja pienempi juuri ennen lamaa.
- **2024:** koko +0,22, tasapaino +0,92: Suomen alijäämä ja velka ovat verrokkeja selvästi suuremmat.

Nämä kuvaavat samanaikaista eroa verrokkeihin, eivät syitä.
