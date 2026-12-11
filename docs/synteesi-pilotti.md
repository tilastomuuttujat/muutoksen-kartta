# Synteesipilotin vastakokeet: kysymykset 1 ja 4

Kirjattu 11.12.2026 ennen ensimmäistä ajoa. Säännöt ovat kiinteät. Jos niitä muutetaan, muutos
kirjataan tähän uutena merkintänä ja vanhat tulokset säilytetään.

**Tausta:** synteesipilotti (kerrosten skannaus 1980–2025) nosti esiin kaksi havaintoa:

1. Kotitalouksien reaalitulo asukasta kohti kasvoi vuosina 2008–2025, vaikka BKT asukasta kohti ei
   kasvanut.
2. Nuorten aikuisten tulomuutos näytti edeltävän hedelmällisyyden muutosta kahden vuoden viiveellä.

Tämä asiakirja määrää vastakokeet, joiden on oltava läpäistyinä ennen kuin havainnot viedään
Näyttöverkon rekisteriin.

**Rehellisyysvaraus:** kysymyksen 4 suomalainen viivetulos on jo nähty pilotissa, jossa kokeiltiin
neljää viivettä ja kahta ikäryhmää. Suomen osa ei siksi ole sokko. Uutta tietoa tuovat:

- monivertailukorjaus
- käänteisen suunnan kontrolli
- Tanskan toisto, jota ei ole vielä laskettu.

Kysymyksen 1 hajotelmia ei ole laskettu.

**Aineisto:** vain jo tallennettu data, koska StatFin ja Eurostat eivät olleet tästä ympäristöstä
tavoitettavissa.

- `src/data/scanner.json`: Turso-vienti.
- `src/data/erkaantuminen.json`: pohjoismaiset ikäryhmittäiset hedelmällisyysluvut ja BKT asukasta
  kohti.
- Neonin `atlas_evidence.observations`: väestö ja ikärakenne. Ote on tallennettu tiedostoon
  `scripts/synteesi/neon-vaesto.json`.

Skripti on `scripts/synteesi/build.py`, ja sen tulos on `src/data/synteesi-pilotti.json`.

## Kysymys 1: onko tuotannon ja tulojen eriytyminen mekanismin muutos vai mittausilmiö?

**Jakso:** 2008 → viimeisin vuosi, jolta kaikki osat ovat saatavilla.

**V1. Hintahajotelma.** Molemmat reaalisarjat muodostetaan samoista osista:

- kotitalouksien reaalitulo asukasta kohti: B6N käyvin hinnoin / (väestö × elinkustannusindeksi)
- BKT asukasta kohti: BKT käyvin hinnoin / (väestö × BKT:n implisiittinen hintaindeksi)

BKT:n implisiittinen hintaindeksi on BKT käyvin hinnoin jaettuna viitevuoden 2015 hinnoin
lasketulla BKT:lla.

Tällöin eriytyminen hajoaa täsmälleen kahteen osaan:

d = Δln(tulo/hlö) − Δln(BKT/hlö) = Δln(B6N / BKT) + Δln(P_BKT / P_kulutus)

Ensimmäinen termi on **tulo-osuus** ja toinen **hintaero**. Hinnan osuus on hintaero / d.

- ≥ 0,5: "pääosin hintaero"
- 0,2–0,5: "osittain hintaero"
- < 0,2: "ei hintailmiö"
- Jos d ≤ 0, eriytymistä ei ole, eikä luokitusta tehdä.

**V2. Tulolajit.** Kotitalouksien käyttökelpoisen tulon (B6N) nimellinen kasvu jaetaan osiin. Kunkin
osan panos on sen muutos jaettuna vuoden 2008 B6N:llä. Osat ovat:

- palkat (D11R)
- rahamääräiset sosiaalietuudet (D62R)
- välittömät verot (D5, miinusmerkkisenä)
- muu (jäännös)

Tulonsiirrot kantoivat suhteessa enemmän, jos etuuksien osuus kasvusta ylittää niiden osuuden vuoden
2008 tulosta vähintään 5 prosenttiyksiköllä.

**V3. Ikärakenne.** Lasketaan sama BKT myös 15–64-vuotiasta kohti. Ikärakenteen osuus BKT:n
asukaskohtaisesta heikkoudesta on Δln(15–64-vuotiaiden osuus). Tulos raportoidaan
prosenttiyksikköinä. Se ei ole luokitus, vaan kertoo, kuinka paljon "BKT asukasta kohti ei
kasvanut" johtuu siitä, että työikäisten osuus pieneni.

**Kokonaisarvio, kysymys 1:**

- **"Kestää"**, jos hinnan osuus on < 0,5 ja tulo-osuus nousi. Eriytyminen on silloin pääosin
  tulojen jaon muutos.
- **"Pääosin mittausilmiö"**, jos hinnan osuus on ≥ 0,5.
- **"Ei eriytymistä"**, jos d ≤ 0.

## Kysymys 4: edeltääkö nuorten tulomuutos hedelmällisyyden muutosta?

**Sarjat:**

- **X (Suomi):** Δln 25–34-vuotiaiden ekvivalentti reaalinen mediaanitulo
  (`nordic_income.fi_person_equivalised_disposable_cash_income_median_25_34`).
- **Y (Suomi):** Δ hedelmällisyysluku 25–29- ja 30–34-vuotiailla (`safe_corridor.fertility_rate_*`).

**Käsittely:**

- Muutokset rajataan 5–95 %:iin.
- Kumpikin muutossarja suodatetaan AR(1)-mallilla erikseen.
- Tunnusluku on Pearsonin r ja Fisherin z, joista lasketaan kaksisuuntainen p.

Menetelmä on sama kuin skannerissa (docs/skanneri.md).

**V4. Monivertailu.** Testataan viiveet k = 0, 1, 2 ja 3 (X edeltää Y:tä k vuotta) kahdessa
ikäryhmässä. Testejä on kahdeksan, ja niihin sovelletaan Benjamini–Hochbergin q-arvoa. Pääajossa
ovat kaikki yhteiset vuodet. Ennen vuotta 2020 päättyvä ajo raportoidaan herkkyystarkasteluna, ja se
ei vaikuta luokitukseen.

**V5. Käänteinen suunta.** Testataan samat ikäryhmät niin, että Y edeltää X:ää 1–3 vuotta.

Suomen tulos läpäisee vastakokeen, jos jollakin viiveellä k ≥ 1:

- q < 0,1
- r > 0
- r on suurempi kuin saman ikäryhmän suurin käänteisen suunnan r.

Jos useampi viive läpäisee, valitaan suurin r.

**V6. Tanskan toisto.**

- **X (Tanska):** Δln 25–29-vuotiaiden ekvivalentti mediaanitulo kiintein hinnoin
  (`nordic_income.dk_person_equivalised_disposable_income_median_25_29`).
- **Y (Tanska):** Tanskan hedelmällisyysluku samassa ikäryhmässä erkaantumisaineistosta.

Viive ja ikäryhmä ovat ne, jotka Suomessa läpäisivät. Jos Suomi ei läpäise, käytetään pilotin
väitettä: k = 2 ja 25–29-vuotiaat.

Toisto onnistuu, jos r > 0 ja yksisuuntainen p < 0,05.

**Rajaus:** Ruotsin tulosarja on käyvin hinnoin, eikä Ruotsin kuluttajahintaindeksiä ole tallennettu.
Ruotsi jää siksi testaamatta. Norjan nuorten tulosarjaa ei ole aineistossa.

**V7. Tasotarkastelu (kuvaileva).** Raportoidaan vuosien 2010–2024 muutos sekä
kokonaishedelmällisyydessä että nuorten reaalisessa mediaanitulossa Suomessa ja Tanskassa. Jos
Tanskan syntyvyys laski vähemmän, vaikka tulot kasvoivat yhtä vähän, tasoero ei selity tuloilla.
Tämä on kuvaileva tarkastelu, ei testi.

**Kokonaisarvio, kysymys 4:**

- **"Toistui"**, jos Suomi läpäisee ja Tanska toistaa.
- **"Vain Suomessa"**, jos Suomi läpäisee mutta Tanska ei toista.
- **"Ei kestänyt"**, jos Suomi ei läpäise. Tanskan tulos raportoidaan silti.

Mikään tulos ei ole syy-yhteys. "Toistui" tarkoittaa, että hypoteesi on valmis Näyttöverkon
rekisteriin.

## Tulokset

(Lisätään ajon jälkeen. Yllä olevaa ei muokata.)
