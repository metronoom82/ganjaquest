# Drive opnieuw gescand — wat er nu bij komt

Twee dingen gevonden. Het eerste is onschuldig, het tweede niet.

## 1. De losse Budmaster-kopie: klaar, en er zit niets nieuws in

**Bijgewerkt na de volledige scan:** de kopie is af (zes submappen, 336 items) en per map op
naam vergeleken. Alles komt overeen met de zips; alleen elf QA-platen zijn nieuw. De hele boom
staat in [`budmaster-inventaris.md`](budmaster-inventaris.md).

De oorspronkelijke bevinding, hieronder bewaard omdat de redenering klopt:

Er worden op dit moment bestanden los naar Drive gekopieerd (22:15–22:18 UTC). Op het moment
van scannen stonden er 26 in `ref_assets` en was de kopie bij `bg_morning_room` — nog bezig.

Ik heb de losse bestanden naast de zips gelegd die ik al had. Uitkomst: **op 10 na is alles
identiek.** Wat er in de zips zit en dus al in huis is, inclusief spullen die in het eerste
verslag niet met naam genoemd waren:

- `back_contest.png`, `back_home.png`, `back_morning.png`, `back_skatepark.png` — de vier
  achterlagen (43–200 kB);
- `bg_fight_alley_prev.png`, `bg_freerun_park_prev.png`, `bg_home_street_night_prev.png`,
  `bg_skatepark_night_prev.png`, `bg_vcr_room_prev.png` — voorbeeldjes naast de eindbeelden;
- 306 PNG's in totaal, niet 299.

Wat er **wel** alleen in de losse kopie staat: tien `n_*.png`- QA-platen (8,2 MB) uit de
delta-ronde — `n_bugs_overzicht`, `n_onderband_audit`, `n_polish_prev`, `n_sfeer_voor_prev`,
`n_sfeer_na_prev`, `n_sfeer_zoom`, `n_glints_zoom`, `n_walkstrip_prev`, `n_fix_stand_voor_na`,
`n_fix_fight_voor_na`. Dat zijn screenshots mét pijlen en tekst erop: welke lamp flikkert,
waar stijgt stoom op, wat er vóór en ná de polish veranderde.

Eén daarvan heb ik bekeken (`n_sfeer_voor_prev.png`): vier scènes geannoteerd met
"lantaarn: gloed + flikker", "neons flikkeren zacht", "damp-pluim beweegt omhoog",
"TV: ruis + flikker (VHS)", "stoorn boven kopjes", "slinger-lampjes twinkelen". Dat is geen
asset maar een **spec voor decorbeweging**, en die spec is de moeite van het bewaren waard —
zie punt 2.

Verder: `joint_rol_simulator_single_file.html` in de losse kopie is byte-even groot als in
deel 6 (1.800.956 bytes), dus dezelfde versie. `bg_fight_alley.png` heb ik bekeken: een avond
in een steeg met graffiti, afvalcontainer, scooter en één warme lamp — een locatie die wij
niet hebben, en een goede.

**Conclusie:** de losse kopie hoeft niet opnieuw te worden opgehaald. Laat hem rustig
aflopen; er zit niets in dat de zips niet hadden, behalve die tien QA-platen.

## 2. De echte vondst: de map `Spel` in Drive is géén kopie van deze repo

Ik heb de 75 items in de Drive-map `Spel` naast `Spel/` in de repo gelegd. Daar zit een
**tweede lijn van het spel** die niet in git staat:

- **19 bestanden alleen in Drive**, samen ~3,6 MB: `gq-local-pages.js` (156 kB),
  `skate-motion.js` (2,4 MB), `backdrop-motion.js` (782 kB), `achtergrond-sfeer.js` (5,5 kB),
  `wereld-klikken.js`, `speech-choice-ui.js`, `classic-ui.js`, `passage-ui.js`,
  `sluisdam-map-ui.js`, `venster-afwerking.js`, `object-afwerking.js`, `feest-wereldklikken.js`,
  `trein-gesprek-klikken.js`, `woonkamer-afwerking.js`, plus drie proefbestanden
  (`actie-wolk-proef.js`, `wieltje-proef.js`) en drie documenten
  (`LOKAAL-HERSTEL-v6.md`, `WOONKAMER-AFWERKING-v7.md`, `RAPPORT-DESKTOP-VISUELE-CONTROLE.md`).
- **Onze game verwijst er niet naar.** `Ganjagame-klassiek.html` noemt geen van deze modules;
  de repo heeft ze nergens. Er is dus geen kapot spel — het is een andere, completer lijn.
- `LOKAAL-HERSTEL-v6.md` zegt wat het is: een **v6-pakket** met `START.html` en een lokale
  brug (`gq-local-pages.js`) die de drie ingebedde HTML-pagina's via `srcdoc` laadt zodat ze
  onder `file://` de oorsprong van het hoofdspel erven. Met een eigen testverslag: 115
  UI-stappen tot het eindscherm, 192 scènegevallen (32 scènes × NL/EN/JA × twee formaten),
  45 savetests, 56 JS-bestanden syntaxschoon. En dezelfde documenten noemen al een **v7**
  (`WOONKAMER-AFWERKING-v7.md`).
- Het pakketmanifest in Drive is 41,1 kB tegen 35,8 kB in de repo — precies het verschil van
  die extra bestanden.

Kort gezegd: **de repo staat op de v5.1-lijn en in Drive staat een v6/v7-lijn die daar
voorbij is.** De vertaal- en Arabischslag van deze week zit in de repo; of die ook in de
Drive-lijn zit, is niet vast te stellen zonder de bestanden naast elkaar te leggen.

Daarom nu geen automatische actie: dit is een keuze, geen opruimklus. Opties:

| | wat het betekent |
|---|---|
| **A. v6-lijn redden** | 19 bestanden + 3 documenten ophalen en op deze branch in een eigen map `v6/` zetten, met een verslag van wat er anders is. Er wordt niets van v5.1 overschreven. |
| **B. Alleen de documenten** | de drie md's ophalen (20 kB) zodat de kennis in git zit; de code blijft in Drive. |
| **C. Laten** | Drive is de bron voor die lijn; niets doen. |

Wat ik hoe dan ook zou bewaren: de sfeerspec uit punt 1. `achtergrond-sfeer.js` in Drive doet
precies wat die platen aantekenen — een lichtmasker uit het beeld zelf, met een langzame
reflectie erover, en niets over acteurs of tekst. Dat is 5,5 kB aan code waar wij in de repo
niets tegenover hebben.
