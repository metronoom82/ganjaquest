# Balans — alle getallen op één rij

Dit document zet neer wat er nu in de code staat: bedragen, kansen, prijzen en
deadlines. Aan de balans is **niets veranderd** — dit is de inventarisatie zodat
"balans fixen" later een invuloefening is en geen speurtocht. `test/balans-document-test.js`
bewaakt dat de getallen hieronder niet stilletjes van de code af gaan lopen.

Stand: 22 december 2026.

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
| kleine deal | **€55** bij succes, **€10** bij mislukken (S · DC 12) | één actie per plek per week |
| verkoop na de rave | €24 / €12 | per ravebezoek |
| weekverzoek van een cast-lid | €10 – €40 | één per week, en het kost je geld |
| getimede events | €10 – €15 | drie momenten in het hele spel |

Zes plekken per week, één actie per plek — drie in elke stad, dus voor alle zes
moet je één keer met de trein (€15). Wie alles dealt met S=5 (kans 70%) haalt
gemiddeld **±€250 per week**; wie alleen klust zit op **±€252** (zonder
endurance) en heeft geen risico. Het theoretische maximum is €330.

## 3. Wat je per week kwijt bent

| post | bedrag |
|---|---|
| huur | €15 |
| stadsrit (heen of terug) | €15 |
| weekverzoek (als je betaalt) | €10 – €40 |
| eten en water | alleen op het festival, in munten |

Met huur en één treinrit eraf blijft er ±€220 per week over. Vanaf €0 naar €1.000 is dat **ongeveer vijf
weken** — mits je elke week alle zes plekken doet.

## 4. Het festival, in munten

| post | munten | omgerekend |
|---|---|---|
| wisselen bij de poort | €5 → **10 munten** (en 10 munten → €5 terug) | 2 munten per euro |
| festivaleten | 8 | €4 |
| water | 4 | €2 |
| Koren-shirt | 12 | €6 |
| rookwedstrijd, inleg | 6 | €3 |
| rookwedstrijd, winst | +18 | €9 |
| opruimen op de camping | +12 | €6 |
| boete van de security (cash, geen munten) | −€3 | — |

Het minimum om het festival te halen is **12 munten** (eten + water): één keer
opruimen of €6 wisselen. Met shirt en rookwedstrijd erbij is het 30 munten, en
de wedstrijd geeft 12 munten netto terug. Met eigen wiet (geslaagd smokkelen)
is de inleg 0 en de winst nog steeds 18.

## 5. De worpen

Een worp is d20 + stat (max 15) + 2 als je de skill hebt.

| check | stat | DC | gevolg |
|---|---|---|---|
| Kleine deal | S | 12 | €55 of €10 |
| Deal aan het hek | N | 12 | de helft van je contant kwijt bij mislukken (spaarpot blijft veilig) |
| Contact leggen | S | 12 | nieuw contact |
| Gesprek met Stempel | S | 12 | conducteur blijft vriendelijk |
| De deur boven (Graai) | S | 13 | backstage-route |
| Trek je los bij de beroving | D | 12 | wegkomen met €5 |
| Iemand overeind helpen | N | 12 | vriend gevonden op het festival |
| Smokkelen bij de poort | N | 12 | gratis rookwedstrijd, of €3 boete en buiten de hekken |
| Terugpraten bij de security | S | 13 | weer binnen |
| Rookwedstrijd | D | 12 | 18 munten |
| Inlinewedstrijd, per trick | T | 8 · 8 · 12 · 16 · 20 | punten |

Kans bij stat 5 (zonder skill): DC 8 = 90%, DC 12 = 70%, DC 13 = 65%, DC 16 = 50%,
DC 20 = 30%.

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

## 8. Wat er nu scheef staat

Bewust niet gefixt — dit is de lijst om later door te rekenen.

1. ~~**De agenda drijft.**~~ **Gefixt:** de agendamomenten hangen nu aan week +
   moment in plaats van aan een vaste dag, dus de klok mag drijven zonder dat een
   event onbereikbaar wordt. De dag blijft wel in de kop staan als sfeer.
2. ~~**Hardcore is niet krap.**~~ **Gefixt:** huur €20 in hardcore en de deadline
   van week 9 naar week 6. Dat is één week speling op een doel van vijf weken.
3. **Klussen zijn een val.** Ze zijn gegarandeerd (€36–48) maar de deal levert
   verwacht €41,5 op met 30% kans op mislukken. Alleen bij lage S is klussen
   beter; daarna is de "veilige" route altijd de mindere.
4. **De smokkel is dubbel winstgevend.** Slagen betekent gratis meedoen én 18
   munten winnen; mislukken kost €3. De verwachte waarde is sterk positief.
5. **Het festival is goedkoop.** 12 munten voor eten en water is één opruimbeurt.
   De munten zijn vooral sfeer, geen economie.
6. **Verzoeken zijn altijd nadelig.** Je betaalt €10–40 en krijgt vertrouwen dat
   nergens in geld is uit te drukken. Wie wint wil, weigert alles.
7. **De stat-cap knelt.** `min(15, stat)` met +2 skill houdt het maximum op 17
   tegen DC 20: de zwaarste worpen blijven 30% — ook voor een doorgewinterde
   speler.

## 9. Hoe dit bijgehouden wordt

Wie een bedrag, een DC of een deadline verandert, past deze tabel aan. De test
`test/balans-document-test.js` controleert de belangrijkste getallen tegen de
code, zodat het document niet losraakt van het spel.
