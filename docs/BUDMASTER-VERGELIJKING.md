# Budmaster × Ganja Quest — wat we kunnen gebruiken

Stand: 21 december 2026. Dit document beschrijft de laatste Budmaster-build in
Drive, wat Ganja Quest al heeft, en hoe we per onderdeel beslissen wat overkomt.

## 1. Wat er in Drive staat

De map bevat één build, opgesplitst in zes delen. Alle zes hebben dezelfde
bouwdatum in de naam (`20261117`) en zijn vandaag voor het laatst aangepast, dus
dit is de laatste versie — er staan geen oudere of nieuwere Budmaster-builds
naast.

| deel | inhoud | grootte | Drive-id |
|---|---|---|---|
| deel1 | gamecode | 0,7 MB | `1PZYln_cyS94vz_hNHyEM2RiPNbUNoxsV` |
| deel2 | sprites | 9,4 MB | `1mZoO51xBaeB9qYaBaie9IgQP0gJNs6kG` |
| deel3 | achtergronden A | 28,9 MB | `1-Fiwl7LDZMkbxqSHjkY3fmodDWkBYTYg` |
| deel4 | achtergronden B | 28,9 MB | `1Bkib4vfgWyplwmLxO2NHS9H9uKy0RhIo` |
| deel5 | achtergronden C | 28,9 MB | `1UzEcYEZf-aDYD5ZiMYCwrcP-vLUF1onZ` |
| deel6 | uploads | 14,3 MB | `13s4akkBetfQKBrAo2hp37TL8OTKl-qFR` |

Samen ruim 110 MB, waarvan dus ~0,7 MB code en ~109 MB beeld. De verhouding
zegt meteen waar de winst zit: dit is in de eerste plaats een **kunstbibliotheek**,
geen codebibliotheek.

De map `final assets` ernaast bevat alleen de bewaarpakketten en de oude
Ganja-Quest-v5-release; daar zit geen Budmaster in.

## 2. Wat Ganja Quest nu heeft (gemeten, niet geschat)

| onderdeel | stand |
|---|---|
| schermen | 16 (`SCREENS` in de hoofdcode) |
| ritueel-scènes | 8 eigen modules: café, camping, thuis, metal, opening, rave, skate, trein |
| code | 44 JS-bestanden, 0,7 MB |
| beeld | 59 PNG (44 MB) + 48 WebP (30,6 MB) + 1 GIF |
| geluid | 15 muziektracks (11 MB), 29 cues, mixer met bussen en limiter |
| talen | Nederlands, Engels, Japans, Arabisch (RTL) |
| save | versie 1, gevalideerd, export/import |

Dat is de meetlat. Alles wat Budmaster doet en wij al doen, is geen winst; het
gaat om wat er **niet** in onze lijst staat.

## 3. De enige hobbel: de zip moet in de werkmap staan

De sandbox heeft geen route naar Google (alleen github/npm/pypi). De
Drive-connector kan een zip alleen als base64 in de chat terugsturen; 0,7 MB
wordt dan ~940.000 tekens en 110 MB is onmogelijk. Bestanden kunnen dus niet
zelf uit Drive worden gehaald.

Twee manieren om het alsnog te doen, beide één handeling:

1. **Sleep het zip-bestand in de chat.** Bijvoorbeeld deel1 (0,7 MB); voor de
   volledige scan alle zes.
2. **Zet de bestanden in de werkmap** (`/home/user/ganjaquest/budmaster/`), dan
   pakt de scanner ze ook.

Daarna is het één commando per deel, dat uitpakt, scant en vastlegt:

```sh
python3 tools/importeer-budmaster.py budmaster/ --commit     # alle zips, op deelnummer
python3 tools/importeer-budmaster.py budmaster/deel1_gamecode.zip --commit
python3 tools/importeer-budmaster.py budmaster/deel2_sprites.zip --commit --met-bestanden
```

`importeer-budmaster.py` pakt het deel uit naar `budmaster/deel<N>_<naam>/`, laat de
scanner erop los, schrijft het verslag naar `docs/budmaster-deel<N>.md` plus de ruwe
uitslag naar `budmaster/scan-deel<N>.json`, en legt precies dat ene deel als eigen commit
vast. Zo blijft de geschiedenis per deel leesbaar en groeit de repo niet in één klap met
106 MB. De zips en de uitgepakte bestanden blijven buiten git; alleen met
`--met-bestanden` gaan de uitgepakte bestanden mee.

Wat er per deel klaarstaat — namen, maten, Drive-id's — staat in
[`budmaster/MANIFEST.md`](../budmaster/MANIFEST.md).

Alleen scannen kan ook, zonder iets vast te leggen:

```sh
python3 tools/scan-budmaster.py budmaster/BUDMASTER_full_20261117_deel1_gamecode.zip
python3 tools/scan-budmaster.py budmaster/                       # hele map in één keer
```

De scanner leest alleen en verplaatst niets. Hij levert:

- bestanden per type met omvang;
- beeldafmetingen uit de bestandsheader (PNG, JPEG, WebP, GIF) — dus je ziet
  meteen of een achtergrond scherper is dan wat we hebben;
- **dubbele bestanden** via SHA-256 tegen `Spel/` (zelfde inhoud, andere naam);
- **zelfde bestandsnaam, andere inhoud** — de interessantste categorie;
- functies, schermnamen en element-id's uit de code, met het verschil tegen onze
  eigen namen.

## 4. Beslisregels (vooraf vastgelegd, zodat we niet per bestand hoeven te twijfelen)

| categorie | regel |
|---|---|
| identiek bestand (zelfde hash) | weggooien, hebben we al |
| zelfde naam, andere inhoud | naast elkaar leggen en de scherpste/beste versie houden; nooit blind overschrijven |
| beeld dat wij niet hebben | kandidaat: eerst kijken of het bij de huidige stijl past, dan pas inzetten |
| code die wij niet hebben | lezen; overnemen alleen als het een systeem is dat we missen (en dan opnieuw aansluiten op save, i18n en audio) |
| code die wij al hebben | laten liggen — onze versie is verder (4 talen, savevalidatie, mixer) |
| ruwe uploads (deel6) | bronmateriaal, niet direct inzetten; eerst Deterministisch verkleinen naar WebP zoals bij `achtergronden-herstel` |

Belangrijk: Budmaster is van vóór de vertaal- en opslagslag van Ganja Quest.
Code overnemen betekent dus altijd opnieuw aansluiten, nooit inpluggen.

## 5. Wat we op voorhand verwachten (aannames, te bevestigen met de scan)

Deze punten zijn **niet** gemeten — ze volgen uit de bestandsstructuur en uit wat
er in onze eigen code staat (onze hoofdcode begint met de regel
`BUDMASTER PRIME — standalone milestone prototype`, dus Ganja Quest is eruit
voortgekomen).

- **Achtergronden (deel3–5, 87 MB):** de grootste kans. Onze map
  `achtergronden-herstel` suggereert dat we eerder achtergronden hebben
  hersteld; als Budmaster de originelen op hogere resolutie heeft, is dat
  directe kwaliteitswinst.
- **Sprites (deel2, 9,4 MB):** waarschijnlijk personages en props. Onze map
  `sprites` is 21 MB, dus wij hebben meer volumen — de vraag is of Budmaster
  versies heeft die wij missen of die scherper zijn.
- **Uploads (deel6, 14 MB):** ruw materiaal, mogelijk nooit verwerkt. Interessant
  als bron, niet als kant-en-klaar asset.
- **Code (deel1, 0,7 MB):** qua omvang vergelijkbaar met wat wij hebben. De
  verwachting is dat wij hier weinig missen, maar de scanner wijst het uit —
  juist omdat onze versie sindsdien vier talen, een save-systeem en een
  audiomixer heeft gekregen.

## 6. Volgorde van werken zodra de bestanden er zijn

1. `scan-budmaster.py` op deel1 → systeemverschil in kaart.
2. `scan-budmaster.py` op deel2 + deel6 → sprites en uploads, met dubbelen.
3. `scan-budmaster.py` op deel3–5 → achtergronden met afmetingen ernaast.
4. Per categorie een keuze in dit document zetten, met de reden erbij.
5. Pas daarna bestanden overzetten, in een aparte commit per categorie, zodat
   je altijd terug kunt.

## 7. Wat dit plan expliciet niet doet

- Het kopieert niets uit Drive zonder dat jij het bestand aanlevert.
- Het vervangt geen bestaande Ganja-Quest-assets op naam alleen.
- Het trekt geen conclusies over kwaliteit zonder de afmetingen en dubbelen
  gezien te hebben.
