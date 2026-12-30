# mvpmaker.so

De persoonlijke site van Michiel Van Praet, plus de pagina's die daarnaast
meeliften: voorstellen voor klanten en prototypes achter een code.

Live op https://www.mvpmaker.so

## Wat erop staat

| Route | Wat het is |
|---|---|
| `/` | Portfolio: wie ik ben, wat ik bouw, en een formulier om een bron op te vragen |
| `/proposals/Borro1_26` | Voorstelpagina voor Borro, met drie tracks |
| `/elveda` | Prototype van Elveda, achter een slot van vier cijfers |
| `/otto` | Shaping-artefact voor o2o: de eerste prijssimulatie van een biker, achter een slot van vier cijfers |
| `/ilona-christophe` | Werkpagina trouwsite Christophe & Ilona met gedeelde post-its, achter een slot van vier cijfers (`ILONA_PIN`). Post-its in Vercel Blob via `/api/ilona-notes` |
| `/eprocurement` | Onderzoek: welke overheidsdiensten AI grotendeels kan doen, en welke een nieuw bedrijf kan winnen. Open, op `noindex` |

## Hoe het werkt

De site is een Next.js-app met de App Router. Twee dingen wijken af van een
gewone pagina:

**`/elveda` en `/otto` zijn geen React-pagina's.** `/otto` werkt net zo, met `public/otto/index.html`, `POST /api/otto-unlock` en `OTTO_PIN`; op localhost staat het slot uit.

**`/catan` ook niet.** `public/catan/` is één pagina om Catan te oefenen. Ze heeft vier onderdelen: Sessies (`#sessies`, spelregels en punten in `sessie.js`), Puzzels (`#puzzels`), Aan tafel (`#tafel`) en Tips & Tricks (`#tips`). Tests: `node --test scripts/catan/*.test.js`. Aan tafel verkleint je foto in de browser en stuurt ze naar `POST /api/catan-foto`. Die laat Claude het bord lezen via Vercel AI Gateway en bewaart de foto niet. `foto.js` maakt er een bord van. Het advies komt van `speel.js`: dat zet in Web Workers de overige dorpen en laat vier bots (`sim.js`) de beste plekken tot 800 keer uitspelen. Sessies beoordeelt je dorpen op dezelfde manier. Voor je eerste dorp proberen de partijen eerst uit welk tweede dorp er het best bij past; pas daarna tellen de 800 partijen voor de winkans. `model.js` maakt enkel de voorselectie en de uitleg; zijn gewichten komen uit 320.000 partijen (`scripts/catan/gen.js` en `fit.js`). Op Vercel meldt de route zich aan met het OIDC-token van het project; het team heeft AI Gateway-tegoed nodig. Lokaal is `AI_GATEWAY_API_KEY` nodig, zonder sleutel vul je het bord zelf in. Startpuzzels, startwegen en Zelf zoeken staan in `plekken.json`: `node scripts/catan/plekken.js <seed> <seconden> [zelf|weg]` speelt elk antwoord uit. Voeg de regels samen met `bundel.js`. Puzzels halfweg en in het eindspel staan in `zetten.json`: `node scripts/catan/puzzels.js <seed> <seconden>` speelt elke zet 1.200 keer uit en houdt alleen gevallen over die ook tegen drie andere speelstijlen duidelijk winnen. De bots stel je bij met `stem.js`, `ijk.js` legt het model naast gespeelde partijen, `cijfers.js` telt de cijfers van Tips & Tricks en `meet.js` meet hoe vaak het advies wint. Veranderen de antwoorden in de banken, verhoog dan `BANK` in `index.html`. Pincode via `POST /api/catan-unlock` en `CATAN_PIN` (drie cijfers), ook op localhost.

**`/elveda` is geen React-pagina.** Het is één statisch HTML-bestand,
`public/elveda/index.html`, met alle CSS en JavaScript inline en zonder
build-stap. `next.config.ts` zet een rewrite van `/elveda` naar dat bestand en
stuurt `X-Robots-Tag: noindex, nofollow` mee, zodat het prototype niet in
zoekmachines komt. Bewerken doe je rechtstreeks in dat bestand; een refresh
volstaat.

**Het slot is een API-route, geen echte beveiliging.** De bezoeker typt vier
cijfers, `POST /api/elveda-unlock` vergelijkt die met `ELVEDA_PIN` en antwoordt
`{ok:true}` of `{ok:false}`. De pagina onthoudt een geslaagde poging in
`sessionStorage`. Het houdt voorbijgangers tegen, meer niet: de inhoud van de
pagina staat gewoon in de HTML.

Het formulier op de homepage stuurt via `POST /api/resources-signup` een mail
met Resend naar mijn eigen adres. Geen database, geen opslag.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind 4 · Resend · gehost op Vercel

## Aan de slag

```bash
npm install
npm run dev
```

Daarna http://localhost:3000

Voor `/elveda` heb je lokaal een pincode nodig. Zet in `.env.local`:

```
ELVEDA_PIN=<vier cijfers naar keuze>
OTTO_PIN=<vier cijfers naar keuze>
CATAN_PIN=<drie cijfers naar keuze>
AI_GATEWAY_API_KEY=<enkel lokaal, voor de foto's van /catan>
```

Zonder die regel keurt de route elke code af, ook de juiste. Dit is een
wegwerpcode voor je eigen machine; de echte staat in Vercel onder Production.

Voor het formulier op de homepage heb je `RESEND_API_KEY` nodig.

## Commando's

| | |
|---|---|
| `npm run dev` | Dev-server op poort 3000 |
| `npm run build` | Productiebuild |
| `npm start` | Productiebuild draaien |
| `npm run lint` | ESLint |

## Deployen

Het Vercel-project is gekoppeld aan GitHub. Een push naar `main` deployt binnen
ongeveer twintig seconden naar productie. `vercel --prod` is alleen een
noodknop.

Let op: `vercel ls` toont alleen deploys die via de CLI gingen, niet die van
`vercel[bot]`. Wil je weten of een push gedeployd is, kijk dan aan de
GitHub-kant:

```bash
gh api /repos/vanpraetm/mvpmaker-so/deployments
```

## Mappen

```
src/app/
  page.tsx                      portfolio
  layout.tsx                    metadata, fonts
  proposals/Borro1_26/page.tsx  voorstelpagina
  api/elveda-unlock/route.ts    pincode van /elveda
  api/catan-unlock/route.ts     pincode van /catan
  api/catan-foto/route.ts       leest een foto van een Catanbord
  api/resources-signup/route.ts formulier van de homepage
public/
  elveda/index.html             het hele Elveda-prototype
  catan/                        Catan oefenen: sessies, puzzels, aan tafel en tips
  proposals/borro1/             beelden van de Borro-pagina
```
