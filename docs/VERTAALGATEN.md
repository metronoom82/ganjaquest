# Vertaalgaten

Vier talen: Nederlands (bron), Engels, Japans en Arabisch. Gemeten door alle 32
scènes te doorlopen en elke schermtekst te beoordelen.

| taal | woordenboekregels | nog Nederlandse bronteksten | Nederlands op het scherm |
|---|---|---|---|
| Engels | 1.233 | **0** | **0,0%** (0 van 14.292 tekens) |
| Japans | 2.540 | **0** | **0,0%** (0 van 9.919 tekens) |
| Arabisch | 333 | **0** | **0,0%** (0 van 12.809 tekens) |

De tijd dat hier "38 gaten" stond, is voorbij: dat waren geen ontbrekende
vertalingen maar een pagineringsfout. Zie `docs/SCAN-RAPPORT.md` §3.3.

## Wat er onderweg gerepareerd is

- **Vertalen vóór pagineren.** Het woordenboek staat op hele zinnen, de lezer
  knipt in pagina's. Zonder deze stap matcht geen enkele pagina.
- **De titelkaart** viel buiten het vertaalbereik en bleef in elke taal
  Nederlands — inclusief het opschrift `WERKTITEL`.
- **De paginacache** bevatte de taal niet, dus een open scherm bleef na een
  taalwissel in de oude taal staan. En de hertekening-luisteraar stond op
  `document` terwijl de taalmodule het event op `window` stuurt.
- **Japans gebruikte maar 500 van de 2.540 regels** en sloeg alles boven de 64
  tekens over. Precies de lange verhalende alinea's vielen dus weg. Beide
  limieten zijn weg.
- **Arabisch is erbij gekomen**, inclusief rechts-naar-links: `dir="rtl"`,
  gespiegelde tekstuitlijning en een `gameArabicFormat` voor regels met cijfers.
- **De hulpvensters** (rituelen, hoverlabels) hadden hun eigen `en()?…:…`-truc en
  kenden daardoor alleen Nederlands en Engels. Ze lopen nu via dezelfde
  vertaler, zodat Japans en Arabisch daar ook werken.

## Arabisch: hoe compleet is het?

Het Arabisch dekt de volledige schermoppervlakte van een doorspeling: verhaal,
keuzes, HUD, reislogica, rituelen en menus. Wat er nog niet in zit, zijn teksten
die buiten de getoetste route vallen — bijvoorbeeld zeldzame einde-scenario's.
De meting is eerlijk over wat er wél in zit: nul Nederlandse resten in de tour.

Voor redactionele afwerking is een moedertaalspreker nodig: toon, aanspreekvorm
en de keuze tussen formeel en informeel Arabisch zijn nog niet nagekeken.

## Opnieuw meten

```
node test/dutch-sources.js            # Engels: 0 = geen enkel gat
GAME_LANG=ja node test/dutch-sources.js
GAME_LANG=ar node test/dutch-sources.js
GAME_LANG=ar node test/dutch-leak.js  # schermmeting, 0,0% is het doel
node test/screen-texts.js             # welke teksten komen er op het scherm
```
