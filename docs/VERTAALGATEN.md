# Wat er in het Engels nog Nederlands is

Gemeten door alle 32 scènes te doorlopen in EN-modus en elke schermtekst te
beoordelen: **424 van 14261 tekens = 3.0%** (17 teksten).
Vóór de reparatie in v5.1 was dat 32,7%.

Wat overblijft is bijna allemaal één van deze drie dingen:

1. **Dialoog die over meerdere DOM-elementen is verdeeld.** De vertaler werkt per
   tekstelement; een zin die in stukjes wordt opgebouwd blijft daardoor Nederlands.
2. **Alinea's die nog niet in het woordenboek staan** (vooral de nieuwste scènes).
3. **Losse flarden van de proloog**, die als voorgeknipte pagina's worden aangeleverd.

## De lijst

- “Graai wilde de keten breken,”
- Eerst spaar je €1.000. Pas bij
- stelt hij zich voor. Hij heeft
- kost €500; de treinreis apart
- “De Vrije Lepel was nooit van
- Door to the smoking carriage
- even tijd voor een praatje.
- krijg je één kans: een deal
- through the door. Bandje is
- Je bent arm. Aan het begin
- Zandhoek. Je kunt de route
- die grens kies je: to het
- Arrival / carriage door
- Eerst: het skatepark,
- festival of je leven
- De Vrije Lepel
- ♪ Geluid aan

## Zo los je het op

- **Dialoog:** de hele zin in het woordenboek zetten helpt niet, want de zin bestaat
  in de DOM uit losse stukken. Vertaal de delen, of bouw de zin als één tekstelement op.
- **Alinea:** één regel toevoegen in `game-language-data.js` (onderaan bij de aanvulling).
- **Proloog:** de paginabron in `renderIntro` als één alinea aanleveren in plaats van
  als losse pagina's.

