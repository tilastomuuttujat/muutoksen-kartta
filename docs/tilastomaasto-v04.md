# Tilastomaasto v0.4

Erillinen, saman Maasto-osion rinnalla julkaistava aineistopilotti vuosille 1850–2025. Aiempi Maasto ja Aikamaasto säilyvät.

- L0: 8 kerrosriviä (7 + luokittelematon), L1: 52 teemaa, L2: 1 029 valittua sarjaa / 1 817 lähdevarianttia, L3: 64 255 havaintoa.
- Aikazoomaus ja pan, haku, lähdevariantit, kuusi pintaa ja havaintojen jäljitettävyys.
- dataset.bin on gzip-pakattu UTF-8 JSON (laskentakerros 0.3, havaintovarasto 0.2, 12.12.2026). Selain purkaa aineiston DecompressionStream-rajapinnalla.
- Aineisto on kiinteä pilottitilanne, ei automaattista Turso/Neon-päivitystä. Ennusteet 2026–2050 eivät sisälly.
- Sarjavariantteja ei ole vahvistettu semanttisesti samoiksi. Poikkeamat eivät osoita syy-yhteyksiä.

Julkaisupolku: public/maasto-v04/index.html ja dataset.bin. Vite Pages kopioi public-hakemiston sellaisenaan dist-pages-hakemistoon. Nykyinen maasto-reitti linkittää pilottiin.
