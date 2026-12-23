# Balans — alle getallen op één rij

Dit document zet neer wat er in de code staat: bedragen, kansen, prijzen en
deadlines — en wat er aan herrekend is. Het begon als inventarisatie ("balans fixen
later"), en die later is nu geweest: de zeven scheve punten uit §8 zijn één voor
één doorgewerkt, met per punt een test. `test/balans-document-test.js` bewaakt dat
de getallen hieronder niet stilletjes van de code af gaan lopen.

Stand: 21 december 2026.

## 1. De grens

| wat | bedrag | waar |
|---|---|---|
| spaardoel (cash + pot) | **€1.000** | `canStartFestival()` |
| festivalbewijs | **€500** | `startFestival()`, eerst cash dan pot |
| treinreis naar de kust | **€24** | de reis, `journey` |
| je leven herstellen | max(€1.000, schuld + €15) | `renderChoice()` |
| schuld bij de start | **€50** | `INITIAL_STATE.debt` |
| huur | **€15 per week** (hardcore **€20**) | `huur()`, `endWeek()`; niet betaald = schuld +€15 (hardcore +€20) |
| stadsrit Sluisdam ↔ Rotgors | **€15** | hub |

## 2. Wat je per week kunt verdienen

| bron | bedrag | hoe vaak |
|---|---|---|
| klusje op een plek | 36 · 38 · 40 · 42 · 44 · 48 (+4 met de endurance-skill) | één actie per plek per week |
| kleine deal | **€60** bij succes, **€0** bij mislukken (S · DC 12) | één actie per plek per week |
| verkoop na de rave | €24 / €12 | per ravebezoek |
| weekverzoek van een cast-lid | €10 – €40 | één per week, en het kost je geld |
| getimede events | €10 – €15 | drie momenten in het hele spel |

Zes plekken per week, één actie per plek — drie in elke stad, dus voor alle zes
moet je één keer met de trein (€15). Wie alles dealt met S=5 (kans 70%) haalt
gemiddeld **±€252 per week** (zes keer 0,7 × €60); wie alleen klust zit op
**±€248** (36+38+40+42+44+48) en heeft geen risico. Het verwachte loon is dus gelijk: de
klus is zeker, de deal heeft de uitschieter en de kans dat je met lege handen
staat. Het theoretische maximum is €360.

## 3. Wat je per week kwijt bent

| post | bedrag |
|---|---|
| huur | €15 |
| stadsrit (heen of terug) | €15 |
| weekverzoek (als je betaalt) | €10 – €40 |
| eten en water | alleen op het festival, in munten |

Met huur en één treinrit eraf blijft er ±€220 per week over. Vanaf €0 naar €1.000 is dat **ongeveer vijf
weken** — mits je elke week alle zes plekken doet.

**Gemeten, niet geschat:** `test/playthrough-test.js` speelt de hele week-loop door op de
echte knoppen en komt op **€230 per week** (na huur, trein en de betaalde verzoeken) en het
spaardoel in **week 5**. Dat is de onderkant van de rekensom, met de zekere route (klussen)
in plaats van de gok (de deal).

## 4. Het festival, in munten

| post | munten | omgerekend |
|---|---|---|
| wisselen bij de poort | €5 → **10 munten** (en 10 munten → €5 terug) | 2 munten per euro |
| eten | 12 | €6 |
| water | 6 | €3 |
| Koren-shirt | 16 | €8 |
| rookwedstrijd, inleg | 6 | €3 |
| rookwedstrijd, winst | +18 | €9 |
| opruimen op de camping | +10 | €5 |
| boete van de security bij smokkelen (cash, geen munten) | **€8** | — |

Het minimum om het festival te halen is **18 munten** (eten + water). Dat is
precies één opruimbeurt (10) plus één keer wisselen (€5 → 10): je moet dus
allebei doen, en dat is de bedoeling — de munten zijn een eigen mini-economie,
geen sfeerartikel. Met shirt en rookwedstrijd erbij is het 40 munten. Met eigen
wiet (geslaagd smokkelen) is de inleg 0 en de winst nog steeds 18; word je
gepakt, dan kost dat €8 cash en sta je buiten de hekken.

## 5. De worpen

Een worp is d20 + stat (max 15) + 2 als je de skill hebt.

| check | stat | DC | gevolg |
|---|---|---|---|
| Kleine deal | S | 12 | €60 of €0 |
| Deal aan het hek | N | 12 | de helft van je contant kwijt bij mislukken (spaarpot blijft veilig) |
| Contact leggen | S | 12 | nieuw contact |
| Gesprek met Stempel | S | 12 | conducteur blijft vriendelijk |
| De deur boven (Graai) | S | 13 | backstage-route |
| Trek je los bij de beroving | D | 12 | wegkomen met €5 |
| Iemand overeind helpen | N | 12 | vriend gevonden op het festival |
| Smokkelen bij de poort | N | 12 | gratis rookwedstrijd, of €3 boete en buiten de hekken |
| Terugpraten bij de security | S | 13 | weer binnen |
| Rookwedstrijd | D | 12 | 18 munten |
| Inlinewedstrijd, per trick | T | 8 · 10 · 14 · 18 · 22 | punten |

Kans bij stat 5 (zonder skill): DC 8 = 90%, DC 10 = 80%, DC 12 = 70%, DC 13 = 65%,
DC 14 = 60%, DC 18 = 40%, DC 22 = 20%.

Kans bij het maximum (+17: aanleg 15 plus een skill): DC 18 is dan niet meer te
missen, DC 22 lukt in 80%. De ladder is dus zo gekozen dat de bovenkant voor een
volleerde speler een gok blijft in plaats van een automatisme.

## 6. De klok

Elk eerste bezoek aan een plek in een week is één moment. Drie momenten zijn een
dag; zeven dagen is een ronde. De klok loopt **door over de weken heen** — de dagen
drijven dus, en daarom hangen de agendamomenten aan de **week en het moment**, niet
aan een dag.

Agenda:

| moment | plek | wanneer |
|---|---|---|
| De kelder af | metalclub | week 2, avond (+€15) |
| Soep om twaalf uur | De Vrije Lepel | week 3, avond |
| Park na sluitingstijd | skatepark | week 4, avond (+€10) |

Je hebt per week twee avonden (het derde en het zesde bezoek), dus je moet die week
één van je avondbezoeken aan die plek besteden. De hub noemt de agenda van de week.

## 7. Hardcore

Hardcore is geen sfeerstand maar een krappere economie: de huur is **€20** in
plaats van €15, en de deadline is **week 6**. Wie dan het festival niet gehaald
heeft, krijgt het einde van de gemiste deadline. Wie het festival wél haalde
(`na-festival`) loopt niet meer tegen de deadline aan.

Met €20 huur en één treinrit blijft er ±€215 per week over: €1.000 is in vijf
weken haalbaar, dus er zit **één week speling**. Eén week laten liggen en je moet
diezelfde week dubbel zo hard werken — en dat kan niet, want elke plek is één
keer per week.

## 8. De zeven scheef-punten (allemaal herrekend)

Dit was de lijst om later door te rekenen. Alles is nu gedaan; elk punt noemt wat
er veranderd is en welke test het vasthoudt.

1. ~~**De agenda drijft.**~~ **Gefixt:** de agendamomenten hangen nu aan week +
   moment in plaats van aan een vaste dag, dus de klok mag drijven zonder dat een
   event onbereikbaar wordt. De dag blijft wel in de kop staan als sfeer.
2. ~~**Hardcore is niet krap.**~~ **Gefixt:** huur €20 in hardcore en de deadline
   van week 9 naar week 6. Dat is één week speling op een doel van vijf weken.
3. ~~**Klussen zijn een val.**~~ **Gefixt:** de mislukte deal levert niets meer op
   en de geslaagde €60. Verwacht is dat 0,7 × 60 = **€42**, precies het
   gemiddelde klusloon (€36–48 is samen €252 over zes plekken). De klus is
   zekerheid, de deal is de gok; ze zijn nu evenveel waard en de keuze is een
   keuze.
4. ~~**De smokkel is dubbel winstgevend.**~~ **Gefixt:** de boete is van €3 naar
   **€8** cash gegaan. Slagen levert nog steeds gratis meedoen (6 munten) plus 18
   munten winst; mislukken kost €8 en een extra worp om terug te komen. Verwacht
   is het nog licht positief — smokkelen mag lonen — maar niet meer gratis.
5. ~~**Het festival is goedkoop.**~~ **Gefixt:** eten 12 en water 6 (samen 18) is
   één opruimbeurt (10) **plus** één keer wisselen (€5 → 10). Je moet dus werken
   én geld meenemen, en het shirt (16) en de wedstrijd (6) zijn echte keuzes
   geworden.
6. ~~**Verzoeken zijn altijd nadelig.**~~ **Gefixt:** een verzoek is nu een
   **lening**. Je geeft €10–40, wint vertrouwen (twee stappen: contact + invite) en
   de **helft** komt de week erna terug op je telefoon. Nettokost €5–20 voor een
   vriend op het festival; weigeren kost geen geld maar wel die vriend. De **helft komt terug**
   in de week erna, als regel in `endWeek()`.
7. ~~**De stat-cap knelt.**~~ **Gefixt, en het probleem was het omgekeerde.** De
   cap (`min(15, stat)` plus +2 skill) houdt het maximum op +17, dus tegen DC 20
   hoefde een volleerde speler alleen maar 3 te rollen: 90%. De zwaarste worpen
   waren een automatisme, niet een risico. De trick-ladder loopt nu tot **DC 22**
   (8 · 10 · 14 · 18 · 22): 80% op het maximum, 20% voor een beginner. De cap
   zelf blijft 15 — die is niet het probleem.

## 9. Hoe dit bijgehouden wordt

Wie een bedrag, een DC of een deadline verandert, past deze tabel aan. De test
`test/balans-document-test.js` controleert de belangrijkste getallen tegen de
code, zodat het document niet losraakt van het spel.

## 10. De doorloop: kijken hoe het speelt

`Spel/playthrough-driver.js` is een speler in code: hij klikt de echte knoppen aan
(klussen, huur betalen, de trein, verzoeken, sparen, de weegschaal) en meet
onderweg de specs uit dit document. Twee harnassen gebruiken hem:

| harnas | wat het doet |
|---|---|
| `test/playthrough-test.js` | speelt de run headless en toetst de getallen (staat in de suite) |
| `Spel/playthrough-live.html` | hetzelfde, maar zichtbaar: het spel in een frame, de specs ernaast en elke klik in een log. Open `…/Spel/playthrough-live.html` en druk op **Start de run**. |

Wat de doorloop bijhoudt: het startbedrag tegen `INITIAL_STATE`, elk klusloon tegen
`spots[].pay`, de huur per weekwissel, de prijs van de trein, de verzoeken, de week
waarin €1.000 gehaald wordt, en of de weegschaal het bewijs van €500 afrekent en de
reis laat beginnen. Het festival en het eindscherm hebben eigen tests; de doorloop
stopt bij de weegschaal.

**Uitkomst (21 december 2026):** 89 klikken, €1.000 in **week 5**, €230 per week
gemiddeld, en alle specs groen. Voor hardcore (huur €20, deadline week 6) betekent
dat één week speling — precies zoals in §7 bedoeld.
