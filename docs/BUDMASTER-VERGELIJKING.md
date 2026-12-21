# Budmaster × Ganja Quest — wat we kunnen gebruiken

Conclusie vooraf, in één alinea: **Budmaster PRIME is de voorouder van Ganja Quest en wij zijn
verder.** De code hebben we niet nodig, de meeste beelden ook niet — we hebben dezelfde bron
al in een betere vorm in huis. Wat er wél uit komt: de huisregels en de art-style wet
(84 kB tekst, staat nu in `docs/budmaster/`), een handvol locaties die wij niet hebben, de
headless testharnas als losse tool, en één achtergrond op hogere resolutie. Dat is geen
tegenvaller: het betekent dat we 106 MB hebben doorgelicht en kunnen zeggen wat we laten
liggen, met bewijs.

---

## 1. Het is binnengehaald

De aanname dat dit niet kon, was fout. `download_file` van de Drive-connector **schrijft het
bestand naar de werkmap** (`google_drive/`), het levert geen base64 in het gesprek. Bewezen met
`achtergrond-sfeer.js` (5.482 bytes, geland, maat klopt met de Drive-listing) en daarna met alle
zes de delen.

| deel | binnen | uitgepakt | bestanden | commits |
|---|---|---|---|---|
| 1 gamecode | 0,7 MB | 1,0 MB | 18 | `81a422b` |
| 2 sprites | 9,4 MB | 8,9 MB | 231 | `8b96ab9` |
| 3 bg-A | 28,9 MB | 27,7 MB | 22 | `8d4b976` |
| 4 bg-B | 28,9 MB | 27,7 MB | 24 | `d983c3a` |
| 5 bg-C | 28,9 MB | 27,7 MB | 22 | `e9f58f6` |
| 6 uploads | 14,3 MB | 14,5 MB | 13 | `c51a6bf` |

Alle zes zijn met `zipfile.testzip()` gecontroleerd: geen beschadigde leden. Uitgepakt **buiten
de repo** (`/tmp/budmaster/`, 106 MB) zodat de repo niet groeit; de zips stonden in
`google_drive/` en zijn daarna opgeruimd — opnieuw ophalen is één connector-call per deel, de
id's staan in [`budmaster/MANIFEST.md`](../budmaster/MANIFEST.md). Per deel staat het verslag in
`docs/budmaster-deel<N>.md`, de ruwe scan in `budmaster/scan-deel<N>.json`.

Bewijs dat de volledige set klopt, uit `MANIFEST_FULL.txt` van Budmaster zelf: *"Gemaakt na
delta-f; deze set IS de huidige staat (incl. alle wijzigingen t/m delta-f — deltas toepassen is
NIET nodig)."* De vijf delta-zips in deel 1 zijn dus back-ups van tussenstanden, geen werk.

---

## 2. Wat er in zit (gemeten)

**Deel 1 — code.** `index.html` 314 kB, 7.026 regels, 22 scènes, alles in één bestand.
Verder: `test_harness.js` 62 kB (headless, Proxy-stub voor canvas), `game_bible.md` 48 kB,
`SKILL.md` 12,9 kB (art-style enforcer), `skate_mechanic_spec.md` 7,7 kB,
`sprites_checklist.md` 22,9 kB, `backdrop_prompts.md` 17,6 kB, `serve.py`, `tools/jpegmini.py`,
`tools/preview.py`, en de vijf delta-zips.

**Deel 2 — sprites.** 231 PNG's: `ref_assets/sprites/` met **104 losse RGBA-cellen** van
141–225 × 218–252 px (player walk/run/grind/brake/push/jump/punch/kick/hit/ko/bank/sit/talk,
plus 14 NPC's: hakkie, junk, kassa, conducteur, klant_a/b, lepel, mascotte, metalzanger, bandje,
duit, graai, beukie, bikkel), `sprites_new/` met 24 bronbeelden (`p_*`, `npc_*`, `gab_*`),
`sprites_v1_backup/`, en `sk34_sheet_v2.png` (1584×672).

**Deel 3–5 — achtergronden.** 68 PNG's, samen 83 MB. Twee formaten domineren: **1575×656**
(breed, 2,4:1 — de "onderband"-layout) en 1195×896; daarnaast een paar uitschieters:
`bg_festival_night_v5.png` **1824×1376** (3,7 MB, het grootste beeld van alles),
`sceneshot_*` op 1920×1080, `bg_kraakpand` 1575×656. Locaties: coffeeshop, festival (v1–v5),
kraakpand, rave night/indoor (v1–v2), straat (v1–v2), train interior (grimy/clean/station),
contest street/park, freerun park, skatepark night, strand, jeugdhonk, metal club,
morning room, vcr room, home street night, fight alley, weegschaal, draaitafel,
`bd_scene_idle`/`bd_scene_gang`, `bd_frame_idle`.

**Deel 6 — uploads.** 13 bestanden: 5 bronfoto's (JPG), 7 PNG-uploads waaronder
`Inline-Skate Sprite Animaties.png` en `Pixelkunstpersonageblad in 24 poses.png` (elk
1536×1024), `plaatje2.png` (1942×809), en één bestand dat **byte-identiek** is aan wat wij al
hebben: `ntS3…png` = `Spel/sprites/player-sofa-sheet.png`. Verder de
**Joint Rol Simulator** (1,7 MB, één HTML): een complete arcade-minigame met eigen
tekenlaag (`drawArcadeText`, `drawJointFrame`, `drawZippoFrame`, `drawHandPair`,
`drawGrinderFrame`), FX (`drawFxFrame`, `spawnFx`) en chiptune (`midiToHz`, `playTone`,
`playNoise`, `tickMusic`).

---

## 3. Wat Ganja Quest nu heeft (gemeten)

- 180 bestanden, 86,7 MB. 44 JS-modules + 5 HTML, 16 schermen:
  `intro, beatdown, home, skate, deal, hub, spot, homeMoney, train, rave, choice, journey,
  festival, endingFestival, endingLife, end`.
- **Beweging: al aanwezig.** `Spel/sprites/side-transparent.webp` is 1536×1024 met 24 frames
  (raster 6×4 van 256 px), de framecoördinaten staan in `Spel/sprites/frames.json` en de code
  kiest per truc een frame (`idx=5/6/…` voor air, grind, 180/360). Daarnaast
  `social-actions-clean.webp`: 6 rijen van 256 px, één rij per personage, met pose-cycli.
  Die twee bladen zijn **dezelfde bron** als Budmasters `Inline-Skate Sprite Animaties.png` en
  `Pixelkunstpersonageblad in 24 poses.png` — wij hebben hem al als WebP met minder gewicht.
- **Achtergronden:** 16 stuks, allemaal 1376×768 WebP van ~1,0–1,25 MB
  (cafe, camping, deal, festival, intro, koren-finale, metal, podium, rave, soup, station,
  street, train, trainClean, trainGrimy, youth) — plus 13 extra scènebeelden in `Spel/sprites/`.
- **Mechanieken die Budmaster ook heeft:** wedstrijd/contest (13 treffers), score (42),
  verkoop (5), weegschaal (11) — wij hebben ze, Budmaster heeft ze, geen gat.
- **Wat wij niet hebben:** een headless test. Geen harness, geen playthrough-test.

---

## 4. Het oordeel per categorie

| categorie | oordeel | waarom |
|---|---|---|
| **Huisregels & art-style** (`game_bible.md`, `SKILL.md`, `skate_mechanic_spec.md`) | **JA — overgenomen** | 84 kB vastgelegde beslissingen: lore, economie, week/tijd, personages, S.T.O.N.E.D.-skills, festival, eindes, UI/art-stijl, technische kaders, huisregels voor asset-versie en BG-registratie. Staat in `docs/budmaster/`. |
| **Headless testharnas** (`test_harness.js`) | **JA — als losse tool** | Wij hebben niets om een playthrough automatisch te draaien; dit laadt de HTML, stubbet canvas via een Proxy en dumpt spritesheets en backdrops. Bruikbaar als `tools/`, niet in het spel. Let op: het leest hard `/home/user/index.html` — pad moet parameter worden. |
| **Achtergronden die wij missen** (`strand`, `freerun_park`, `contest_park`, `skatepark_night`, `vcr_room`, `morning_room`, `fight_alley`, `draaitafel`, `home_street_night`) | **JA, per locatie** | Nieuwe plekken, geen vervanging van wat we hebben. Alleen overnemen als het verhaal die plek nodig heeft, en dan als WebP — niet als PNG van 2 MB. |
| **`bg_festival_night_v5.png` (1824×1376)** | **TWIJFEL — eerst naast elkaar** | Onze `festival.webp` is 1376×768 en 1,1 MB. v5 is 2× zo veel pixels én het grootste bestand van de set. Alleen doen als onze festival te zacht blijkt op groot scherm; anders is het 3,7 MB voor niets. |
| **De 104 sprite-cellen** | **NEE, op de NPC's na** | Speler-beweging hebben we al als twee WebP-bladen met dezelfde bron. Wat Budmaster extra heeft zijn 14 losse NPC-gezichten (hakkie, junk, kassa, mascotte, metalzanger…). Onze sociale set heeft 6 rijen; heb je meer gezichten nodig, dan zijn die 14 cellen direct bruikbaar. Anders: laten liggen. |
| **`index.html` (314 kB, 22 scènes)** | **NEE** | Eén bestand, geen i18n, geen save-validatie, geen modules, geen audio-mixer. Onze versie heeft vier talen, RTL, 8 ritueelmodules, 29 cues. Overnemen is achteruit. |
| **83 MB achtergrond-PNG's waar wij een WebP van hebben** | **NEE** | Zelfde onderwerpen (coffeeshop/cafe, festival, rave, straat, train, jeugdhonk, metal): onze WebP's zijn 1,1 MB tegen 2 MB PNG en passen bij de rest van de set. |
| **Joint Rol Simulator (1,7 MB HTML)** | **TWIJFEL — als stijlreferentie** | Onze 8 ritueelmodules doen hetzelfde met beeld. Interessant is de *procedurele* tekenlaag en de chiptune (`midiToHz`, `playNoise`): daarmee kun je SFX maken zonder MP3's — wij slepen 11 MB aan 29 cues mee. Alleen lezen, niets overzetten zonder ontwerpkeuze. |
| **Delta-zips b–f** | **NEE** | Back-ups van tussenstanden; de volledige set bevat ze al. |
| **`uploads/` bronmateriaal** | **NEE, behalve als bron** | Ruw user-materiaal dat al verwerkt is; één bestand is byte-identiek aan ons `player-sofa-sheet.png`. |

---

## 5. Wat dat oplevert, in gewicht

| | omvang |
|---|---|
| Budmaster totaal binnengehaald | 106 MB |
| daarvan direkt bruikbaar bevonden (documentatie) | 84 kB |
| kandidaten die nog een keuze vragen (locaties + 14 NPC's + v5) | ~12 MB, te verkleinen tot ~2 MB als WebP |
| wat we laten liggen | ~92 MB |

De winst zit dus niet in megabytes maar in **beslissingen die al genomen waren**: de art-regels,
de sprite-afmetingen, de BG-registratie-huisregel, het skate-ontwerp. Dat is precies het deel dat
je niet uit een plaatje haalt.

---

## 6. Werkorder (elk stap één commit)

1. **Klaar:** kennis overgezet naar `docs/budmaster/` (game_bible, SKILL, skate-spec,
   beide manifests) met een `LEESMIJ.md` erbij die zegt dat dit *bronmateriaal* is en geen
   canon van Ganja Quest.
2. **Testharnas:** `test_harness.js` naar `tools/harness-budmaster.js`, pad als argument,
   één droge run op onze `Ganjagame-klassiek.html` om te zien of het überhaupt laadt.
   Levert: voor het eerst een automatische controle in plaats van met de hand klikken.
3. **NPC's, alleen als de hub om meer gezichten vraagt:** 14 cellen → WebP met alpha →
   `Spel/sprites/` onder een eigen naam, met een index in dezelfde stijl als `frames.json`.
4. **Locaties, alleen als het verhaal ze nodig heeft:** per locatie beslissen, dan dat ene beeld
   naar WebP op 1376×768 en in `Spel/achtergronden-herstel/` met een regel in `ASSETS.json`.
5. **Niet doen:** `index.html` overzetten, de 104 cellen als set, de 83 MB PNG's, de delta-zips,
   de minigame-HTML.

Bij elke stap: eerst meten (afmeting, gewicht, waar het in de code gebruikt wordt), dan pas
kopiëren. Dat is ook de huisregel uit `ART_PREPRODUCTION_SKILL.md`: meten eerst, kunst tweede.

---

## 7. De losse kopie in Drive voegt niets toe

Op 21 december 22:15–22:18 UTC zijn dezelfde bestanden ook los naar Drive gekopieerd. Na
vergelijking met de zips: alles wat nieuw leek (`back_*.png`, `*_prev.png`) zat er al in — de
zips bevatten 306 PNG's, niet 299. Wat er écht alleen in de losse kopie staat zijn tien
QA-platen (`n_*.png`, 8,2 MB) uit de delta-ronde: geannoteerde screenshots die per scène
vastleggen welke lamp flikkert en waar stoom opstijgt. Die spec is waardevol, de bestanden
niet. Zie [`DRIVE-VERSCHIL.md`](DRIVE-VERSCHIL.md).

## 8. Herhaalbaar

```sh
# de zes delen opnieuw ophalen (id's in budmaster/MANIFEST.md), dan:
python3 tools/importeer-budmaster.py google_drive/ --uitmap /tmp/budmaster --commit
python3 tools/scan-budmaster.py /tmp/budmaster/deel1_gamecode     # losse scan
```

De zips blijven buiten git: 106 MB PNG hoort in Drive, niet in een repo waar de media al
bewust buiten staan. Wat in git hoort — de verslagen, het manifest, de tools en de kennis —
staat erin.
