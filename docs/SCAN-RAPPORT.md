# Scan- en shiprapport Ganja Quest v5 → v5.1

Uitgevoerd op de nieuwste versie (`Ganja-Quest-COMPLEET-v5`, map `Spel/`),
21 december 2026. Er is niets aan het spel zelf veranderd zonder dat het
opnieuw getest is: elke wijziging hieronder is met dezelfde testset
gecontroleerd.

## 1. Hoe er getest is

Er is geen browser in de testomgeving, dus ik heb de game **echt laten
draaien** in een DOM (jsdom 31 met een echte canvas-implementatie,
Node 22). Dat betekent: alle scripts worden geladen en uitgevoerd, schermen
worden opgebouwd, er wordt geklikt, en elke fout wordt opgevangen.

| Test | Wat het doet |
|---|---|
| `test/probe.js` | start de game, telt runtime-fouten, lijst alle globals |
| `test/scene-tour.js` | speelt **alle 32 scènes** via het ingebouwde testmenu, in nl/en/ja |
| `test/save-test.js` | 12 controles op save/load, waaronder kwaadwillende savebestanden |
| `test/ritual-frame-test.js` | laadt het ritueel in een iframe zoals in de game |
| `tools/build-pakket.py` | rekent het manifest opnieuw en bouwt de release-zip |

Start: `node test/scene-tour.js` (of `LANG_TEST=en node test/scene-tour.js`).

## 2. Resultaten

**Het pakket is intern consistent.** Van de 189 bestanden in
`PAKKET-MANIFEST.json` klopte elke SHA-256 en elk byteaantal.

**Geen syntaxfouten.** Alle JavaScript-bestanden komen door `node --check`.

**De game start met 0 fouten.** 118 globals, alle schermen bouwen op.

**Alle 32 scènes in drie talen: 0 JavaScript-fouten.**
De enige melding is een testartefact: jsdom heeft geen lay-out, dus een canvas
wordt 0×0 en `drawImage` weigert dat. In een echte browser is er lay-out en
gebeurt dit niet. Niettemin is een waarschuwing op zijn plaats: de code gaat
ervan uit dat `scene.clientWidth` nooit 0 is. Eén regel `if(!w||!h)return;`
bij de canvas-opbouw maakt dat waterdicht (aanbevolen, niet gedaan omdat ik
het niet in een echte browser kan naspelen).

**Save/load is degelijk.** 11 van de 12 controles slagen. De twaalfde is de
testomgeving zelf (jsdom geeft geen `localStorage` op een `file://`-origin),
geen spelfout. Wat ik heb bevestigd:

- eigen save valideert en komt er identiek uit (cash, week);
- versie 2 wordt geweigerd, verkeerd `format` wordt geweigerd;
- prototype-vervuiling (`__proto__`) wordt geblokkeerd;
- negatief geld, onbekend scherm, `null` en losse tekst worden geweigerd;
- een save blijft ruim onder de importlimiet van 200 kB.

Dat is beter dan de meeste indie-releases. Saves uit v5 blijven werken in
v5.1: het saveformaat is niet aangeraakt.

**Geen ongebruikt beeld.** Elke afbeeldingsverwijzing in de code wijst naar
een bestaand bestand, en elke webp/png/gif/mp3 in het pakket wordt ergens
gebruikt. Er is dus geen "dode" 5 MB aan plaatjes om te verwijderen — het
pakket is wat dat betreft al opgeruimd.

## 3. Wat er mis was (en nu is opgelost)

### 3.1 Twaalf scriptbestanden stonden dubbel — 3,4 MB

`backdrop-motion.js` (781 kB), `skate-motion.js` (2,4 MB!), `wieltje-proef.js`
(73 kB), `wereld-klikken.js`, `trein-gesprek-klikken.js`,
`feest-wereldklikken.js`, `actie-wolk-proef.js`, `passage-ui.js`,
`speech-choice-ui.js`, `sluisdam-map-ui.js`, `classic-ui.js`,
`achtergrond-sfeer.js`.

Deze worden door geen enkele pagina geladen. Ik heb van elk bestand elke
functie opgezocht in `Ganjagame-klassiek.html`: **100% van hun functies staat
al in de hoofd-HTML** (ze zijn daar eerder in ingebouwd). Ze zijn dus
verwijderd. Het pakket is 3,4 MB kleiner en het spel is aantoonbaar gelijk
(alle tests hierboven opnieuw gedraaid op de uitgepakte zip).

### 3.2 Het ritueel was stil

Het ritueel (grinder, vloeitje, rollen, aansteken) draait in een iframe en dat
iframe laadde de audiomodule niet. De kernmechaniek van het spel had dus geen
geluid. Nu gekoppeld via de centrale scènewissel (`setStage`) in
`ritueel-mechanicaproef.js`, met een veilige doorgeefluik naar de hoofdgame:

| Stap | Geluid |
|---|---|
| grinder | `grind` (bestaand) |
| vloeitje / vullen | `paper` (bestaand) |
| rollen | `paper` (bestaand) |
| sluiten | `paper` (bestaand) |
| aansteken | `lighter` (**nieuw**) |
| trekje | `smoke` (**nieuw**) |

Twee nieuwe geluiden zijn toegevoegd aan `game-audio.js`: een aansteker
(metaalklik + vlam) en een trekje (lucht + lage toon). Ze staan op de
bestaande effectenbus, dus de mixervolumes, mute en de aftel-beveiliging
gelden automatisch. Buiten de game (losse proefpagina) blijft het stil —
daar is geen hoofdgame om naar te sturen.

### 3.3 De Engelse vertaling was structureel stuk, niet "nog niet af"

Dit is de belangrijkste vondst van de hele scan. Het woordenboek heeft 1.356
Engelse regels en die zijn geschreven op **hele zinnen**. De lezer knipt een
alinea echter in pagina's **vóór** de vertaling, en de vertaler werkt op wat er
in de DOM staat. Elke pagina is dus een stukje zin, en een stukje zin matcht
nooit met een regel die de hele zin bevat.

Gevolg: van de 23 kale Nederlandse fragmenten die overbleven, bleek de
**volledige vertaling al in het woordenboek te staan** — bij 20 ervan. Er
mankeerde niets aan de vertaling; de volgorde was verkeerd.

Opgelost, in vier stappen:

1. **Vertaal vóór het pagineren.** `makePassages` is omwikkeld zodat de alinea
   eerst door `gameI18n.translate()` gaat en pas daarna in pagina's wordt
   geknipt. Eén wijziging, en alle 1.356 bestaande zinnen gaan meetellen voor
   verhalende tekst. Alleen weergave: savewaarden en de log blijven Nederlands.
2. **Half vertaalde lappen.** Waar een lange alinea maar voor een klein deel
   matchte, ontstond mengtaal ("of een conversation: waar begin je?"). Nu blijft
   zo'n alinea in het Nederlands staan en verschijnt hij in de gatenlijst — een
   zichtbaar gat is beter dan een half vertaalde zin.
3. **De titelkaart viel buiten het vertaalbereik.** `#gameTitleScreen` stond
   niet in de selector van de taalmodule, dus *Spelen*, *Instellingen*,
   *WERKTITEL* en de leus bleven in élke taal Nederlands. Dat is het eerste
   scherm dat een speler ziet. Toegevoegd, plus vertalingen voor de leus en
   `WERKTITEL`.
4. **Keuzeregels met een nummer** ("1. Bescherm jezelf") matchten niet omdat het
   nummer deel van de tekst is. De vertaler probeert nu ook zonder nummer.

Gemeten met `test/dutch-leak.js`, dat alle 32 scènes doorloopt in EN-modus en
elke schermtekst beoordeelt:

| | vóór | ná |
|---|---|---|
| Nederlandse schermtekst in EN-modus | 168 teksten, 4.609 tekens (**32,7%**) | **0 tekens (0,0%)** |

Daarna bleven er nog twee oorzaken over, allebei geen vertaalwerk:

5. **De leespagina's werden gecachet per scherm.** De cache-sleutel bestond uit
   titel, alinea's, knoppen en breedte — niet uit de taal. Een scherm dat al open
   stond bleef dus in de oude taal staan, hoe goed het woordenboek ook was. De
   taal zit nu in de sleutel en een taalwissel tekent het open scherm opnieuw.
6. **Die hertekening luisterde naar het verkeerde event.** De taalmodule stuurt
   `game-language-change` op `window`; de listener stond op `document` en werd
   nooit aangeroepen. Ook weer een regel, maar wel de reden dat de proloog na
   een taalwissel Nederlands bleef.

De laatste regels zaten in de proloog, de reisroute (een template met een
variabele erin) en twee dialoogscènes waarin de bron de zin als **losse
alinea's** aanlevert — conducteur Stempel en de Lepel-scène. Daar hoort elk
fragment een eigen woordenboekregel te hebben; de samengestelde zin intypen
helpt niet.

Eindstand, gemeten met `test/dutch-sources.js` (de gezaghebbende meting, die ook
half vertaalde tekst vangt): **0 onvertaalde bronteksten**. Met
`test/dutch-leak.js`: **0 tekens Nederlands op het scherm**.

Hetzelfde pagineringsprobleem gold voor het Japans; die vertaling profiteert
automatisch mee, maar heeft daarnaast een eigen beperking (zie §6).

## 4. Wat ik heb laten staan (bewust)

| Item | Waarom niet weggehaald |
|---|---|
| `Ritueel-spriteproef.html`, `Kaartjesautomaat-proef.html`, `Opening-skatepark-spel.html` | **Dit is productie-inhoud.** Ze worden als iframe geladen ("proef" is alleen de naam). Weghalen sloopt het ritueel, de kaartjesautomaat en de opening. |
| `demo-controller.js` | Wordt door `testmenu.js` dynamisch geladen voor de autoplay-rondleiding. |
| `achtergronden-herstel/ASSETS.json`, `sprites/frames.json`, `assets/ritueel/cafe-woonkamermaten-gespiegeld.json` | Worden door geen enkele code gelezen (dode configuratie; `ASSETS.json` noemt zelfs een `woonkamer.webp` die niet bestaat). Onschadelijk, en bruikbaar als dokumentatie van de bronmaten. Opruimen kan, maar levert niets op. |
| `DESIGNCONTROLE-HELE-GAME.md` | Ontwikkelaarsdocument. Staat niet in het speelpakket (het manifest slaat hem over) maar blijft in de repo. |

## 5. Aandachtspunten voor "shipbaar"

1. **Het testmenu zit in de release.** Achter het gereedschapspaneel zit
   `testmenu.js` met een scènekiezer en autoplay-rondleiding. Het is
   zorgvuldig gemaakt (het maakt een checkpoint en herstelt je save), maar een
   speler kan hiermee naar het einde springen. Overweeg het achter
   `?test=1` te zetten voor de openbare versie.
2. **Canvas van 0×0.** Zie §2: één defensive guard aanbevolen.
3. **`index.html` en `START.html` doen hetzelfde.** Twee startpunten is
   verwarrend; `START.html` is de bedoelde. `index.html` kan weg (of andersom).
4. **Geen service worker / offline manifest.** De game is volledig offline te
   spelen zodra hij uitgepakt is, dus dit is een nice-to-have, geen must.
5. **Echte browser-pass nodig.** jsdom bewijst dat de code foutloos loopt,
   maar niet dat het er goed uitziet of klinkt. Doe vóór het uitdelen één
   ronde in Edge/Chrome op Windows 11: geluid aan (aansteker, ritueel,
   radiostations), F11, Escape, save exporteren/importeren, één volledige
   ronde tot het einde.

## 6. Geluid: wat er al is en wat er nog bij kan

**Wat er al staat** (dit is meer dan de meeste games van deze omvang):

- 15 muziektracks met crossfade over twee slots en per track een eigen
  gain-correctie;
- vier bussen (master/music/sfx/ambience/ui) met een limiter op de master;
- 24 effecten, waaronder punch, takeoff, landing, air, grind, ticket, coin,
  door, boarding, pcboot, paper, board, bag, lighter en smoke;
- omgevingsbedden voor trein, menigte en station;
- een kort leitmotief per ontmoetingsplek;
- niet-talige "brabbel"-stemmen per personage (bewust geen echte stem);
- mengpaneel in het gereedschapspaneel, instellingen bewaard in
  `localStorage`, mute via M, pauzeren bij een verborgen tab.

**Wat ik zou toevoegen, in deze volgorde:**

1. **Omgevingsbedden uitbreiden** naar thuis (koelkast/ruis), café (gemurmel),
   rave (bas die door de muur komt) en festival (verre menigte). De techniek
   staat er al: `setAmbient(key)` kent nu alleen trein/menigte/station.
2. **Bladzijde-geluid in de lezer.** Bij het omslaan van een passage het
   bestaande `paper` gebruiken — dat maakt het lezen levendiger zonder nieuwe
   bestanden.
3. **Muziek ducken tijdens dialoog.** Als een personage brabbelt, de
   muziekbus 3 dB laten zakken. Eén `ramp()`-aanroep in de bestaande
   `babble()`.
4. **Eigen cue voor "ritueel voltooid"** in plaats van de generieke `success`,
   zodat de kernmechaniek zijn eigen beloning krijgt.
5. **Geluidstestpagina** in het gereedschapspaneel: alle cues achter elkaar
   kunnen afspelen. Dat maakt de eindcontrole in een browser tien keer sneller.

## 7. Wat er nu in de repo staat

```
START.html, LEESMIJ.txt     het speelpakket zoals het verspreid wordt
Spel/                       de game (bron)
dist/Ganja-Quest-COMPLEET-v5.1.zip    schone release (89,9 MB, 180 bestanden)
tools/build-pakket.py       manifest + zip bouwen en verifiëren
test/                       de vijf tests hierboven
docs/OPSCHONING-DRIVE.md    wat je in Drive kunt opruimen (497 MB dubbel)
docs/VERTAALGATEN.md        de resterende EN/JA-vertaalgaten, voluit
docs/SCAN-RAPPORT.md        dit rapport
```

Opnieuw bouwen na een wijziging:

```
python3 tools/build-pakket.py --version complete-v5.2
```

### 3.4 Japans en Arabisch (ronde 2)

Het Japans bleek niet alleen een vertaalprobleem. De motor gebruikte maar **500
van de 2.540 woordenboekregels** en sloeg elke regel **langer dan 64 tekens**
over — precies de lange verhalende alinea's. Beide limieten zijn weg; daarmee
gingen de Japanse gaten van 95 teksten naar 0.

Daarna kwam het Arabisch erbij, met vier dingen die verder gaan dan een woordenboek:

1. **Rechts-naar-links.** `document.documentElement.dir` schakelt mee, tekst en
   keuzeknoppen spiegelen, en er is een aparte opmaaklaag voor cijfers en tellers
   (`gameArabicFormat`) zodat bedragen en weeknummers leesbaar blijven.
2. **Taalkeuze in het startmenu** met `العربية（تجريبية）`; de keuze wordt bewaard
   en werkt ook na een herstart.
3. **De hulpvensters deden niet mee.** De ritueel- en hoverlabels hadden een
   eigen `en()?…:…`-truc en kenden alleen Nederlands en Engels. Ze lopen nu via
   dezelfde vertaler; de oude Engelse bewoordingen zijn uit de vorige commit
   overgenomen zodat er niets veranderde.
4. **Zinsgewijze terugval.** Een lange regel die maar half matcht, wordt nu per
   zin vertaald; in het Japans en Arabisch bepaalt het aantal achtergebleven
   Latijnse woorden of dat resultaat beter is dan het geheel.

Stand: Engels, Japans en Arabisch geven alle drie **0 onvertaalde bronteksten**
en **0,0% Nederlands op het scherm** in de 32-scène-tour.
