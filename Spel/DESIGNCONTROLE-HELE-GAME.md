# Ganja Quest — brede interface- en designcontrole

## Samenvatting
De volledige beschikbare scèneset is onderzocht: **32 scènes × 3 talen × 2 desktopformaten = 192 schermopstellingen**. Aanvullend zijn menu's, close-ups, kaartjesautomaat, stationsbord, computerprogramma's en een echte nieuwe speelronde gecontroleerd.

Twee extra visuele problemen zijn opgelost bovenop de eerdere designupdates:
1. De oude leesbalk met ‘← Vorige’ en paginateller bleef soms staan terwijl de Verder-knop al verborgen was. De volledige oude leesnavigatie blijft nu uit beeld. Lezen via scèneklik/toetsenbord en herlezen vanuit het pauzemenu blijven werken.
2. Het instellingenvenster was op 1280×720 circa 988 pixels hoog. Taalkeuze en terugknop vielen daardoor onder de vensterrand. Op kortere desktopvensters is de indeling nu compacter, met alle opties zichtbaar zonder scrollen. De bestaande menustijl is behouden.

## Dekking van de scènescan
Onderzocht op 1280×720 en 1920×1080 in NL, EN en JA:
- Introductie en confrontatie.
- Woonkamer, foto kiezen, geldzaken en keuzemoment.
- Inlinewedstrijd en Bikkels aanbod.
- Sluisdam en Rotgors.
- Alle zes contactlocaties.
- Stadsrit met en zonder gesprek.
- Rave.
- Acht festivalreisstadia: voorbereiding, station, coupé, controle, overstap, gemiste trein, instappen en tweede traject.
- Festival, camping en podiumtoestand.
- Festivalafloop, leven-herstellen-afloop en eindscherm.

De test gebruikt de bestaande scenelauncher als opstelling en echte scèneklikken om de lezer door te lopen. Het is een breedtecontrole, geen volledige route door elke keuzecombinatie. De pagina werd per scène opnieuw geopend om geheugenopbouw door opeenvolgende testopstellingen te vermijden.

### Resultaat van de 192 opstellingen
- Geen gemelde JavaScript-fouten.
- Geen onderzochte zichtbare knoppen buiten de viewport.
- Geen onderzochte knoppenmiddens achter de vaste rugzak.
- Geen horizontale overflow in de onderzochte informatie-/gesprekspanelen.
- De signalenlijst bevat ook opzettelijk zichtbare kaart- en festivallabels. Die zijn niet als 66 fouten geteld en niet blind weggehaald.
- Screenshots zijn daadwerkelijk bekeken van onder meer kaart, trein, stations-/overstapsituaties, rave, festival, podiumtoestand, festivalafloop en leven-herstellen-afloop. Niet alle 192 opstellingen zijn handmatig pixel voor pixel beoordeeld.

## Aanvullende uitgevoerde controles
| Controle | Bewijs/resultaat |
|---|---|
| Oude leesbalk | 21 scène/taalgevallen PASS: scèneklikken lezen door, balk onzichtbaar, save gelijk, pauzemenu/herlezen beschikbaar |
| Hoofdinstellingen en pauzemenu | 6 taal/formaatgevallen opnieuw getest: geen horizontaal of verticaal scrollen in de geteste menuweergaven; instellingen terugknop bediend; pauzeren/hervatten verandert save niet |
| Kaartjesautomaat | Drie routes PASS: kiezen, betalen, sluiten/heropenen, kaartje pakken, save/load en afzonderlijk instappen; prijs eenmaal afgeschreven |
| Stationsbord | Bestaande controle opnieuw PASS: stadsrit, eerste/tweede traject, gemiste trein, openen/sluiten zonder effect, overstap lezen eenmaal voor bestaande 1 minuut, Escape |
| Computer | HTTP én lokaal bestand PASS: BIOS met klik overslaan, DOS-opdrachten/mappen, stats/skills, paginering, GANJA/Winamp met Escape terug, EXIT; save gelijk, geen JS-fouten |
| Fullscreen | Opnieuw PASS: native aan/uit, weigeringsafhandeling en echte startknop NL/EN/JA |
| Japanse keuzes | Werkelijke genummerde confrontatie-/eindkeuzes opnieuw PASS, terugschakelen NL en save-invariant |
| Echte speelronde | **115 UI-stappen PASS**, van nieuwe opening tot Mais-einde; twee echte save/reload/hervat-vergelijkingen, geen testscènes/demo of vastgezette dobbelstenen |
| Syntax | 55 JavaScriptbestanden + 4 inline blokken PASS |

De echte ronde eindigde in Zandhoek, week 6, €595, met Bikkel en Vlinder gevonden en eten/water/rust voldaan. Dit is één geldige route met beperkte festivalopkomst, niet het bewijs voor alle eindes.

## Eerdere verbeteringen die in de gecombineerde update blijven
- Alle acht rolrituelen beeldvullend zonder groene footerachtergrond.
- Geen vaste menuknop over gesproken tekst; Escape-menu behouden.
- Geen decorvreemde donkere uitgangsvlakken of oefenmarkeringen op contactlocaties.
- Geen dubbele zwevende ‘Geluid aan’-melding; bediening blijft in menu's.
- Uitgangsgebied wijkt alleen bij botsing met de vaste rugzak. Rugzakformaat en positie blijven behouden.

De voorgaande ronde bevatte 36 gerichte hotspot/taal/formaatcontroles, 12 gesprekstests, 24 ritueelweergavetests en 8 close-upopstellingen. Die zijn afzonderlijk vastgelegd; niet alle voorgaande tests zijn in deze laatste ronde nogmaals uitgevoerd.

## Mislukte controles en herstel
- Een eerste brede scan en een tegelijk lopende speelronde liepen vast in de testbrowser. De speelronde had toen 69 stappen vastgelegd en werd niet als PASS geteld.
- Daarna is de brede scan met verse pagina's voltooid en de volledige echte speelronde afzonderlijk opnieuw uitgevoerd: 192 opstellingen en 115 UI-stappen voltooid.
- De oude automaattest verwachtte nog een extra stationkeuzemenu dat de huidige UI niet meer toont. Een actuele kopie controleert dat menu alleen als het zichtbaar is. Spelmechanica niet aangepast om de test te laten slagen.

## Wat dit nadrukkelijk niet bewijst
‘Alles controleren’ is hier de volledige beschikbare scèneset plus de genoemde aanvullende tests, niet elke mogelijke speltoestand.
- Niet alle zijgesprekken, willekeurige uitkomsten, aankomsttijden, inventariscombinaties of vier eindevarianten opnieuw volledig doorgespeeld.
- Geen nieuwe Japanse volledige speelronde na deze laatste twee designfixes. De eerdere Japanse route en huidige JA-schermopstellingen/keuzetests zijn verschillende bewijzen.
- Japanse vertaling blijft redactionele bèta.
- Geen echte Windows 11- of Edge-uitvoering; browsertests draaien met Chromium op de testserver. Lokaal-bestandgedrag is voor de genoemde computercontrole wel getest.
- Geen certificering voor portret, extreem brede monitoren of alle Windows-schaalpercentages.
- Geluidsbediening is gecontroleerd, niet iedere audioclip opnieuw beluisterd.
- Dit is nog niet de volledige download-releasecertificering van een nieuw compact spelpakket.

## Levering en behoud
**Designupdate v5 is cumulatief** en vervangt de losse v2/v3/v4-updates. Bevat alleen de gewijzigde spelbestanden plus instructies/rapport; geen grote assets opnieuw nodig. Geen Python vereist.

De drie grote Google Drive-bewaarpakketten blijven ongewijzigd als eerdere bronbackup. Bewaar v5 erbij. Geen unieke assets of bronhistorie verwijderd. Browseropslag/saves afzonderlijk exporteren via het spelmenu.

### Belangrijkste bewijsbestanden
- `audit-interface/hele-game-scan.json`
- `audit-interface/menu-design-resultaat.json`
- `audit-interface/geen-oude-leesbalk-resultaat.json`
- `audit-interface/test-automaat-actuele-design.cjs`
- `audit-playthrough/design-hertest-resultaten.json`
- `audit-oplevering/computer-actueel.json`
- `audit-oplevering/fullscreen-actueel.json`
