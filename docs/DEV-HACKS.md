# Achterdeurtjes voor ontwikkelaars

Kleine routes die in het spel zitten maar nergens worden uitgelegd. Spelers hoeven
ze niet te vinden; wij wel.

## Dreadlock Kitten op het podium

Het voorprogramma speelt alleen in de Japanse versie: festival → *Ontmoet het
voorprogramma (前座)* → *Kijk hoe Dreadlock Kitten speelt (前座)*.

Om de band te bekijken zonder eerst naar het festival te spelen, gebruik je de pc
in de woonkamer:

1. Zorg dat het spel op het homescherm staat (`game.screen === 'home'`).
2. Open de computer (de K-toets of de computer in de kamer).
3. Typ in DOS: **`DK`** (of `DK.EXE`, `DREADLOCK`, `KITTEN`).

Het DOS-venster sluit en het podium met de zes leden verschijnt. `DK` staat
bewust **niet** in `HELP` en **niet** in de bestandslijst van `DIR`; het is geen
spelinhoud, alleen gereedschap. Sluiten met *Klaar* of Escape.

Bestanden: `Spel/voorprogramma-optreden.js` (het doek en de animatie),
`Spel/sprites/dk-*.webp` (de zes personages), `Spel/home-dos.js` (het commando),
`test/voorprogramma-band-test.js` (de controle).
