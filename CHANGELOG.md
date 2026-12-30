# Changelog

Nieuwste bovenaan, gegroepeerd per datum waarop het op `main` landde.
Deze repo werkt zonder pull requests: er wordt rechtstreeks naar `main` gepusht,
dus elke regel draagt de commit in plaats van een PR-nummer.

## Nog niet gemerged

### Nieuw
- `/catan` Tips & Tricks: de vuistregels voor je startdorpen zijn nu een algoritme, met punten die je uit het hoofd telt. Gemeten op 1.800 borden wint een bot ermee 27,8%, met enkel stippen tellen 22,2%. Na te meten met `scripts/catan/regels.js`. De regel over schaarse grondstoffen is weg: een bonus daarvoor won niet vaker
- `/catan` Aan tafel en Sessies: elk advies wordt echt uitgespeeld. Vier bots spelen de twaalf beste plekken uit op jouw bord, de drie sterkste 800 keer. Voordien was het een schatting. Gemeten op 126 borden wint een bot met dit advies 35,7%, met de schatting 30,1% en zonder advies 25,3%
- `/catan` Puzzels: startdorpen, startwegen en Zelf zoeken komen uit een bank (`plekken.json`) waarvan elk antwoord is uitgespeeld
- `/catan`: tests voor de spelregels van de bots en voor het uitspelen
- `/catan`: animaties. Je zet wordt op het bord gespeeld (dorp valt, weg wordt getrokken, struikrover loopt), bij een fout volgt de beste zet, je rating telt op en na een stap of foutloze reeks is er een klein feestje. Staat 'minder beweging' aan op je toestel, dan blijft alles stil
- `/catan` Puzzels: leerpad met vijf stappen (nummers, grondstoffen, eerste dorp, tweede dorp, startweg). Een bordstap is klaar bij 4 juist van je laatste 5 nieuwe puzzels. Wie al 10 puzzels maakte zonder het pad, vindt het onderaan
- `/catan` Puzzels: elke fout eindigt met één regel voor aan tafel, en na je reeks zie je de laatste drie. De regels voor het midden en einde van het spel zijn nageteld in de puzzelbank
- `/catan` Puzzels: fouten komen ook op latere dagen terug, na 1, 3 en 7 dagen. Drie keer juist en de puzzel is geleerd. Bewaard in je browser, hoogstens 60 puzzels
- `/catan` Puzzels: een fout gemaakte puzzel komt na drie andere terug, met de antwoorden in een andere volgorde
- `/catan` Puzzels: puzzels volgen je rating (behalve Zelf zoeken), en bij bordpuzzels toont Hint de stippen (halve ratingwinst)
- `/catan` Puzzels: stop je na drie of meer puzzels, dan zie je je score per spelmoment en wat je best oefent
- `/catan`: Aan tafel. Neem een foto van je bord, kijk na wat de app leest, kies de ronde en zie de drie beste plekken voor je eerste of tweede dorp. Je kan het bord ook zelf invullen. Fotoherkenning via `POST /api/catan-foto` (Claude via Vercel AI Gateway)
- `/catan`: puzzelstuk als favicon en als icoon op je beginscherm
- `/catan`: homescreen met drie onderdelen. Sessies (nieuw: zet je twee startdorpen op vier vrije borden, met punten en feedback per dorp), Puzzels en Tips & Tricks (de cijfers en vuistregels die onder `/catan/bord` stonden)
- `/catan`: tegels in vlakke, felle kleuren zonder figuren, met het cijfer groot in het midden, gedeeld via `tegels.js`
- `/catan`: in Sessies en Puzzels zie je de stippen onder de cijfers pas na je antwoord
- `/catan`: nieuw design naar patronen van chess.com: donker thema, bord links en paneel rechts, menu met iconen (tabbalk op gsm), oordeel per zet van beste zet tot blunder, analyse na een sessie, rij met resultaten bij puzzels
- `/catan`: eindeloze Catan-puzzels per spelmoment (als eerste, midden, als laatste, startweg, halfweg, struikrover, eindspel) met de beste zet, uitleg en rating; `/catan/bord` als hulp aan tafel. Achter een pincode (`CATAN_PIN`). Simulator en puzzelgenerator in `scripts/catan/`

### Gewijzigd
- `/catan`: bij je tweede dorp waarschuwt de uitleg als een ander de beste plek vlak naast jou pakt wanneer je ze laat liggen
- `/catan`: de uitleg telt vrije bouwplekken nadat iedereen gezet heeft, en bij je eerste dorp staat voorop welke grondstof je straks tegenhoudt
- `/catan`: bij je tweede dorp zegt de uitleg welke grondstof je nog mist en de beste plek wel geeft
- `/catan`: bij je tweede dorp zegt de uitleg hoeveel vrije bouwplekken er op twee wegen liggen, bij de beste plek en bij die van jou
- `/catan`: rustiger ontwerp. Start toont het bord met één knop naar je volgende stap, iconen in één grijze lijnstijl, zeshoeken als voortgang in het leerpad, minder vette tekst, cijfers op één lijn, vaste maten voor letters, hoeken en afstanden, en beweging zonder stuiter
- `/catan` Tips & Tricks: één grote grafiek over ontbrekende grondstoffen, de andere cijfers compacter. Sessies legt de punten pas uit na je eerste bord
- `/catan` Tips & Tricks: tien vuistregels met hun gemeten cijfers, zeven voor je startdorpen en drie voor tijdens het spel. Wat niet gemeten is, staat apart
- `/catan`: sterkere bots. Opnieuw afgesteld door ze tegen elkaar te laten spelen; een nieuwe bot wint 36% tegen drie oude, bij toeval is dat 25%
- `/catan`: startgewichten opnieuw geschat op 320.000 partijen met de nieuwe bots. Een stip op een grondstof die schaars is op het bord telt nu zwaarder
- `/catan`: beurtpuzzels opnieuw gemaakt. Elke zet is 1.200 keer uitgespeeld, met de verborgen kaarten van de anderen telkens opnieuw geloot, en moet ook tegen drie andere speelstijlen winnen
- `/catan`: fouten die op latere dagen terugkomen uit de oude puzzelbank zijn vervallen, hun antwoord is niet met de nieuwe bots nagespeeld
- `/catan`: bord fijner getekend. Zandkleurige randen in plaats van blauwe, een vloeiende kust, kleinere fiches, en havens verder van de tegels met steigers tot aan de kust
- `/catan`: mobiele versie nagelopen. Dunnere straten, scorebord per speler, kortere titels, uitleg en winkans meteen bij het oordeel, lessen bovenaan voor wie begint
- `/catan` Startweg: antwoorden noemen de richting en tonen na je keuze welke plek daar ligt, in plaats van drie keer "Deze richting"
- `/catan`: Sessies toont bij je eerste dorp welk tweede dorp je daarna mag verwachten, bij jouw plek en bij de beste, met het verschil in cijfers
- `/catan`: Start heeft het huisje als icoon, Sessies de tegel

### Verwijderd
- `/ilona-christophe`: werkpagina van de trouwsite offline gehaald, samen met `/api/ilona-foto`, `/api/ilona-notes` en `/api/ilona-unlock`
- `/catan/bord`: de oude hulp aan tafel is weg, vervangen door Aan tafel met een foto

### Opgelost
- `/catan`: de zin over schaarse grondstoffen schreef de stippen van de beste plek aan jou toe
- `/catan` Sessies en Aan tafel: je eerste dorp kreeg een te lage score. De app liet je tweede dorp kiezen door een vuistregel, en die koos vaak slecht. Nu zoeken de partijen zelf uit welk tweede dorp er het best bij past. Drie borden uit een echte sessie staan als vaste test in `speel.test.js`
- `/catan` Puzzels: alle puzzels over het eerste dorp opnieuw nagespeeld met die berekening. Van de 144 hadden er 7 een fout antwoord en 15 geen duidelijke winnaar meer; die 22 zijn weg. Bij Zelf zoeken veranderde de beste plek in 11 van de 29. Fouten over een eerste dorp die op latere dagen terugkomen vervallen, de andere blijven staan
- `/catan`: Sessies en Aan tafel rekenen drie tot vier keer sneller, met dezelfde partijen en uitslagen. De eerste schatting draait niet meer op de pagina zelf, workers blijven klaarstaan, en jouw eigen plek laat niet langer de hele zoektocht opnieuw lopen
- `/catan` Puzzels: twee vuistregels over ontwikkelingskaarten afgezwakt. Uitgespeeld is een kaart ongeveer even vaak de beste zet als een weg
- `/catan`: de simulator kende de langste handelsroute soms niet of te laat toe, en deelde kaarten uit als de bank te weinig had
- `/catan` Startweg: de kant met de meeste stippen gold altijd als juist, terwijl ze uitgespeeld maar in ongeveer de helft van de gevallen de beste was
- `/catan`: een kustplek die enkel aan de woestijn grenst, kon je aantikken maar niet bouwen
- `/catan`: zet je als vierde twee dorpen na elkaar, dan telt de volgorde niet meer mee in je punten. Je sterkste dorp wordt eerst beoordeeld, het andere als aanvulling
- `/catan`: een tik op het bord toonde een groot geel vlak (focusrand die meeschaalde met het bord)

### Gewijzigd
- `/eprocurement`: Partena en ecodesign (FOD Volksgezondheid) naar Moeilijk na lezing van het bestek
- `/eprocurement`: Hoe starten? werkt vier oproepen uit (context, probleem, mogelijke oplossing, bestaat het al); bouwshift-tool naar Moeilijk
- `/eprocurement`: nieuwe tab Nu open: duurzaamheid; Nu open telt negen oproepen meer, met label Dienst/Levering/Werk, en twee verlengde deadlines verbeterd
- `/eprocurement`: Nu open: beide opdrachten van Leerpunt naar Moeilijk, met de bedragen uit het bestek
- `/ilona-christophe`: bruidstaart: meer ruimte tussen de taart en de namen, onder de namen en onder de navigatie (op desktop het meest)
- `/ilona-christophe`: bruidstaart in een ruimte met grijze muur die naar wit verschuift, groter in beeld, mat glazuur en een plastic bruidspaar
- `/ilona-christophe`: Bruidstaart: nieuwe schaduwen (kleinere lamp, hoger; één slagschaduw, en lagen, roosjes en bruidspaar werpen hun eigen schaduw). De taart ligt op het einde stil in plaats van te kantelen.
- `/ilona-christophe`: Bruidstaart is een film met path tracing, naar het glas van Tango: tolt van opzij, vertraagt en de camera blijft erboven zweven. Hogere lagen, en een beeldje van de bruidegom die de blonde bruid draagt. Tikken speelt opnieuw af.
- /ilona-christophe: witte bruidstaart met raytracing en bruidspaar, ringen lichtspot verwijderd.
- /eprocurement: Nu open telt vier nieuwe oproepen (Antwerpen, Leerpunt, De Gelukkige Haard, Vlaams EnergieBedrijf); verlopen oproep verwijderd.
- /ilona-christophe: draaiende ringen met raytracing en betere beweging.
- /ilona-christophe: ringen met raytracing zijn het standaardbeeld.
- /ilona-christophe: extra keuze met ringen in raytracing.
- `/eprocurement`: Nu open krijgt vijf oproepen erbij (VITO, ISPPC, VLAIO, BIPT, Enabel); verlopen oproepen zijn weg.
- /ilona-christophe: boeket uit de objecten gehaald.
- /ilona-christophe: objecten op het eerste scherm, met bruidstaart en boeket in 3D.
- /ilona-christophe: werkpagina opgekuist, start op Versie 1.
- /ilona-christophe: boektekst in Carolle schaalt mee met de pagina op mobiel.
- /ilona-christophe: licht reliëf op de ringen.
- /ilona-christophe: gravure onderaan de ringen.
- /ilona-christophe: ringen met ronder profiel.
- /ilona-christophe: ringen met echt profiel, diepere gravure en fijne krasjes.
- /ilona-christophe: ringen krijgen een studio-omgeving die meedraait met de spot, en contactschaduw.
- EProcurement: Hulpkas-oproep naar Moeilijk (veiligheidscertificaat bij de aanvraag); beste kans is nu Leerpunt.
- `/ilona-christophe`: lorem ipsum in de uitklapblokken van beide versies, in Libre Baskerville.
- `/ilona-christophe`: werkpagina gelijkgetrokken met het artefact: fotoboek met drie spreads, Tango met zacht zwart-wit en de hakken, nieuw RSVP-formulier, ringen met meedraaiende zachte schaduw, volledig scherm hersteld, mobiele weergave, knoppen herschikt.
- `/ilona-christophe`: decision log weg van de werkpagina.
- `/ilona-christophe`: werkpagina bijgewerkt: beslisde vragen naar de decision log, Content & tekst actueel, afgevallen inspiratie en ontwikkelaarsnotities weg.
- `/ilona-christophe`: lichtspot rond de ringen 20% sneller (10 s per ronde).
- `/ilona-christophe`: "Tot in Guéthary!" rechts onderaan; citaat in het fotoboek weg.
- `/ilona-christophe`: "Tot in Guéthary!" handgeschreven terug onderaan bij Carolle.
- `/ilona-christophe`: drie zwart-witfoto's in Tango (achter de pincode).
- `/ilona-christophe`: RSVP is alles of niets; keuze vrijdag/zaterdag weg.
- `/ilona-christophe`: nieuwe tekst in Tango ("We trouwen in Guéthary…", "Kom jij ook?"), met hoofdletters.
- `/ilona-christophe`: in Tango "scroll of veeg" en de datumregel onder de namen weg.
- `/ilona-christophe`: onderaan enkel "Ilona & Christophe", gecentreerd, in beide versies; monogram in Tango weg.
- `/ilona-christophe`: fotoboek als gescande magazine-spread: gedrukte tekst en een scherpe tafelfoto als ondergrond, brede vouw, foto's als platte collage van gelijke grootte.
- `/ilona-christophe`: fotoboek bij Carolle heeft twee volle spreads in plaats van drie.
- `/ilona-christophe`: overal "Ilona & Christophe", Ilona eerst; monogram I&C.
- `/ilona-christophe`: ringversie Draaien heeft dezelfde look als Lichtspot; goud lichter.
- `/ilona-christophe`: 3D-ringen niet meer gepixeld op schermen zonder retina (2× supersampling, canvas schaalt mee).
- `/ilona-christophe`: Carolle-boek met vijf foto's van het koppel en een handgeschreven datum; krabbels bij info en RSVP weg, naam in zwart, slotregel "Tot in Guéthary / xoxo Ilona & Christophe". `/api/ilona-foto` kent nu ook schoenen, tafel en koppel.
- `/ilona-christophe`: Carolle heeft een fotoboek om door te klikken (pijltjes, toetsen, vegen), foto's liggen plat op de spread; handschrift in Zeyada, losse schuine woorden met een getekende pijl.
- `/ilona-christophe`: lichtspot over de ringen draait trager (12 s per ronde), zachte schaduw onder de ringen.
- `/ilona-christophe`: realistischer open boek (kaft, paginablok, knik naar de rug), ringen met gravure en zachte schaduw, lichtspot als eerste versie. Nieuw: `/api/ilona-foto` geeft de foto's van het koppel alleen vrij met de pincode; ze staan in Blob, niet in deze repo.
- `/ilona-christophe`: twee versies van de ringanimatie in Tango (draaien, of stil met een cirkelende lichtspot en meedraaiende glans), te kiezen in het zijpaneel.
- `/ilona-christophe`: wireframe-toggle bij de versies; in Tango komen letters binnen zoals op tangoantwerp.com (lichte inkt, zachte staart), blokken faden in en uit bij het wisselen van scherm.
- `/ilona-christophe`: foto's zonder bordeaux randje.
- `/ilona-christophe`: licht van het open boek in Carolle opgemeten uit carolleservayge.com (neutraal papier, vouw in de laatste 12%).
- `/ilona-christophe`: open boek in Carolle hyperrealistisch: papierkorrel, buigende pagina's met diepe vouw, paginastapel, foto's gedrukt op het papier, schaduw op tafel.
- `/ilona-christophe`: Carolle toont twee foto's als open boek met een vouwlijn, zoals carolleservayge.com.
- `/ilona-christophe`: monogram C&I in Tango blijft op elk scherm naast elkaar staan.
- `/ilona-christophe`: ringen in Tango als echte 3D-render (three.js, gouden metaal, camera loodrecht erboven); getekende ringen als terugval zonder WebGL.
- `/ilona-christophe`: ringen in Tango getekend in CSS, echt loodrecht van bovenaf, met meedraaiende glans en stilliggende schaduw.
- `/ilona-christophe`: ringen in Tango loodrecht van bovenaf, uitgeknipt en rond hun eigen middelpunt draaiend (10 s per toer); de schaduw blijft liggen.
- `/ilona-christophe`: ringen in Tango draaien traag rond hun as in bovenaanzicht, zoals de borden bij Tango.
- `/ilona-christophe`: ringen in Tango staan stil op het bovenaanzicht, ze kantelen niet meer.
- `/ilona-christophe`: Tango opent met een video van twee draaiende gouden ringen; de namen staan eronder als tekst.
- `/ilona-christophe`: meer witruimte in Tango en Carolle (één ruimteschaal, 120px tussen secties, uitgelijnde randen).
- `/ilona-christophe`: getekende haken bij de krabbels in Carolle verwijderd.
- `/ilona-christophe`: krabbels in Carolle in Dawning of a New Day, een dunne, realistische pen-letter.
- `/ilona-christophe`: menu in Tango met gevulde bordeaux knoppen; de actieve knop is lichtbordeaux.
- `/ilona-christophe`: Tango opent met één centraal beeld met de namen eroverheen; Carolle krijgt krabbels in pen-letter met een getekende haak; menu, koppen en blokken in beide versies in Baskerville.
- `/ilona-christophe`: pincodescherm zoals Elveda (wazig glas over de pagina), met als titel enkel "Pincode". Opent vanzelf na vier cijfers.
- `/ilona-christophe`: Tango toont de namen groot op het eerste scherm; Carolle heeft één grote foto in plaats van een diavoorstelling en een volledig RSVP-formulier (dagen, dieetwensen).
- `/ilona-christophe`: versie Leo × Dribbble weg, Carolle is nu versie 2.

### Nieuw
- EProcurement: Nu open toont vooraankondigingen waarop je interesse kunt melden en opdrachten uit januari-maart vorig jaar.
- EProcurement: Nu open toont per oproep de waarde en de moeilijkheid (makkelijk, gemiddeld, moeilijk, gesloten, te laat) met reden, en een blok januari tot maart.
- `/ilona-christophe`: werkpagina voor de trouwsite van Christophe & Ilona (briefing, inspiratie, content, branding, drie versies, open vragen) met post-its zoals in FigJam die iedereen ziet. Achter een pincode (`ILONA_PIN`), op `noindex`. Post-its staan in Vercel Blob (`/api/ilona-notes`, `BLOB_READ_WRITE_TOKEN`). `/ilona&christophe` stuurt door. Gebouwd buiten deze repo (`~/Code/trouwilona&christophe/shaping/build.py`) en hierheen gekopieerd
- EProcurement: framework-bollen tonen uitleg bij klik, legende in kolommen.
- EProcurement: zestien soorten werk met AI als eigen soort, klikbaar framework, nieuwe tabvolgorde.
- EProcurement: tab Nu open met 31 lopende oproepen en hun deadline.
- EProcurement: bedragen voor juridisch advies, boekhoudsteun, plan-MER, DPO en notulen uit de gunningsberichten op publicprocurement.be.
- EProcurement: vijf nieuwe soorten werk als eigen sub-tabs plus Meer, Verhaal telt twaalf soorten en toont eerder dat gemeenten al AI kopen.
- EProcurement: acht extra soorten agentwerk uit een tweede zoekronde op publicprocurement.be (juridisch advies, boekhoudsteun, plan-MER, DPO, notulen, selectie, e-learning, evaluaties), 20 overheden die al AI kopen, en een extra Verhaal-slide.
- `/eprocurement`: schema dat toont hoe publicprocurement.be en TED samenhangen (slide 2 en Framework)
- `/eprocurement`: per soort werk 10 tot 20 echte opdrachten met links (85 in totaal, eerst 23), met gemeenten en lokale besturen apart en bovenaan
- `/eprocurement` herschreven als briefing voor een externe partner: tab Soorten werk met zeven categorieën, per categorie wat de overheid koopt, de markt per jaar, wat AI doet en echte opdrachten met links naar TED en publicprocurement.be. Framework met bedragen in de bollen, nieuwe tab Binnenkomen. Concurrentie en de interne decision log zijn weg
- `/eprocurement`: tab Framework met de kansen op twee assen (kopers en AI-deel), de cijfers van publicprocurement.be (3.157 publicaties, laatste jaar) en het verschil tussen de TED-API en publicprocurement.be. Mediamonitoring blijkt te dun; archief en bevraging staan bovenaan
- `/eprocurement`: onderzoek naar welke diensten Belgische overheden steeds opnieuw aanbesteden en die AI grotendeels kan doen. Verhaal, Kansen, Optie A, Concurrentie, Open vragen en Bronnen, op basis van de open TED-API. Zonder pincode, op `noindex`
- `/otto`: shaping-artefact over de eerste prijssimulatie van een biker in o2o Biker. Briefing, AS-IS als klikbaar prototype (fietshandelaar of webshop, loonruil of cafetariaplan), Open vragen, JTBD en drie versies om te testen. Achter een pincode (`OTTO_PIN`) en op `noindex`

### Opgelost
- `/otto` heet nu "De eerste simulatie (Otto workshop)", toont de echte foto van de Stromer ST1 en laat de Briefing-schermen zien in gsm-formaat, zodat ze niet meer bijgesneden worden
- `/otto`: de Briefing heeft een moment voor "Offertes vergelijken" zonder loonruil (cafetariaplan), en AS-IS en Prototype hebben een knop Fietsplan: Loonruil of Cafetariaplan
- `/otto`: de webshop in AS-IS volgt de echte pagina beter: maand/jaar-knop bij "Je bijdrage", de volledige Payflip-tekst, vering, "Verkoop door" en de ontbrekende specs
- `/otto`: elke versie toont de vergelijking leasen of zelf kopen, ook bij een cafetariaplan. Versie C (zelf rekenen) vervangen door "Besparing in de kijker": A met de besparing groen in de balken. Knop "Wireframe" weg
- `/otto`: loonruil rekent met echte bedragen in plaats van € 0 (Stromer ST1: € 69,46 netto, € 145,28 bruto, € 207,87 werkgever per maand; € 3.138,97 besparing). De vergelijking heet "Hoe komen we aan die cijfers?". Zonder loonruil verwijst een Payflip-blok naar de concrete besparing
- `/otto`: bij een cafetariaplan tonen de versies enkel het jaarbedrag uit het budget en het Payflip-blok, zonder netto-schatting of besparing. De fietsvergoeding staat in elke versie en rekent mee wat je per maand krijgt
- `/otto`: Versie B toont per type loonruil iets anders, met een dropdown "Type loonruil" bovenaan: bij bruto loonruil de exacte besparing, bij cafetariaplan of eindejaarspremie (nieuw derde fietsplan) een winstvork in procent met knoppen voor sector en woon-werk. Fietsvergoeding heeft snelknoppen € 0, € 0,21 en € 0,36 per km. Payflip-logo hersteld
- `/otto`: fietsvergoeding volgt de echte component in AS-IS en alle versies: euro links in het veld, een groen blok "+ € 86,40 netto/maand" zodra er een bedrag staat, rekenen met 4 weken per maand
- `/otto`: Type loonruil en Werkgever (privésector of non-profit) staan boven het prototype, niet in de kaart van Versie B. Uitleg-bullets, de addendum-zin en de woon-werkknop weg
- `/otto`: één prototype (Versie B, lease of zelf kopen) en enkel de webshop. Versie A en C, de offerte van de fietshandelaar en de knop Werkgever zijn weg. Briefing herschreven rond de Stromer ST1 in vijf momenten
- `/otto`: het prototype gebruikt bij loonruil de prijskaart van vandaag (netto groot, bruto eronder)
- `/otto`: het prototype toont enkel de detailberekening (cijfers en fietsvergoeding), zonder de rest van de webshoppagina en zonder versiekiezer
- Leidraad en Overzicht bleven leeg: het blok van Interview 1 sloot niet af, waardoor ze erin genest zaten

### Gewijzigd
- Miniaturen op de kaarten van de card sorting zijn faux UI in de stijl van het prototype: papier en inkt, een telefoon of venster dat van de rand loopt, fototegels
- De hele pagina spreekt de ondernemer aan met "je" in plaats van "u": Verhaal, de leidraad en de kaartteksten
- Tab Sessie heet Interviews en neemt Resultaten op. Subtabs: Interview 1 · Jeroen Bastaens, Overzicht en Leidraad. Het interview volgt de Notion-template: conclusie en next steps bovenaan, vragen links, antwoorden rechts. Onderzoek toont de eerste signalen bij K1, K3, K5 en K6

## 2026-11-29

### Gewijzigd
- Tab Verhaal is nu een reeks echte 16:9-slides in de huisstijl van het prototype (Newsreader, Inter, IBM Plex Mono, papier en inkt), met het beeldmerk rechtsboven. Emoji zijn vervangen door één set lijniconen, de fasen tonen taartjes, de vraagslides hebben grote aanhalingstekens. De deelslide toont de WhatsApp-deellink, en de drukke slide met prototype en voordelen is in twee gesplitst (`1770dbc`)
- Tab Verhaal volgt het verhaalmodel van Founding Sales: vijftien slides met één zin per slide, pillen die stap voor stap opbouwen en twee vraagslides. Het prototype staat alleen nog bij de oplossing (`23f2959`)
- "Slideshow" heet overal op de Elveda-pagina "presentatie", ook in het prototype, de interviewvragen en de resultaten (`23f2959`)
- Sessie en Interview zijn een tab: Regels, Onderneming, Vandaag, Discovery,
  Card sorting, Prijs per uitvaart, Afronden. De vragen staan bij de velden
  die ze invullen (`872aa9c`)
- Elke kaart in de card sorting toont het voordeel voor de gebruiker, niet
  alleen de featurenaam (`872aa9c`)
- Elke kaart krijgt een miniatuur van het scherm waar de feature over gaat
  (`MN`), zodat de ondernemer ziet wat hij sorteert. Alleen in de stapel; in
  de kolommen is de kaart weer een label (`872aa9c`)
- Alle drie de beeldmerken 20% kleiner: welkomscherm 175 naar 140 px via
  `.wel-mark`, deelkaart 62 naar 50%, linkkaart in WhatsApp 84x50 naar
  67x40 (`872aa9c`)

### Opgelost
- Dode regel `.wel-ic .logo` verwijderd: die klasse stond nergens in de
  markup, dus die maat deed niets. Het welkomscherm-logo zit in `ART[0]`
  (`872aa9c`)
- "Concept pas bij 3.6" wees naar een blok dat niet bestaat, nu 3.4
  (`872aa9c`)
- Tijden in de Sessie-tab tellen weer op: Discovery 29 min, Card sorting
  8 min, samen ± 55 min (`872aa9c`)

### Verwijderd
- Video-tab en `elveda-video.mp4` en `.jpg`: de video liep achter op het
  prototype en moest bij elke visuele wijziging opnieuw (`872aa9c`)

### Docs
- `CLAUDE.md`: huisstijl van het prototype als regel, beeldmerk ook op de slides, opbouw van `STORY` (`4e432bc`)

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
