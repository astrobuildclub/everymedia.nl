# Every Media

> Website voor Every Media — Astro frontend met Sanity CMS (monorepo).

| | |
|---|---|
| **Klant** | Every Media |
| **Bedrijf** | MIERAS |
| **Status** | Actief · content vullen door Every Media (nov 2026) |
| **SLA** | TODO |
| **Live** | https://everymedia.netlify.app (domein everymedia.nl draait nog op Wix) |
| **Netlify** | site [`everymedia`](https://app.netlify.com/projects/everymedia) · [![Netlify Status](https://api.netlify.com/api/v1/badges/b78e2733-4ead-4934-af45-58a77f2c8158/deploy-status)](https://app.netlify.com/projects/everymedia/deploys) |
| **CMS** | Studio ingebouwd op `/admin` (https://everymedia.netlify.app/admin) · Sanity project `mqkdg673`, dataset `production` |
| **Repo** | https://github.com/mieras/everymedia.nl |
| **Notion** | [Repo-inventaris → everymedia.nl](https://app.notion.com/p/3f037a3a207b81d89306fe67a4034ac1) · [Project](https://app.notion.com/p/allthis/Every-Media-15aa146292448068af77e3b879b56b28) |

## Stack

- Astro 7 · Sanity 5 · React 19 · Node 22
- Styling: CSS (custom) · Animatie: Lenis (smooth scroll); Swiper 14; GSAP 3 + SplitText (menu, home-hero)
- Iconen: `astro-icon` met de Phosphor-set (`@iconify-json/ph`): `<Icon name="ph:arrows-horizontal" />`, namen op [phosphoricons.com](https://phosphoricons.com)
- Hosting: Netlify (SSR via `@astrojs/netlify` 8; build kopieert `astro-app/.netlify` → root)


## Lokaal starten

```bash
nvm use          # Node 22
npm install
cp astro-app/.env.example astro-app/.env   # vul geheime tokens in
cp studio/.env.example studio/.env         # optioneel
npm run dev      # Astro :4321 (Studio op /admin) + losse Studio :3333
```

Afzonderlijk:

```bash
npm run dev --workspace=astro-app   # http://localhost:4321, Studio op http://localhost:4321/admin
npm run dev --workspace=studio      # losse Studio op http://localhost:3333 (zelfde config)
```

Build:

```bash
npm run build           # astro-app (Netlify)
npm run build:studio    # losse Studio-build (controle; de site bevat de Studio al)
```

### Environment-variabelen

| Naam | Waarvoor | Waar te vinden |
|---|---|---|
| `PUBLIC_SANITY_STUDIO_PROJECT_ID` | Sanity project (`mqkdg673`) | sanity.io/manage |
| `PUBLIC_SANITY_STUDIO_DATASET` | Dataset (`production`) | sanity.io/manage |
| `SANITY_API_READ_TOKEN` | Visual Editing: drafts + ondertekende preview-cookie (server-only, rol Viewer) | sanity.io/manage → API → Tokens |
| `VITE_SITE_URL` | Optioneel: vast domein voor sitemap, robots.txt en canonical. Leeg = domein van het verzoek | leeg, of het productiedomein |

De Studio-URL staat vast op `/admin` en de Presentation tool gebruikt de origin van de site; daar is geen variabele meer voor (`PUBLIC_SANITY_STUDIO_URL` en `SANITY_STUDIO_PREVIEW_URL` mogen weg uit Netlify en `.env`).

Waarden staan nooit in git. Productiewaarden staan in Netlify → Site configuration → Environment variables.

## Structuur

```
astro-app/          Astro frontend (SSR)
  src/components/   UI en pagebuilder-blocks
  src/layouts/      Paginalayouts
  src/pages/        Routes ([locale]/…; NL zonder prefix)
  src/lib/          Sanity-client, router, helpers
  src/utils/sanity/ Queries en types
studio/             Sanity Studio: schema, plugins, CLI (astro-app/sanity.config.ts verwijst hiernaar)
  schemaTypes/      Content- en block-types
  presentation/     Presentation/preview resolve
netlify.toml        Build & Node-versie
docs/               Audits en aanvullende docs
```

## Content en CMS

- **Studio:** ingebouwd in de site op `/admin` (`@sanity/astro`, `studioBasePath`); `/studio` stuurt door naar `/admin`. De config staat in `studio/sanity.config.ts`; `astro-app/sanity.config.ts` exporteert die. Een wijziging in `studio/` gaat dus mee met de gewone deploy, `sanity deploy` is niet meer nodig.
- **CORS** (sanity.io/manage → API, met credentials): `http://localhost:3333`, `http://localhost:4321`, `https://everymedia.netlify.app`, `https://*--everymedia.netlify.app` (staging en deploy previews). Later het eigen domein erbij. Toevoegen kan ook met `npx sanity cors add <origin> --credentials` vanuit `studio/`.
- **Live preview (Visual Editing)** volgens `~/Code/_standards/SANITY.md` §3: de Presentation tool roept `/api/preview` aan met een secret, de site zet een ondertekende cookie en toont alleen in de Studio-iframe drafts. Bezoekers zien altijd de gepubliceerde versie. Content altijd via `loadQuery()` (`astro-app/src/lib/load-query.ts`).

Content types o.a.: pages, projects, audiences, FAQ, team, site settings, header/footer. Pagebuilder-blocks (text, media, cards, gallery, logos, contact, enz.). Eén taal (NL): geen i18n-plugin, wel een verborgen `language`-veld (standaard `nl`) waar de site-queries op filteren. Komt er een tweede taal, volg dan `~/Code/_standards/SANITY.md` §4.

## Deploy

### Branches

| Branch | Deploy | URL |
|---|---|---|
| `main` | Productie | https://everymedia.netlify.app |
| `staging` | Branch deploy (goedgekeurde features, nog niet live) | https://staging--everymedia.netlify.app |
| PR's | Deploy preview | link in de PR |

Features gaan via een PR naar `staging`. Naar `main` alleen gebundelde releases (PR `staging → main`) en hotfixes. Commits met alleen documentatie (`*.md`, `.github/`) starten geen build. Zie `~/Code/_standards/DEPLOY.md`.

### Netlify

- Netlify-site: [`everymedia`](https://app.netlify.com/projects/everymedia) (gekoppeld aan deze repo)
- Build: `npm ci && npm run build` + kopie `astro-app/.netlify` → `.netlify`; publish `astro-app/dist` (zie `netlify.toml`)
- UI: Base directory leeg; Package directory leeg; Publish `astro-app/dist`; géén `@netlify/plugin-astro`
- Nooit direct pushen naar `main`; nooit force-push

## Beveiliging

Zie [docs/SECURITY_AUDIT-2025-12.md](docs/SECURITY_AUDIT-2025-12.md) (audit 2025-12-29).

Geen `npm audit fix --force`. `@sanity/document-internationalization` (bron van de `decompress`-melding) is weg sinds de upgrade naar Sanity 5.

## Bekende issues en afspraken

- Sinds nov 2026 weer actief: Every Media vult content; plan van aanpak in Notion (project Every Media).
- Repo is public (nodig voor Netlify CD op het huidige plan).
- **Sanity-plan: Free.** Wij bouwen op Free (tot 20 seats, 2 rollen, 2 publieke datasets, Visual Editing). Functies uit Growth ($15 per seat per maand) zitten er niet in: AI Assist, Comments en Tasks, Scheduled drafts, private datasets, meer rollen. Wil Every Media die, dan neemt en betaalt de klant Growth en zetten we ze daarna aan. Zie `~/Code/_standards/SANITY.md` (Sanity-plan) en https://www.sanity.io/pricing.
- Blijft op Sanity 5: `sanity-plugin-seo` 1.4.6 werkt t/m Sanity 5. Naar Sanity 6 pas als die plugin vervangen is.
- De gehoste Studio (every-media.sanity.studio) draait nog Sanity 3 tot de overstap; daarna alleen `/admin`.
- In de dataset staan nog 10 `translation.metadata`-documenten uit de oude meertaligheid, met harde verwijzingen naar pagina's. Zolang ze er zijn, kan zo'n pagina niet verwijderd worden. Opruimen apart en alleen na een export.

## Contact

Eigenaar: Maarten Mieras (MIERAS) · Zie `CHANGELOG.md` voor wat er gedaan is.
