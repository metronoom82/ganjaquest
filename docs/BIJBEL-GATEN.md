# Wat de bijbel vraagt en wat het spel doet

De Budmaster-bijbel (`game_bible.md`) is de spelontwerp-bron voor dezelfde wereld die Ganja Quest
uitvoert. Deze lijst legt naast elkaar wat er in de bijbel staat en wat er in het spel zit, zodat
"vul aan" een lijst is en geen gevoel.

Stand: 21 december 2026. Wat in deze ronde is bijgebouwd staat er als **nu gebouwd** bij.

## Wat er staat

| bijbel | wat er gevraagd wordt | in het spel |
|---|---|---|
| §0 lore | één kans, €1.000, ticket óf leven | ja — proloog, spaardoel, weegschaal |
| §1 geld | contant bij je, spaarpot thuis, huur €15/week, schuld €50 | ja — telefoonbalans, spaarpot, huur en schuld rekenen af |
| §2 structuur | elke plek één mechanic, één emotie | ja — zes plekken met eigen checks |
| §3 de wereld | Sluisdam, Rotgors, Zandhoek; trein als enige verbinding | ja — hub, tweede stad, trein met kaartjes |
| §3 backstage-route Graai | bij het kraakpand een route achter het doek verdienen | **nu gebouwd** — deur boven bij Lepel, joint backstage op het festival |
| §3 beroving op straat | straatdeal kan fout gaan: helft van je contant kwijt, spaarpot veilig | **nu gebouwd** — riskante deal plus tweede check om los te komen |
| §3 de kust | Zandhoek is de boulevard aan zee | **nu gebouwd** — eigen scherm als aankomst |
| §4 week & tijd | één bezoek per plek per week, events op plek en tijd | ja — weeklimiet (`useSpot`) en drie getimede events op week + moment |
| §5 personages | Bikkel, Wieltje, Toeter, Duit, Lepel, Stekker, Bandje, Vlinder, Stempel, Hakkie & Beukie, Graai, Sub | ja, met één afwijking: Duit zit in het jeugdhonk en Bandje in de metalclub |
| §6 fotolijstje | vier foto's, elk met eigen skill | ja |
| §7 beat 1–4 | proloog, beatdown, ochtend, skatewedstrijd, het zakje | ja |
| §7 beat 5 week-loop | kleine beetjes bij contacten, netwerk groeit | ja — klusjes, kleine deals, vertrouwen |
| §8c weekverzoeken | één cast-verzoek per week, €10–40, betalen of weigeren | **nu gebouwd** — de vaste pool van zes |
| §9 festival | vrienden verzamelen, eten, water, rust | ja — en het hoofddoel is nu echt: naar het optreden pas als álle uitgenodigde vrienden er staan. Het festival heeft twee kanten: bij je mensen op de camping, en op het terrein (poort, kraampjes, podium), zodat de knoppenkolom binnen het scherm blijft (`test/festival-kolom-test.js`) |
| §9 helpen als iemand te hard ging | telt mee voor de bende | **nu gebouwd** — helpactie plus een regel in het einde, en zolang er iemand zoek is ligt dat maatje op het gras (dezelfde sprite als jij na de klap) |
| §9 bonus | zelf achter het doek staan | **nu gebouwd** — joint backstage, en daarna het doek door het podium op |
| §9/§10 beloning | de wereld bestaat nog, je kunt doorspelen | **nu gebouwd** — doorspeelknop op het einde, stad en mensen blijven |
| §9 Koren / de maïskolf | de eindband met mascotte | ja |
| §10 einde | ticket of leven, wie er stond, wat je hielp | ja, met de hulp en de backstage erin |

## Wat er nog open is

| bijbel | wat er nog niet is | waarom het blijft liggen |
|---|---|---|
| §9 muntjes-economie | festivalmunten als eigen valuta | **nu gebouwd** — het festival heeft eigen munten (`festivalCoins`): bij de poort wissel je €5 voor 10 munten en terug, eten (12), water (6), de rookwedstrijd (6) en het shirt (16) betaal je in munten, en opruimen levert 10 munten op. Eten en water samen is precies één opruimbeurt plus één keer wisselen. Oude saves zonder het veld laden met 0 munten (`test/festivalmunten-test.js`, `test/balans-economie-test.js`) |
| §9 smokkelen en security | wiet de camping op, eruit gezet worden als quest | **nu gebouwd** — één poging bij de poort (N · DC 12): lukt het, dan is de rookwedstrijd gratis; mislukt het, dan sta je buiten de hekken met €8 boete en maar één knop (terugpraten, S · DC 13, dat altijd ergens uitkomt) (`test/smokkelen-test.js`) |
| §9 merch en de rookwedstrijd | kraampjes, joint-rollwedstrijd | **nu gebouwd** — de joint-rollwedstrijd (6 munten inleg, één worp op steady hands, 18 munten als de joint heel blijft) en het merchkraampje: een Koren-shirt van 16 munten dat in je rugzak belandt en op het eindscherm terugkomt (`test/rookwedstrijd-test.js`, `test/merch-test.js`) |
| §9 cd en Winamp | de cd van het optreden in je eigen Winamp | **nu gebouwd** — de cd krijg je alleen als je zelf op het podium stond; het nummer speelt in Winamp en de cd staat in je rugzak |
| §9 voorprogramma (Japans) | in het Japans heeft de band een voorprogramma dat je kunt ontmoeten en waar je muziek van krijgt | **nu gebouwd** — alleen zichtbaar als de taal Japans is; de demo komt in Winamp en de cassette ligt daarna in je rugzak |
| §9 voorprogramma op het podium | het voorprogramma speelt op hetzelfde podium, met eigen personages | **nu gebouwd** — *Dreadlock Kitten*: dreadlock-kitty als zanger, twee gitaren, bas, drums en turn-tables in `Spel/voorprogramma-optreden.js`, op het doek van `koren-finale.webp` (knop in het Japans, `test/voorprogramma-band-test.js`) |
| §9 romantiek op de camping | Vlinder als ze bestaat | **nu gebouwd** — zodra je Vlinder op het festival gevonden hebt, kun je haar achter de tent opzoeken; dat moment geeft je rust en staat op het eindscherm (`test/vlinder-camping-test.js`) |
| §4 getimede events | events op plek én tijd, gemist is gemist | **nu gebouwd** — de klok telt momenten (elk eerste bezoek aan een plek is een half dagdeel: ochtend, middag, avond, dag 1–7) en er is een kleine agenda met drie momenten die maar één keer bestaan (`test/getimede-events-test.js`). De hub toont de klok in de kop en de agenda van de week in het paneel |
| §2 modi | hardcore met harde deadline, vrijspelen zonder | **nu gebouwd** — op het introscherm kies je de speelmodus. Vrijspelen kent geen deadline; hardcore eindigt in week 6 als je het festival dan niet gehaald hebt, met huur €20 in plaats van €15 (`test/modi-test.js`, `test/balans-document-test.js`). De balans is herrekend: zie `docs/BALANS.md` §8 |
| §10 NG+ | opnieuw beginnen met behouden skillz | **nu gebouwd** — het eindscherm biedt NG+ naast doorspelen en helemaal opnieuw; skillz, oefening, aanleg, foto en Vlinder blijven, geld en vlaggen gaan terug naar de beginsituatie. Balans volgt later, zoals afgesproken |
| §8 Het Schrift | diegetische skill-invoer | **nu gebouwd als scherm** — `Spel/schrift-closeup.js`: een notitieboek (J of de hubknop) met je aanleg en oefenstreepjes, de plekken die je deze week zag en je laatste worpen met uitslag. De invoer zelf blijft automatisch; dit is het schrift eromheen (`test/schrift-test.js`) |

| §3 zwartrijden | kaartmachine: kopen óf zwartrijden; zonder kaartje een keten van twee checks en een gesprek met Stempel (praten / betalen / wegrennen) | **open — afgesproken 21 dec, nog niet gebouwd.** Wat de bijbel vraagt (§3, `TravelModule`): (1) bij de automaat kiezen voor zwartrijden — `Zonder kaartje instappen` bestaat al bij het station en op het tweede traject; (2) op de trein eerst 〔Optie〕 **DC 10**: weggeglipt = schoon de reis door, fout = Stempel voor je neus; (3) dan een keuzemenu: 〔Streetwise〕 **praten DC 12** (fout = terug in het menu), **betalen** (boete **€25**, hardcore **€40**) of **wegrennen** (trein stopt, boete + eruit gezet + 4 km lopen); (4) de boete is altijd meer dan het kaartje (€15 stadsrit / €24 doorgaand) en **nooit game over**. Wat er nu staat: geen ticket betekent bij de controle automatisch €57 schuld (€45 boete + €12 ritprijs) — één regel, geen keuze, geen ontwijkcheck, geen achtervolging. |
| §2 beelden per plek | elke plek een eigen illustratie | **nu gebouwd** — de drie skateplekken deelden `deal.webp`; nu heeft de inlinewedstrijd `skate-contest.webp`, het park van Wieltje `skate-vrij.webp` en de tweede stad `skate-nacht.webp` (`test/skate-beelden-test.js`) |

De bedragen, kansen en deadlines staan bij elkaar in `docs/BALANS.md`; daar staat ook
wat er scheef is en nog doorgerekend moet worden.

## Hoe dit bijgehouden wordt

De bijbel is één bestand van 48 kB in de Budmaster-set; deze lijst is de vertaling ervan naar de
staat van het spel. Wie iets toevoegt, zet de regel hier op *nu gebouwd* met de commit erbij — dan
blijft zichtbaar dat "de bijbel is groter dan het spel" geen vaag gevoel is maar een telling.
