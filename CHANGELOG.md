# Changelog

Nieuwste bovenaan, gegroepeerd per datum waarop het op `main` landde.
Deze repo werkt zonder pull requests: er wordt rechtstreeks naar `main` gepusht,
dus elke regel draagt de commit in plaats van een PR-nummer.

## Nog niet gemerged

Niets.

## 2026-11-29

### Gewijzigd
- Tab Verhaal volgt het verhaalmodel van Founding Sales: vijftien slides met één zin per slide, pillen die stap voor stap opbouwen en twee vraagslides. Het prototype staat alleen nog bij de oplossing (`23f2959`)
- "Slideshow" heet overal op de Elveda-pagina "presentatie", ook in het prototype, de interviewvragen en de resultaten (`23f2959`)

## 2026-11-28

### Nieuw
- Elveda-prototype op `/elveda`, achter een slot van vier cijfers (`ab1e657`)
- Tab Verhaal als eerste tab: acht slides die het product pitchen, links tekst en rechts het echte prototypescherm (`f3d1450`)
- Overzicht "Alle schermen" onderaan de Prototype-tab, live getekend uit de prototype-engine (`f3d1450`)
- Elke foto krijgt zijn eigen vorm via `SHAPEOF`, zodat buren nooit hetzelfde tonen (`e9e0849`)

### Gewijzigd
- Logo als SVG in plaats van een base64-PNG van 23 kB (`f3d1450`)
- Eén tekenstijl in het prototype; alle illustraties 30% kleiner (`b394899`)
- Tekeningen in de fototegels nog eens 30% kleiner (`ec400fc`)
- Beeldmerk op de deelkaart, hetzelfde teken als op het welkomscherm (`7fb74f1`)
- Beeldmerk uit de fototegels gehaald en vervangen door de bol, zodat het merk alleen nog staat waar Elveda zichzelf toont (`d293f26`)
- Beeldmerk op de linkkaart in de WhatsApp-weergave, op 84×50 in plaats van de 52×32 die klaarstond (`c58d557`)
- Illustraties gesynchroniseerd met de tekeningen uit het prototype (`ad35935`)
- Elke fototegel toont nu hetzelfde teken, drie gevulde stippen: de wisselende vormen maakten het raster te druk (`fdf2f83`)

### Verwijderd
- De krijtmachinerie `CRAYON`, `WOB`, `CRP` en `ILLD`: niets gebruikte ze nog (`b394899`)
- `SHAPES` en `SHAPEOF`, de vier wisselende vormen per foto: vervangen door één teken (`fdf2f83`)

### Beveiliging
- `/elveda` en alles eronder op `noindex, nofollow`, zodat het prototype niet in zoekmachines komt (`06e583e`)

### Docs
- `README.md`, `CHANGELOG.md` en `CLAUDE.md` toegevoegd; de README was nog de boilerplate van create-next-app

## 2026-07-28 en 2026-07-29

### Nieuw
- Voorstelpagina voor Borro op `/proposals/Borro1_26`, met de drie tracks en hun beelden

### Gewijzigd
- Copy en beeldformaten in de Borro-tracks bijgesteld (`c4b3a92`, `7da2ff3`, `41ba458`, `122eda7`)

### Opgelost
- Productiebuild liep stuk op het type van `CUSDIS_APP_ID` (`175d12b`)
- Afstand tussen de voorbeelden in Track 01 liep mis door `space-y` tegen `m-0` (`bfc7e23`)
