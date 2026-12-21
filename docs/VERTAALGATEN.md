# Vertaalgaten

Gemeten met twee tests die alle 32 scènes doorlopen:

- `node test/dutch-sources.js` — de gezaghebbende meting. Vangt elke tekst die de
  vertaler als *bron* te zien krijgt en er nog Nederlands uit komt (ook half vertaald).
- `node test/dutch-leak.js` — de schermmeting: hoeveel van de zichtbare tekst nog
  Nederlands is als de taal op Engels staat.

## Engels — klaar

| meting | uitkomst |
|---|---|
| onvertaalde bronteksten | **0** |
| Nederlandse schermtekst | **0 tekens van 14.292 = 0,0%** |

Vóór deze ronde was dat 32,7% Nederlands op het scherm. De laatste gaten zaten in
de proloog, de reisroute (een template met een variabele), conducteur Stempel en
de Lepel-dialoog — die staan in de bron als losse alinea's, dus elk fragment heeft
een eigen woordenboekregel nodig.

## Japans — nog open

Na dezelfde reparatie blijft er in het Japans dit over: **16 teksten, 639 tekens**
(was 95 teksten / 3.125 tekens). Het zijn vooral lange verhalende alinea's:

- stelt hij zich voor. Hij heeft even tijd voor een praatje.
- Inlinewedstrijd. Jouw beurt 1 van 3. Bikkel blijft voor.
- Bij je: €120 · Spaarpot: €0 · Schuld: €50 · Week 1
- Op dit moment: €120 op zak en €0 in de spaarpot.
- Vrienden bij de band: 0 · niemand uit je kring.
- Bikkel neemt de leiding. Jouw beurt 1 van 3.
- Schuld: €50. Wie je onderweg hielp: niemand.
- “Op weg naar Sluisdam? Wie ken jij daar?”
- €120 bij je · €0 gespaard · schuld €50.
- €0 bij je · €0 gespaard · schuld €50.
- “De Vrije Lepel was nooit van hem.”
- Met je mee: niemand uit je kring.
- €120 bij je · €0 in de spaarpot
- Bikkel neemt de leiding. Jouw
- Je bent arm. Aan het begin
- Trein naar Sluisdam

Twee dingen om te weten voordat je hieraan begint:

1. De Japanse module slaat **regels langer dan 64 tekens over** en gebruikt maar
   **500 woordenboekregels per ronde** (`selectDictionary` in `game-language.js`).
   Precies de lange alinea's vallen dus buiten de vertaling. Dat is code, geen tekst.
2. De rest vraagt een moedertaalspreker: toon en aanspreekvorm bepalen of het
   natuurlijk leest.

## Zo meet je het opnieuw

```
node test/dutch-sources.js   # 0 = geen enkel gat meer in het Engels
node test/dutch-leak.js      # 0,0% = geen Nederlands op het scherm
LANG_TEST=ja node test/scene-tour.js   # gatenlijst voor het Japans
```

