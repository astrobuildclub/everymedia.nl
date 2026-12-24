# Changelog

Alle noemenswaardige wijzigingen aan dit project. Nieuwste bovenaan.
Format gebaseerd op [Keep a Changelog](https://keepachangelog.com/nl/1.1.0/).

Categorieën: **Toegevoegd**, **Gewijzigd**, **Opgelost**, **Verwijderd**, **Beveiliging**, **Onderhoud**.

## [Unreleased]

### Toegevoegd
- *Logo grid*: witte SVG-logo's worden donker op het lichte vlak (`/api/logo/[mode]/[id]`, `src/lib/logo-svg.ts`), met keuze per logo in de Studio (*Automatisch*, *Wit wordt donker*, *Niet aanpassen*). In de Studio staan logo's op een licht vlak
- Studio, *Logo grid*: meerdere logo's tegelijk slepen of kiezen, met controle op bestandstype (SVG, PNG, JPG, WebP, AVIF) en grootte (max. 2 MB); alt-tekst wordt voorgesteld uit de bestandsnaam
- Blok *Logo grid* (was *Logo*): logo's in gelijke vierkanten, optisch even groot op basis van hun verhouding, met een kolomaantal dat de laatste rij zo vol mogelijk maakt; SVG's worden scherp geladen
- Studio-interface in het Nederlands (`@sanity/locale-nl-nl`)
- Pagina's: veld *Poster / still* bij een hero-video (`heroPoster`). Op de home ligt het als beeld onder de video, bij de andere hero's (pagina, doelgroep, project) is het de poster van de video; projecten gebruiken hun kaartposter. Zonder poster een donkerblauw vlak (`--blue-950`)
- Home: de hero-video fadet in zodra het blauwe vlak wegschuift en de video speelt
- Tabblad **Handleiding** in de Studio: de Every Media-handleiding (`studio/docs/handleiding.md`) met daaronder de algemene uitleg uit `_standards` (SANITY.md §7). Zichtbaar na `npx sanity deploy` vanuit `studio/`
- Preloader bij de eerste load: blauw vlak (`--clr-primary`) met witte laadbalk; als de pagina klaar is (hero-video speelt of pagina geladen, max 5 s) schuift het omhoog weg en start pas dan de letteranimatie van de home-hero (`window.everymediaReady`). Zonder JavaScript geen vlak; bij *beperk beweging* een korte fade
- Projecten: tab *Kaart* met *Excerpt* (korte tekst op projectkaarten, leeg = intro) en *Poster / still* (beeld op kaarten en poster van de video). Kaarten zonder beeld zijn lichtblauw (`--blue-100`), ook tijdens het laden van een video. Gedeelde component `ProjectCardMedia.astro`
- 301-redirects: tabel `astro-app/src/lib/redirects.ts` met de URL's van de oude www.everymedia.nl, uitleg in `docs/REDIRECTS.md`, testscript `scripts/check-redirects.mjs`
- 404-pagina met header en footer; onbekende pagina's geven een echte 404 in plaats van een lege pagina
- Studio: paginaslugs die een vaste route of taalcode zijn (`api`, `admin`, `studio`, `404`, `nl`, `en`, …) worden geweigerd
- Site-instellingen als singleton met vaste ID (`siteSettings`, per extra taal `siteSettings-<taal>`): niet te verwijderen of dupliceren, direct te openen in de Studio; migratiescript `studio/scripts/migrate-site-settings-singleton.ts` (dry-run standaard)
- Site-instellingen: tab *Statistiek* (geen / Umami / Plausible / Google Analytics) volgens `_standards/CONSENT.md`; Umami/Plausible laden cookieloos (niet in dev/Presentation), Google Analytics pas na toestemming
- Consent volgens `_standards/CONSENT.md` (vanilla-cookieconsent + iframemanager, `src/lib/consent.ts`): geen banner vooraf, alleen bij Google Analytics; YouTube- en Vimeo-video's vragen toestemming op de video zelf ("Video laden" / "Altijd toestaan"), Nederlandse teksten; knop *Cookie-instellingen* in de footer
- Thumbnails van YouTube/Vimeo via de eigen server (`/api/video-thumbnail/[service]/[id]`), zodat er vóór toestemming niets van Google of Vimeo laadt; één video tegelijk afspelen (`src/lib/video-player.ts`)
- `docs/HANDLEIDING.md`: redactiehandleiding voor Every Media (Studio, blokken, Vimeo-videolinks, afbeeldingen, SEO)
- Home: blok "About / Contact / Social" is verborgen achter de hero en komt met stagger in beeld zodra de hero een kwart is weggescrold (IntersectionObserver + CSS-transition; zichtbaar bij toetsenbordfocus en zonder JavaScript)
- Home-hero: titel "Every Media" komt letter voor letter van onder in beeld (GSAP SplitText, `expo.out`); de grijze sticky titels van het blok eronder animeren gelijk mee, zodat er geen dubbele tekst zichtbaar is. Respecteert `prefers-reduced-motion`
- Page transitions (Astro `<ClientRouter />`, standaard-fade) en laadbalk bij navigeren volgens `_standards/TRANSITIONS.md` laag 1 + 2; alle componentscripts starten per pagina (`astro:page-load`) en ruimen Swiper/Lenis op bij het wisselen
- Projectoverzicht: filters op projecttype (dropdown) en doelgroep (pillen) via URL-parameters (`?type=…&doelgroep=…`); Studio: documenttype *Project type* en velden *Project type* + *Audiences* op projecten
- Projectkaarten (home, overzicht, related work) zijn in hun geheel klikbaar (stretched link) met focusring op de kaart
- FAQ: de hele rij van een vraag is klikbaar (padding in de knop); `aria-expanded`/`aria-controls`, `<h3>` om de knop i.p.v. erin
- Projectcarousels: eigen muiscursor (witte cirkel met Phosphor-icoon `arrows-horizontal`) die de sleepactie aangeeft; alleen bij muis/trackpad, volgt direct bij "beperk beweging"
- Iconen via `astro-icon` + Phosphor (`@iconify-json/ph`)
- Alle carousels (projectoverzicht, related work, beeldgalerij, mediagalerij, afleveringen) hetzelfde gedrag via `initCarousels`: oneindig (loop, aangevuld met verborgen kopieën bij weinig slides), slepen met drag-cursor, swipen, pijlen (Phosphor) in zwart of wit; elke stop lijnt een slide uit met de content en bij slepen lopen ze door tot de vensterrand
- Menu-animatie met GSAP: blauw vlak schuift open van boven (clip-path) met stagger-reveal van de links, sluit terug naar boven; hover laat de letters omhoog uit- en van onder inrollen (SplitText). Escape sluit, focus naar Close/Menu, pagina erachter `inert`; geen animatie bij "beperk beweging"; menuwoorden bijgesneden tot hoofdletterhoogte (`text-box: trim-both cap alphabetic`) en strak gestapeld

### Verwijderd
- `@sanity/assist` (AI Assist): een functie van het betaalde Growth-plan; Every Media zit op Free. Opnieuw aanzetten als de klant Growth neemt
- `astro-embed` en de oude cookiebanner (`components/cookieconsent/*`, lorem ipsum)
- Ongecontroleerde scripts van Google Analytics, Google Tag Manager (incl. `<noscript>`) en Facebook Pixel uit `Layout.astro`
- Site-instellingen: velden Google Analytics, Google Tag Manager en Facebook Pixel (bevatten placeholder-ID's die zonder toestemming scripts van Google en Meta laadden)

### Gewijzigd
- Studio: het menu is één platte lijst van links en kopjes (`header.menu`) in plaats van groepen met links; links tonen hun doel in de lijst. De site valt terug op het oude `navItems` zolang `menu` leeg is. Migratiescript `studio/scripts/migrate-header-menu.ts` (dry-run standaard)
- Cases: content en hero-tekst hebben een maximale breedte (`--content-max`, 1512px) en de tekst staat dichter bij de koppen (2:3). Carousels, blokken met eigen achtergrond en beeld/video op formaat *full* lopen door
- Hero van projecten en doelgroepen: titel en tekst onder elkaar en links uitgelijnd, strakkere interlinie; de hero is minimaal schermhoog en groeit mee met de inhoud
- Alinea's in hero's, intro's en tekstblokken hebben witruimte ertussen; lege alinea's tellen niet dubbel
- Verhuisd van All This naar MIERAS: repo `mieras/everymedia.nl`, README, `AGENTS.md`, handleidingen en de naam in `package.json`
- Footer: "website by mieras.xyz"
- `netlify.toml`: `npm ci` vóór de build; opmerking over oude variabelen weg (staan niet meer in Netlify)
- Header: de knoppen *IG* en *LI* zijn nu echte links uit Site-instellingen → *Social*, met Phosphor-iconen (`src/lib/socials.ts`). Het icoon volgt uit het domein van de URL (onbekend = wereldbol); de naam is de tekst voor schermlezers; zonder accounts geen knoppen
- Studio-lijsten: de ondertitel *Dutch Language* is weg (één taal)
- Studio: Vision alleen voor beheerders; de tabbladen *SEO Health*, *SEO Optimizer* en *SEO Workflow* van `sanity-plugin-seo` zijn uit (`dashboard: false`), de SEO-velden blijven
- Docs: README, AGENTS.md, handleidingen (`/admin`, NL-knoppen, geen indeling per taal), `.env.example`'s en `netlify.toml` bijgewerkt voor de ingebouwde Studio en Sanity 5
- Studio ingebouwd in de site op `/admin` (`@sanity/astro`, `studioBasePath`); `astro-app/sanity.config.ts` geeft de config uit `studio/` door. `/studio` → 301 naar `/admin`. Stega en overlays openen de Studio op dezelfde origin; de Presentation tool gebruikt `location.origin` (ook in deploy previews). `PUBLIC_SANITY_STUDIO_URL` is niet meer nodig
- Site-instellingen: *Schema Markup* is een lokaal type met dezelfde namen (vervangt `@operationnation/sanity-plugin-schema-markup`, alleen Sanity 3). Alleen-lezen en verouderd: de site gebruikt het niet; de data blijft staan
- Studio is één taal (NL): `@sanity/document-internationalization` en het vertalen met Assist zijn eruit. Het verborgen veld `language` blijft en krijgt standaard `nl`, zodat de site-queries ongewijzigd werken. De structuur toont per type direct de lijst. Geen datawijziging; de 10 oude `translation.metadata`-documenten blijven voorlopig staan
- Menu-hover naar codepen.io/thingbynemanja/pen/azOxPWm: één letterlaag met een kopie als `text-shadow` 1,25em eronder; letters schuiven 1,25em omhoog in 0,735 s, 6,7 ms stagger, ease `0.65, 0.05, 0, 1` (GSAP CustomEase). De tweede letterlaag (`.label-clone`) is weg
- Projectkaarten: bij hover en toetsenbordfocus wordt alle tekst blauw, zonder onderstreping van de titel; kleine zoom (3%) op het beeld, ook bij focus (token `--clr-hover`, standaard `--clr-primary`); op de donkere carousels `--blue-400` voor voldoende contrast
- Blok *Cards* (o.a. de vijf fasen op Rijksoverheid en Audience) als losse kaarten volgens Figma: lichtblauw vlak, blauwe tekst, titel in kapitalen, 6px ertussen; geen kaders en geen vaste hoogte meer. Kolommen volgen het Studio-veld (desktop), 2 op tablet, 1 op mobiel
- Studio: blok *Feat Projects* heet nu *Home: Feat Projects* en mag alleen op de homepage, één keer (validatie op `pagebuilder`); niet meer beschikbaar op doelgroepen en projecten. *Work Selection* heet nu *Selected Projects*. Migratiescript `studio/scripts/migrate-feat-projects.ts` (dry-run standaard) zet bestaande blokken om
- Paginatransities: rustigere fade (0,4 s, Astro `fade()` op `<html>`); de laadbalk (3px) staat nu ook bij de eerste load, tot de video bovenaan speelt of de pagina geladen is (max 5 s)
- URL's zonder taal zolang de site alleen NL is: `/contact` i.p.v. `/nl/contact`; `/nl/...` geeft een 301 naar `/...`. Astro-i18n-routing vervangen door de middleware; links, sitemap en Presentation (`resolve.ts`) volgen `localizePath()`
- Blauwe knoppen (`.black-btn`) zijn nu zwart via tokens `--btn-bg` / `--btn-bg-hover` / `--btn-text`

### Opgelost
- Hero met video: geen grijs vlak meer tijdens het laden, maar een still op een donkere achtergrond (`--blue-950`). De still is de poster, anders de thumbnail van Vimeo (openbare video's). Doelgroepen hebben nu ook een veld *Poster / still*; leeg valt terug op de poster van een project met dezelfde video
- Teamnamen zonder spatie ("TimVloothuis"): de harde spatie heeft in enkele Antarctica-bestanden geen breedte; die komt nu uit een ander font. Tussenvoegsels in namen krijgen geen hoofdletter meer
- Pagina-achtergrond ligt vast op wit (`--clr-bg` en `color-scheme: light` op `html`); zonder achtergrondkleur kon de pagina donker zijn met zwarte tekst als de browser in donkere modus staat
- SEO-meta (`SiteMeta.astro`): canonical en `og:url` zijn altijd absoluut (via `siteOrigin`, ook zonder `VITE_SITE_URL`); lege tags (`og:image`, `og:site_name`, `twitter:*`, description) worden niet meer leeg uitgestuurd; `og:site_name` valt terug op de sitenaam; `charset` staat bovenaan; `og:type` toegevoegd. Robots-opties en hreflang uit `sanity-plugin-seo` worden nu gebruikt, canonical vervalt bij noindex. Ongeldige X-waarden (kaarttype, site/creator zonder `@`) worden genegeerd. Noindex-pagina's staan niet meer in de sitemap
- Home: de links onder *Contact* en *Social* waren niet klikbaar. Het blok ligt met `z-index: -1` achter de hero, en daardoor ook achter het titelvak en de wrappers; het blok heeft nu een eigen laag zodra het zichtbaar is. De onthulling wacht tot de hero voorbij de tekst is, ook in een laag venster
- Afleveringen-carousel: na *Altijd toestaan* hielden sommige slides hun overlay, en hun knoppen deden niets. Via een andere pagina binnengekomen koppelde iframemanager de video's vóórdat de carousel zijn loop-kopieën maakte; `initConsent` draait nu na alle `astro:page-load`-listeners. Knoppen en iframes in de (voor schermlezers verborgen) kopieën zitten niet meer in de tabvolgorde
- Build: `@types/node` expliciet in `astro-app`; kwam eerder ongemerkt mee met een ander pakket, waardoor een schone install (Netlify) faalde op `Buffer`/`node:crypto`
- Studio-handleiding: lettertype en codeletter uit het Studio-thema; ingebouwd op `/admin` viel de tekst terug op de standaardletter van de browser
- Home: bij de eerste load was de hero-titel soms even heel te zien, verdween en startte dan pas de animatie. De animatie en de autoplay hingen aan `astro:page-load`, dat bij de eerste load op `window.load` wacht. Nu splitst de hero direct, wacht de preloader op het signaal `everymedia:hero-armed` (max 5 s), en start de video meteen. Het CSS-vangnet gaat van 2,5 naar 7 s
- Doelgroepen-carousel (home): klik op *Lees meer* van een kaart die half in beeld stond liet de pagina verspringen in plaats van te navigeren (pas de tweede klik werkte). Het scrollen naar een kaart bij focus gebeurt nu alleen bij toetsenbordfocus (`:focus-visible`)
- Mobiel (iOS): home-titel brak tijdens de letteranimatie af ("Ever / y"); titels nu `white-space: nowrap`
- Mobiel (iOS): bij de menu-hover was de kopie onder elke link zichtbaar. Safari past `text-box-trim` niet toe, waardoor het masker hoger was dan 1,25em; de afstand (`--roll`) wordt nu bij elk openen gemeten als de hoogte van de link
- Menu: bij hover sprong het label 0,06em omhoog (de tweede letterlaag stond tegen de padding-rand van het masker in plaats van op de tekst)
- Carousels: de sleepcirkel verdwijnt boven knoppen, links (behalve de kaart zelf) en video's; daar is de gewone aanwijzer terug, zodat "Video laden" en de play-knop klikbaar ogen
- Debug-`console.log` van de hero-video uit `HeroProject.astro` (zette een ondertekende Vimeo-URL in de serverlog)
- Audience-pagina's: het blok met de grote titel (o.a. "De laatste zomer" op /audience/tv-streaming) schoof 23vw over het vorige blok; die negatieve marge geldt nu alleen onder de home-hero. Een lang woord in de titel schaalt omlaag tot het in de kolom past
- Menu: letters bleven onder het masker of halverwege hangen als de muis tijdens het openen over een link ging (intro en hover animeerden dezelfde letters); hover start nu pas na de intro
- Menu: valt niet meer boven en onder buiten beeld als het hoger is dan het venster (scrollt vanaf boven), lettergrootte begrensd door de vensterhoogte, ronde letters niet meer afgesneden; lege menu-items worden niet getoond
- Interne links (o.a. Film en Microdrama in het menu) openen niet meer in een nieuw venster; *nieuw venster* geldt alleen voor externe links
- Sitemap en `robots.txt` wezen naar `http://localhost:4321` en een oud Vercel-domein (`VITE_SITE_URL` stond niet op Netlify); ze gebruiken nu het domein van het verzoek, of `VITE_SITE_URL` als die gezet is
- Studio: `sanity-plugin-note-field` vast op 3.0.0; 3.1.x vereist Sanity 5 en React 19 en hoort bij de Sanity-upgrade
- Home: ondertitel "MEDIA" in het blok onder de hero was rood (testwaarde); nu `--charcoal-gray`, gelijk aan "EVERY"
- Audience-pagina's: Cards- en Work Selection-blok stonden in een kolom van 1px; `grid-template-columns: 1` (ongeldig) werd door lightningcss sinds Astro 7 omgezet naar `1px`
- Console-fout over `/src/styles/global.css` (dubbele stylesheet-link) en ongeldige `font-weight: medium`
- Projectoverzicht toonde projecten uit alle talen
- Menu: scroll-lock zette `body` op `position: fixed` (pagina sprong naar boven); nu `overflow: hidden` op `html` + `data-lenis-prevent`. Focusring op de menuknoppen
- `will-change: transform` op `body` verwijderd: maakte de body het referentiekader voor `position: fixed`, waardoor laadbalk en cookiebanner meescrolden
- Projectcarousel (Featured projects): eerste kaart stond tegen de rand van het venster, lijnt nu uit met de titel; horizontale scroll op mobiel door `width: 100%` + padding
- Projectkaarten: thumbnail werd bij hover hoger; vaste 16:9-uitsnede (`object-fit: cover`), zoom blijft binnen de container
- Netlify: productiebuild na release `staging → main` werd overgeslagen (`ignore` vergeleek met de site-brede `$CACHED_COMMIT_REF` = de deploy preview van dezelfde code); vergelijkt nu ook met de vorige commit

### Onderhoud
- Sanity 3.99 → 5.31 en React 18 → 19.2 (Studio en site). Plugins: `sanity-plugin-link-field` 2.1, `sanity-plugin-note-field` 3.1, `@sanity/ui` 3; `sanity-plugin-seo` 1.4.6 blijft (werkt t/m Sanity 5). Root-overrides voor React 18 en undici 6 en de `react/compiler-runtime`-aliassen zijn weg; lockfile opnieuw opgebouwd
- `studio/.env.example`: alleen nog `SANITY_STUDIO_PREVIEW_URL` (project-ID, dataset en host staan vast in de config)

### Beveiliging
- `SANITY_API_READ_TOKEN` wordt met `getSecret()` op de server gelezen en staat niet meer in de build. Ongebruikte `sanityClientWithReadToken` en `readToken` verwijderd

## [2026-11-11]

### Toegevoegd
- `/admin` en `/studio`: korte link (302) naar de Sanity Studio.
- Visual Editing volgens `_standards/SANITY.md` §3: `/api/preview` (secret uit de Presentation tool) zet een ondertekende cookie; drafts alleen in de Studio-iframe (`src/middleware.ts`). Eigen `VisualEditing.tsx` met history-adapter.

### Beveiliging
- `?preview=true` en `PUBLIC_SANITY_VISUAL_EDITING_ENABLED` verwijderd: daarmee kon iedereen drafts zien.

### Gewijzigd
- Deploy-workflow volgens `_standards/DEPLOY.md`: features via PR naar `staging` (branch deploy op `staging--everymedia.netlify.app`), gebundelde releases naar `main`. Branch protection op `staging`.
- `netlify.toml`: geen build bij commits met alleen documentatie.

### Beveiliging
- `npm audit fix` (zonder force); `ajv@8` override voor build-compatibiliteit
- Veilige bumps: studio SEO/link plugins; overrides `undici` / `@fastify/busboy`
- Swiper 11 → 14 (critical prototype pollution)
- `@sanity/assist` 3 → 6; `sanity-plugin-note-field` → 3
- Openstaand: 1 critical `decompress` via `@sanity/document-internationalization` 6 (vereist Sanity/React major)

### Toegevoegd
- Mediablok (`blockMediaGallery`) is nu een Swiper-carousel met vorige/volgende-knoppen (echte `<button>`s met aria-label, zichtbare focus, disabled aan begin/eind) en optionele autoplay met pauzeknop; geen autoplay of slide-animatie bij `prefers-reduced-motion`
- Image Gallery krijgt dezelfde toegankelijke pijlknoppen (gedeelde `lib/carousel.ts` + `CarouselNav.astro`)
- Studio: uitleg en validatie bij video-URL-velden (directe Vimeo-bestandslink i.p.v. vimeo.com-paginalink)

### Opgelost
- Studio: documenteditor crashte (`useEffectEvent is not a function`) doordat `@sanity/assist` 6 React 19.2 vereist; terug naar `@sanity/assist` 5.0.4 (React 18 + Sanity 3)
- Doelgroepenblok: horizontale scroll werkte niet in productie (ook niet op live); lightningcss vouwde `animation` + `animation-timeline` samen tot een vorm die Chrome negeert. Nu losse longhands
- Doelgroepenblok: werkt nu ook zonder scroll-driven animations (Firefox, oudere Safari) en bij `prefers-reduced-motion` als swipebare rij; titel uit het CMS wordt getoond; video vult de kaart; hoogte schaalt met het aantal doelgroepen; toetsenbordfocus scrolt naar de kaart
- Swiper-carousels (galerij, afleveringen, projecten) zaten elkaar in de weg via de globale `.swiper`-selector
- Video: autoplay-loops respecteren `prefers-reduced-motion`; MP4-video zonder autoplay krijgt player-knoppen; geen externe placeholder-poster meer; MIME-type wordt niet meer geforceerd
- Text-blok: titel verdween als `hideTitle` nooit was aangeraakt
- Video- en Image-blok zonder gekozen formaat vallen terug op „page” (anders ongestyled)
- Netlify productie-404: SSR `.netlify` na build naar repo-root kopiëren (in `npm run build`)
- i18n: `prefixDefaultLocale: true` zodat `/nl/...`-routes werken (was 404 lokaal)

### Onderhoud
- `.github/dependabot.yml`: wekelijkse updates naar `staging`, gegroepeerd (Astro, Sanity, minor/patch).
- Astro 5 → 7; `@astrojs/netlify` 6 → 8
- Studio: React `compiler-runtime` Vite-alias; DI gepind op 3.3.3
- Ongebruikte imports/variabelen opgeruimd (astro check hints)
- Projectdocumentatie volgens Code-standaard: README, CHANGELOG, AGENTS, CLAUDE
- Node 22 (`.nvmrc` + `netlify.toml`)
- `.claude/` toegevoegd aan `.gitignore`
- Security-audit verplaatst naar `docs/SECURITY_AUDIT-2025-12.md`
- Tokens uit `astro-app/.env.example` gehaald (placeholders)
- Vite-alias `react/compiler-runtime` → `react-compiler-runtime` (React 18 + Sanity build)
- `@types/react-dom` vastgezet op bestaande versie (`^18.3.7`)
- Netlify-site `everymedia` gedocumenteerd; CD-blokkade private org-repo genoteerd
- Root `npm run build` script (workspace astro-app) voor Netlify
- Font-paden Antarctica: `/fonts/...` i.p.v. `../../public/fonts/...`
- Netlify: geen `@netlify/plugin-astro` (bestaat niet); publish `astro-app/dist`

## [2025-12]

### Toegevoegd
- Netlify-configuratie en preview-URL handling
- Preview mode en verbeterde link handling

### Gewijzigd
- Dependencies bijgewerkt (Sanity, Astro, packages)
- Styles/layout componenten (header, blocks) op `Mieras-Fixes-for-Live`
- Sanity Studio URL-configuratie
- Remote images (cdn.sanity.io) in Astro image config

### Verwijderd
- Vercel-afhankelijkheid en -config
- Netlify Astro plugin (later opnieuw via adapter)

### Beveiliging
- Security audit uitgevoerd (zie `docs/SECURITY_AUDIT-2025-12.md`)

## [2025-07]

### Toegevoegd
- HeroHomePage-updates

### Gewijzigd
- Styles en layout diverse componenten
- Feedback-/designfixes (`mieras-edit`)

## [2025-06]

### Gewijzigd
- Preview-wijzigingen en Studio URL bijgewerkt

## [2025-04]

### Toegevoegd
- About- en contactpagina’s; volledige pagebuilder
- Cookie consent

### Gewijzigd
- Design- en sheet-fixes
- Studio build-fixes

## [2025-03]

### Toegevoegd
- Initiële Sanity CLI-setup en schema’s
- Astro frontend met homepage en Sanity-koppeling
- Pagebuilder-secties; studioHost
