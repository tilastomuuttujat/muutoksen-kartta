# Tilastomaasto v0.7 – viiveet ja yhteisliike
13.12.2026. Julkaisupolku /maasto-v07/. V0.5:n auditointi jo toteutettu: 369 skannerikelpoista sarjaa (145 + 224 Turso). Ei muutoksia dataan.

## Menetelmä
Valituista 1029 sarjasta oletuksena skannerikelpoiset; vaihtoehtona A–B ja kaikki. Tunnetusti ei-kalenterivuosittaiset ja auditoinnin duplikaatit suljetaan aina pois. Käytetään change_z-pintaa (c[4]), rajaus ±4. Kerroksen vuosittaiset mittarit: osuus |z|≥2, mediaani z tai mediaani |z|. Kiinteä joukko: 80 % koko valitun jakson vuosista ja vuosittain 80 % joukosta, n≥3. Vaihtuva joukko: n≥3. Näytetään n/N, ei interpolointia.

Pearson r viiveillä k=−5…+5, A(t)–B(t+k). Jokaiselle parille identtinen ankkurijoukko kaikilla 11 viiveellä: molemmilla kerroksilla arvo jokaisella ankkurin ±5 vuoden kohdalla. Vähintään 20 ankkuria; vakioarvo ei anna korrelaatiota. Matriisissa suurin |r|, tasatilanteessa pienin |k| ja sitten pienempi k. Parin näkymässä kaikki viiveet, nollaviive, itseisarvokorrelaation ero nollaviiveeseen, n ja ankkurivuodet; kun n≥30, saman valitun viiveen r kummassakin puoliskossa (vähintään 15). Puolitus ei ole riippumatonta validointia. Ei merkitsevyystestiä tai kausaalitulkintaa. Maksimivalinnan harha, autokorrelaatio ja yhteiset tekijät voivat selittää näennäisen viiveen.

Kriisin etenemisnäkymä: seitsemän v0.6-jaksoa, kolme vuotta ennen, enintään viisi vuotta lopusta ja enintään 2025. Kriisikohtainen erillinen vakiojoukko, sama peittosääntö. Ensimmäinen havaittu ≥25 % osuus |z|≥2 kriisin alusta; aiempi signaali merkitään erikseen. Solut, n/N, yksittäiset sarjat. Ajallinen järjestys ei osoita iskun alkuperää. V0.6:n trendikorjatun jäljen laskenta säilyy erillisenä.

## Testaus
node public/maasto-v07/test.cjs: kolmen vuoden viive molempiin suuntiin, yhteinen tuki, n-raja, vakioarvot, 80 % kokoonpano, kalenterivuosi, ennen kriisiä havaittu signaali. Testattu myös v0.4:n 1029 valitun sarjan aineistolla kaikissa 56 suunnatuissa kerrospareissa (1980–2025, ilman uutta laatuseulaa). Live-renderöinti ei ole vielä vahvistettu. V0.7 käyttää v0.5:n dataset.bin-tiedostoa eikä kopioi sitä.

## Muutos 13.12.2026

Katselmoinnin korjaukset (vertailu tavallisiin jaksoihin, teemakoostumus, sattumataso, testit vitestissä) on kirjattu tiedostoon docs/tilastomaasto-tutkivat-korjaukset.md. Tämän dokumentin tekstiä ei ole muutettu.
