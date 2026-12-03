# Redirects en URL's

## Taal in de URL

Zolang de site één taal heeft (NL), staat er geen taal in de URL: `/contact`, `/projects/de-laatste-zomer`. Dat wijkt bewust af van `~/Code/_standards/SANITY.md` §4, die altijd een taalprefix voorschrijft; zie `AGENTS.md`.

- `/nl/...` → 301 naar `/...` (ook `/nl` → `/`); de querystring blijft staan.
- Intern draaien de pagina's onder `src/pages/[locale]/`; `src/middleware.ts` herschrijft `/...` naar `/nl/...` zonder dat de URL verandert.
- Links maak je altijd met `localizePath()` (`src/lib/helperFunctions`), `resolveLink()` of `routes`; nooit zelf `/nl/` of `/${locale}/` schrijven.
- Paginaslugs die een vaste route of taalcode zijn (`api`, `admin`, `studio`, `404`, `nl`, `en`, `de`, `fr`) weigert de Studio.

**Later meertalig:** taal toevoegen aan `supportedLanguages` (site én Studio). Die taal krijgt een prefix (`/en/...`); NL blijft zonder. Voeg dan `hreflang` toe aan de `<head>` en de sitemap.

## Vaste redirects

Tabel: `astro-app/src/lib/redirects.ts` (oud pad → nieuw pad, 301). De middleware kijkt daar eerst in, vóór de taalregels.

### Oude site (www.everymedia.nl)

Uit de sitemap van de huidige site (3 december 2026). Actief zodra het domein naar deze site wijst.

| Oud | Nieuw | Zeker? |
|---|---|---|
| `/` | `/` | ja |
| `/contact` | `/contact` | ja, zelfde pad |
| `/cases` | `/projects` | ja |
| `/film` | `/audience/film` | ja (pagina "Every Film B.V.") |
| `/team` | `/over-ons` | ja |
| `/annefrank` | `/projects/anne-frank-video-dagboek` | ja (titel "Anne Frank video diary") |
| `/thelastsummer` | `/projects/de-laatste-zomer` | ja; kan ook `/audience/microdrama` |
| `/services` | `/` | **tijdelijk**, geen eigen pagina |
| `/delivery` | `/` | **tijdelijk**, geen eigen pagina |
| `/privacy-statement` | `/` | **tijdelijk**, tot er een privacypagina is |
| `/copy-of-privacy-statement` | `/` | **tijdelijk**, idem |

### Werkwijze bij een hernoemde of verwijderde pagina

1. Rij toevoegen aan `redirects.ts` (oud → nieuw).
2. Lokaal of op de deploy preview testen:
   ```bash
   node scripts/check-redirects.mjs https://deploy-preview-<nr>--everymedia.netlify.app
   ```
3. Nooit naar een redirect redirecten (geen ketens): werk oudere rijen bij naar het nieuwe doel.

### Bij de domeinkoppeling

1. Sitemap van de oude site opnieuw ophalen en vergelijken met deze tabel.
2. `node scripts/check-redirects.mjs https://www.everymedia.nl` direct na de DNS-wissel.
3. In Google Search Console: nieuwe sitemap insturen, adreswijziging alleen als het domein zelf verandert.
