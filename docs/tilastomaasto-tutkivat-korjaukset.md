# Tilastomaaston tutkivat näkymät v0.6–v1.0: korjaukset

Kirjattu 13.12.2026. Muutokset lisätään loppuun, vanhoja merkintöjä ei muokata.

v0.6–v1.0 (public/maasto-v06 … v10, docs/tilastomaasto-v06.md … v10.md) ovat **tutkivia näkymiä, ei esirekisteröityjä testejä**. Niiden säännöt ja tulokset kirjattiin samassa commitissa. Tämä dokumentti kirjaa katselmoinnin jälkeiset korjaukset.

**Ajoitus.** Vertailutasojen säännöt (kohdat 1–3) muotoiltiin, kun katselmoinnin vertailuluvut oli jo laskettu. Säännöt ovat sivuston olemassa olevien vastineiden mukaiset (/skanneri?nakyma=jalki ja /seula), mutta niitäkään ei ole esirekisteröity.

## 1. Kriisin jälki verrataan tavallisiin jaksoihin (v0.6, v0.9, v1.0)

Jälkiluokat (palasi, jälki, syveni, ylitti) syntyvät, kun kriisiä edeltävää 12 vuoden trendiä jatketaan 3–10 vuotta. Useimmat sarjat ajautuvat siitä kauemmas myös ilman kriisiä. Siksi luokkaosuus ei kerro kriisistä mitään, ellei sitä verrata tavallisiin vuosiin. Sama sääntö on jo `src/AGENTS.md`:n kriisin jälki -rivissä.

- **Tavallinen jakso.** Samanpituinen ikkuna kuin kriisi. Ikkunan trendijakso, iskuvuodet ja seuranta (vähintään 10 vuotta alusta) eivät osu yhteenkään seitsemästä kriisistä.
- **Sarjat ja säännöt.** Sama sarjajoukko (laatu ja kerros), sama kokoonpanosääntö ja sama isku- ja luokittelusääntö (`ordinary` tiedostossa public/maasto-v06/core.js).
- **Mukaan otettavat jaksot.** Jakso otetaan mukaan, jos siinä on vähintään 5 seurattua iskun kokenutta sarjaa.
- **Vaihteluväli.** Kunkin luokan 5–95 %:n vaihteluväli jaksojen osuuksista, kun jaksoja on vähintään 5. Muuten näytetään "liian vähän tavallisia jaksoja".
- **Merkinnät.** ▲ kriisin osuus on yli 95 %:n rajan, ▼ alle 5 %:n rajan (`versus`). Ilman merkkiä kriisi ei erotu tavallisista jaksoista.
- **Varaus.** Tavalliset jaksot ovat pääosin ennen vuotta 1990, joten niiden sarjajoukko ei ole sama kuin vuosien 1990 ja 2008 kriiseissä.

v1.0 näyttää jälkiluokat yksittäisille mittareille. Siihen lisättiin varoitus ja viittaus v0.6:n vertailuun, mutta ei omaa vertailutasoa.

## 2. Teemakoostumus (v0.6, v0.9)

Jokaisen kriisin, ja v0.9:ssä jokaisen kerroksen, joukosta näytetään suurin teema ja sen osuus (`composition`). ⚠ merkitsee joukkoa, jossa yli puolet sarjoista on yhdestä teemasta: profiili kuvaa silloin sitä teemaa, ei koko yhteiskuntaa.

## 3. Sattumataso

- **v0.7, parinäkymä.** B-kerroksen vuosiprofiili siirretään kehämäisesti valitun jakson sisällä. Siirtoja on enintään 50, ne ovat erisuuruisia ja vähintään 5 vuotta kumpaankin suuntaan (`offsets`, `shiftProfile`). Näytetään, kuinka monessa siirrossa vahvin |r| on yhtä suuri tai suurempi kuin havaittu (`chance`).
- **v0.9, aineistolähtöiset vihjeet.** Sama seula ajetaan jokaisella siirrolla kaikille pareille. Näytetään vihjeiden keskimäärä siirroissa ja se, kuinka monessa siirrossa vihjeitä on vähintään yhtä monta kuin havaitussa aineistossa. Jos osuus on vähintään 10 %, sivu sanoo, ettei vihjeiden määrä erotu sattumasta. Jokaiselle vihjeelle näytetään lisäksi parikohtainen sattumataso.
- **v0.8.** Odotettu osumamäärä, jos A:n ja B:n ehdot toteutuisivat toisistaan riippumatta samoissa ikkunoissa: ikkunat × A:n ehdon osuus × B:n ehdon osuus (`expected` C8.scanissa). Luku näkyy taulukossa, parinäkymässä ja herkkyysmatriisissa.

## 4. Tekninen ylläpito

- **engine.js generoidaan.** `public/maasto-v09/engine.js` kootaan v0.6–v0.8:n ytimistä komennolla `node scripts/maasto-tutkiva/build-engine.mjs`. Käsin kopioituja ytimiä ei enää ole, ja testi varmistaa, että tiedosto on ajan tasalla.
- **Testit vitestiin.** Näkymien omat `test.cjs`-testit eivät käynnistyneet repossa, koska `package.json` määrittää projektin ES-moduuleiksi. Ne ajetaan nyt vitestissä CommonJS-kääreen kautta (src/lib/maasto-tutkiva-loader.ts, src/lib/maasto-tutkiva.test.ts).
- **Merkinnät.** /maasto ja /synteesi merkitsevät v0.6–v1.0:n tutkiviksi, ei esirekisteröidyiksi. v1.0:n vuoden 2050 osio on merkitty tulkinnaksi.

## Tulokset 13.12.2026

Luvut on **tarkistettu datasta** (v0.5:n aineisto), ja src/lib/maasto-tutkiva.test.ts tarkistaa ne. Kokoonpano on vakiojoukko.

**Skannerikelpoiset sarjat, 5 vuoden seuranta.**
- **2008:** 112 seurattua sarjaa, syveni 78 %. Tavallisilla jaksoilla syveni 12–79 % (46 jaksoa). Mikään luokka ei erotu tavallisista jaksoista.
- **1990-luvun lama:** 24 sarjaa, syveni 33 %. Mikään luokka ei erotu tavallisista jaksoista.
- **Nälkävuodet:** joukko on 100 % rikos- ja oikeustilastoja (13 seurattua). Trendiin palasi useampi kuin tavallisesti (▲).

**Kaikki valitut sarjat, 5 vuoden seuranta (tutkiva laatu).**
- Nälkävuodet, sisällissota ja sodat palasivat trendiin tavallista useammin (▲).
- 1930-luvun lamassa palasi tavallista harvempi (▼).
- 1990-luvun lama ja vuosi 2008 eivät erotu tavallisista jaksoista.

Tämä on sama kuva kuin docs/kriisin-jalki.md:ssä.

**v0.8:n kuusi hypoteesia** (1980–2025, 3 v ikkuna, viive 0, kynnys 1). Kaikki osumamäärät ovat odotetun tasolla tai sen alla:

| Hypoteesi | Osumia | Odotettu riippumattomina |
|---|---|---|
| Tuottavuus ja työpanos | 3 | 4,1 |
| Toimeentulon suoja ja julkinen velka | 11 | 13,7 |
| Työllisyys ja pitkäaikaistyöttömyys | 0 | 1,1 |
| Nuorten työllisyys ja asumisrasitus | 1 | 1,7 |
| Nuorten työllisyys ja mielenterveyskuntoutus | 2 | 1,0 |
| Toimeentulo ja etuusriippuvuus | 12 | 12,9 |

Osumat eivät siis kerro siirtymästä enempää kuin samanaikaisuus sattumalta kertoisi.

**v0.9:n aineistolähtöinen seula** (2008, seuranta 10 v, viivejakso 1980–2025, skannerikelpoiset). Seula antaa yhden vihjeen (Väestö ja perhe → Julkinen talous ja rahoitus, r = 0,48). Siirretyillä profiileilla seula antaa keskimäärin 0,72 vihjettä, ja vähintään yhden vihjeen 17 siirrossa 36:sta. Vihjeiden määrä ei erotu sattumasta.

## Mitä tästä seuraa

Tutkivat näkymät eivät tällä hetkellä tue arkkityyppien 2 ja 3 erottelua ("hissi kellariin" vuonna 1990 ja "hiipuva tasanko" vuonna 2008), eivätkä ne tue v0.8:n siirtymähypoteeseja. Arkkityyppi 1, fyysisten kriisien tavallista yleisempi paluu trendiin, saa tukea. Kunnollinen testi vaatii ennen ajoa kirjatut ennusteet (ks. kriisilinssi docs/:ssa, kun se kirjataan).

## Muutos 13.12.2026: kriisilinssin tulos

Yllä mainittu kriisilinssi on kirjattu ja ajettu (docs/kriisilinssi.md).
- **Arkkityyppi 2** sai maavertailussa tukea (5/5 ennustetta).
- **Arkkityyppi 3** kaatui: kotitalouksia ei puskuroitu, eikä työttömyys noussut vähemmän.
- **Arkkityyppi 1** sai tukea vain pandemian osalta.

Tutkivien näkymien havainto, että arkkityypit 2 ja 3 eivät erotu Suomen aineistossa, on siis sopusoinnussa maavertailun kanssa. Erottelua ei ole olemassa siinä muodossa kuin se ennustettiin.
