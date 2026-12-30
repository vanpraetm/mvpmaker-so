# CLAUDE.md — mvpmaker.so

Regels en kaart van deze repo. Voor de persoonlijke werkafspraken geldt
`~/CLAUDE.md`; wat hier staat gaat over deze code.

## Harde regels

- **`public/elveda/index.html` is één bestand zonder build-stap.** Alle CSS en
  JavaScript staan inline, vanilla, geen framework en geen externe libraries.
  Hou dat zo. Geen imports toevoegen, geen bundler erbij halen.
- **Bewerk dat bestand gericht.** Het is ruim 1800 regels en er werken soms
  meerdere sessies tegelijk in. Lees het opnieuw van schijf vlak voor je iets
  wijzigt en schrijf het nooit in één keer helemaal weg.
- **Tekenconstanten staan boven `var PHOTOS=`.** `PHOTOS` bouwt zijn
  achtergronden op bij het laden. Staat een constante eronder, dan krijgt elke
  fototegel `d="undefined"`. Verplaats ze niet.
- **Het beeldmerk hoort alleen waar Elveda zichzelf toont**: welkomscherm
  (`ART[0]`, maat via `.wel-mark`), deelkaart, de linkkaart in WhatsApp en
  rechtsboven op elke slide van Verhaal (`#stLogo`), allemaal via `LOGOP`.
  Niet als illustratie tussen de foto's.
- **De huisstijl is die van het prototype.** Kleuren: papier `#eeebe5`, kaart
  `#f7f5f0`, inkt `#1b1a18`, grijs `#8a857c`, lijn `#e0dcd4`, groen `#2f7d4a`,
  rood `#c0392b`. Fonts: Newsreader voor koppen, Inter voor tekst, IBM Plex
  Mono voor kleine labels. Nieuwe onderdelen, ook de slides, volgen die.
- **Geen pincodes, sleutels of mailadressen in de code of in deze documenten.**
  `ELVEDA_PIN` en `RESEND_API_KEY` leven in Vercel en in `.env.local`.
- **`/otto` bevat geen o2o-codepaden en geen klant- of bikergegevens.** De repo is publiek; namen in het prototype zijn nep.
- **`/elveda`, `/otto`, `/eprocurement`, `/ilona-christophe` en `/catan` blijven op `noindex`.** De headers staan in `next.config.ts`.
- **Elke wijziging krijgt een regel in `CHANGELOG.md`.** Raakt ze de opzet, de
  routes, de env vars of deze regels, werk dan ook `README.md` en dit bestand
  bij in dezelfde commit.

## Waar wat zit

| | |
|---|---|
| Portfolio | `src/app/page.tsx` |
| Borro-voorstel | `src/app/proposals/Borro1_26/page.tsx` |
| Elveda-prototype | `public/elveda/index.html` |
| Pincode van Elveda | `src/app/api/elveda-unlock/route.ts` |
| Otto-artefact (o2o) | `public/otto/index.html`, screenshots in `public/otto/shots/` |
| Pincode van Otto | `src/app/api/otto-unlock/route.ts` (`OTTO_PIN`) |
| EProcurement-onderzoek | `public/eprocurement/index.html`, één bestand, geen pincode. Gebouwd buiten deze repo (`~/eprocurement`, `scripts/build_site.py`) en hierheen gekopieerd |
| Trouwsite-werkpagina | `public/ilona-christophe/index.html` en `insp/`. Gebouwd in `~/Code/trouwilona&christophe/shaping` (`python3 build.py` schrijft hierheen); niet hier bewerken |
| Pincode en post-its trouwsite | `src/lib/ilona-pin.ts` (`ILONA_PIN`), `src/app/api/ilona-unlock`, `src/app/api/ilona-notes` (Vercel Blob, `BLOB_READ_WRITE_TOKEN`) |
| Catan | `public/catan/index.html` (homescreen, Sessies, Puzzels, Aan tafel, Tips & Tricks), `model.js` (bord en gewichten), `sessie.js` (sessies en punten, test in `scripts/catan/sessie.test.js`), `foto.js` (van foto naar bord en advies, test in `scripts/catan/foto.test.js`), `vragen.js` (puzzels, uitleg, niveau en terugkerende fouten, tests in `scripts/catan/vragen.test.js` en `regel.test.js`), `pad.js` (leerpad in vijf stappen, voortgang in `localStorage` `catan-puzzels` onder `pad` en `les`, test in `scripts/catan/pad.test.js`), `herhaal.js` (fouten terug na 1, 3 en 7 dagen, `localStorage` `catan-herhaal`, test in `scripts/catan/herhaal.test.js`), `sim.js` (vier bots spelen een volledige partij, test in `scripts/catan/sim.test.js`), `speel.js` (speelt startplekken uit in Web Workers, voor Aan tafel en Sessies, test in `scripts/catan/speel.test.js`), `tegels.js` (kleuren van de tegels en de struikrover), `stijl.css` en `nav.js` (kleuren, knoppen en menu), `slot.js` (pincodescherm) |
| Startregels van Catan | De kaart "Vuistregels voor je startdorpen" in Tips & Tricks staat als code in `scripts/catan/regels.js` (test in `regels.test.js`). Wijzig je de regels, `model.js` of `sim.js`, meet dan opnieuw met `node scripts/catan/regels.js 1800` en pas de percentages op de kaart aan |
| Catan-puzzelbanken | `public/catan/zetten.json` (beurten, uit `scripts/catan/puzzels.js`) en `public/catan/plekken.json` (startdorpen, startwegen en Zelf zoeken, uit `scripts/catan/plekken.js`), samengevoegd met `bundel.js`; niet met de hand bewerken. Wijzig je `model.js` of `sim.js`, maak dan beide banken opnieuw (bij `speel.js` enkel `plekken.json`) en verhoog `BANK` in `index.html` |
| Pincode van Catan | `src/lib/catan-pin.ts` en `src/app/api/catan-unlock/route.ts` (`CATAN_PIN`, drie cijfers); zet ook het pasje voor de fotoroute |
| Foto van een Catanbord lezen | `src/app/api/catan-foto/route.ts` (Vercel AI Gateway, OIDC op Vercel, `AI_GATEWAY_API_KEY` lokaal). Altijd achter het pasje houden, elke foto kost geld |
| Formulier homepage | `src/app/api/resources-signup/route.ts` |
| Rewrite en noindex | `next.config.ts` |

## Elveda: hoe de pagina in elkaar zit

Een lifecycle-document met een tabstrip, klasse-prefix `lc-`. De tabs zijn
Verhaal, Probleem, JTBD, Onderzoek, Prototype en Interviews. `show(k)`
toont `#lc-<k>` en bewaart de keuze onder de sleutel in `KEY`; Verhaal is de
standaardtab.

De Interviews-tab (`#lc-sessie`, sleutel `sessie`) heeft subtabs via `showIv(k)`,
bewaard onder `IVK`: een tab per gevoerd interview (`#iv-1`, …), Overzicht
(`#iv-res`, de vroegere Resultaten) en Leidraad (`#iv-gids`). Een interview
volgt de Notion-template: conclusie en next steps bovenaan, wat wel en niet,
de geteste aannames, en het script met vragen links en antwoorden rechts.
Een nieuw interview is een nieuwe knop in `.ivtabs` plus een `#iv-<n>`-blok.

De Leidraad is de volledige gespreksleidraad en het invulformulier in een:
Regels, 1 Onderneming, 2 Vandaag, 3 Discovery (vier sub-blokken `.jb-g.sub`),
4 Card sorting, 5 Prijs per uitvaart, 6 Afronden. De vinkjes van de vragen
staan in `localStorage` onder `GK`, geïndexeerd op de volgorde van
`.guide tr[data-q]` in het document. Verander je die volgorde, verhoog dan `GK`,
anders staan de vinkjes van bestaande gebruikers bij de verkeerde vraag.

De kaarten van de card sorting komen uit `FEATURES`: `[id, naam, publiek,
voordeel]`. Het voordeel is de regel die de ondernemer leest, dus elke nieuwe
kaart krijgt er een.

Bij elke kaart hoort een miniatuur in `MN`, op id. `MN` is een tekenconstante
en staat dus boven `PHOTOS`, niet bij `FEATURES`, samen met zijn helpers
(`mB` balkje, `mT` fototegel, `mK`/`mO` selectie, `mH` hart, `mPH` telefoon,
`mDK` venster, `mGrid`). Het is faux UI van het scherm waar de feature over
gaat, in de stijl van het prototype: papier `#eeebe5`, kaart `#f7f5f0`, lijn
`#e0dcd4`, fototegels in warm grijs (`MP`), tekst als balkjes (`MF`). Een
telefoon of venster loopt van de rand. Het focuspunt staat in inkt `#1b1a18`;
groen en rood alleen als status. Teken op een viewBox van 100 x 62. De
miniatuur staat alleen in de stapel; in de kolommen is de keuze gemaakt en is
de kaart weer een label (`.board .card .mn{display:none}`).

De Prototype-tab draait een klikbare prototype-engine met drie persona's:
Familielid (`fam`), Beslisser (`dec`) en Ondernemer (`fd`). Er is maar één
instantie: `#app` met daarin `#screen`. `setApp(a)` wisselt van persona,
`renderStep()` tekent de huidige stap, en de `TRY`-map springt naar een
specifieke staat (`intro`, `upload`, `vote`, `create`, `export`, …).

De Verhaal-tab is een reeks 16:9-slides (`.st-slide`, maten in `cqw` zodat
alles meeschaalt). Elke slide in `STORY` heeft een label (`ey`), een kop (`h`)
en rechts één van drie dingen: `side` (pillen via `pills()`, met iconen uit
`ICON` en taartjes via `pie()`), `go` (een prototypescherm) of niets
(`solo`, met `q` voor een vraagslide).

Voor `go` leent Verhaal datzelfde `#app`-element: het verhuist met
`appendChild` naar de slide en gaat terug naar `#ptFrame` zodra de
Prototype-tab opent. Niet kopiëren, niet herschrijven — het is dezelfde node.

Vinkjes en ingevulde velden blijven in `localStorage` van de browser. Er is
geen database en niets wordt gedeeld tussen mensen.

## Commando's

```bash
npm run dev     # poort 3000
npm run build
npm run lint
npx tsc --noEmit
```

## Deployen

Push naar `main` deployt vanzelf naar productie. `vercel ls` verbergt de
deploys van `vercel[bot]`, dus controleer via
`gh api /repos/vanpraetm/mvpmaker-so/deployments`, en vergelijk daarna de live
HTML met `git show <sha>:<pad>` in plaats van af te gaan op de build-status.

## Stijl

Nederlands in commits, documentatie en alle tekst op de pagina's. Korte zinnen,
geen inspiratietaal. De volledige schrijfregels staan in `~/CLAUDE.md` onder
"Writing Voice".
