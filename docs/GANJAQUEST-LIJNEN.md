# Welke lijn is de echte — repo of Drive

Vraag: in Drive staat een map `Spel` met modules die de repo niet heeft. Is dat een nieuwere
versie van het spel, of oud materiaal? Antwoord: **de repo is de hoofdlijn, Drive is een
momentopname van de gehoste versie — maar op één punt liep Drive voor, en dat is nu overgenomen.**

Onderzocht op 21 december 2026 door beide kanten naast elkaar te leggen: de HTML's, de
versienummers in de `?v=`-query's, de moduleverwijzingen en de bestanden zelf.

## Het bewijs dat Drive een snapshot is en geen dev-bron

- In `Ganjagame-klassiek.html` uit Drive staat een verwijzing naar
  `/cdn-cgi/scripts/7d0fa10a/cloudflare-static/rocket-loader.min.js`. Dat script wordt door
  Cloudflare in een pagina geïnjecteerd als je hem via de server bekijkt. Een bestand uit een
  ontwikkelmap heeft dat niet. Drive bevat dus een **opgeslagen kopie van de site**, geen bron.
- Drive's HTML is 206.807 bytes, die van ons 204.616. Het verschil is die injectie plus andere
  versienummers — geen 2 kB aan nieuwe functies.
- Beide kanten hebben **dezelfde 16 schermen**, in dezelfde volgorde.

## Waar de repo voorloopt

| onderdeel | repo | Drive |
|---|---|---|
| Arabisch | `game-language-ar.js` + `?v=1` in de HTML | **ontbreekt volledig** |
| `game-language.js` | `?v=13` | `?v=8` |
| `game-language-data.js` | `?v=10` | `?v=9` |
| `game-language-ja.js` | `?v=7` | `?v=6` |
| `game-audio.js` | `?v=16` | `?v=15` |
| kaartjesautomaat | eigen modules (`ticket-machine-content.js`, `ticket-machine-game.js`) | via een ingebedde HTML-pagina |

De laatste regel verklaart de vier modules die alleen in Drive staan: `gq-local-pages.js`
(156 kB) bouwt de drie ingebedde HTML-pagina's als `srcdoc`-iframe, zodat ze onder `file://`
de oorsprong van het spel erven. Onze lijn heeft die pagina's inmiddels als JS-modules — dat is
dezelfde oplossing zonder iframe. Die module is dus **oud werk, geen ontbrekende functie**.

## Waar Drive voorliep (en wat ik heb overgenomen)

Drie modules hadden in Drive een hoger versienummer. Na vergelijken blijkt het om één ding te
gaan: **toegankelijkheid van de dialoogvensters.**

| module | wat Drive extra deed | nu in de repo |
|---|---|---|
| `photo-closeup.js` | de laag erachter op `inert` zetten bij openen, herstellen bij sluiten; en `i`/`k` tegenhouden zodat de rugzak niet achter de fotodialoog opengaat | ja, `?v=7` → `8` |
| `home-flyer.js` | dezelfde `inert`-vergrendeling | ja, `?v=5` → `6` |
| `rugzak-closeup.js` | `aria-keyshortcuts="i"` op de rugzakknop | ja, `?v=6` → `7` |

Dat is geen nieuw idee maar de **huisregel van dit spel**: `cafe-ritueel.js`, `camping-ritueel.js`,
`metal-ritueel.js` en `opening-ritueel.js` doen alle vier al
`for(const el of document.querySelectorAll('body>main,#tools')){locked.push([el,el.inert]);el.inert=true}`.
De twee close-ups en de flyer waren de uitzonderingen. Nu niet meer.

Bewijs dat het werkt: `node test/a11y-probe.js` laadt het spel in jsdom en controleert vier
dingen — de dialoog opent, `main` is inert zolang hij open is, `i` opent de rugzak niet,
en na sluiten staat `inert` terug op de waarde van vóór het openen. Alle vier slagen,
zonder jsdom-fouten. `node test/load-test.js` geeft 0 runtime-fouten over 37 scripts.

## De presentatiemodules: overgenomen

Drie modules in Drive zijn **presentatie-only CSS** (samen ~10,7 kB, geen spellogica, geen
save-schrijfacties). Ze stonden alleen op de gehoste lijn en zitten nu in de repo, elk in een
eigen commit, met dezelfde versienummers als daar:

| module | wat het doet |
|---|---|
| `woonkamer-afwerking.js?v=1` | de briefingkaart stileren zolang de kamerfoto zichtbaar is; fotohotspots zonder klikbox; de computer-close-up buiten de jeugdkamer op volle breedte |
| `object-afwerking.js?v=2` | wereld-hotspots onzichtbaar tenzij ze een naam hebben; hover licht het plaatje op in plaats van de klikbox (via `clip-path` alleen het beeldscherm en het deurblad); kleinere kamerobjecten op `z-index:4` |
| `venster-afwerking.js?v=1` | het fotolijstje als houten portretlijst op 3:4; de flyer-close-up als één affiche met de tekst ernaast; terug-knop linksboven |

Ze staan in de HTML op precies de plek waar ze op de hosted lijn staan: na `skate-ritueel.js`,
in dezelfde volgorde. Het aantal scripts is daarmee gelijk aan dat van Drive (40).
`node test/load-test.js` geeft 0 runtime-fouten en 0 `console.error`;
`node test/a11y-probe.js` slaagt nog steeds op alle vier de punten.

## Hoe dit niet weer gebeurt

De `?v=`-nummers zijn de kanarie: wijkt er één af, dan is er aan die kant iets veranderd.
Eens in de zoveel tijd Drive-`Spel` ophalen en naast `Spel/` leggen is genoeg — dat is precies
wat hier gebeurde, en het kostte één ronde.

**Vaste regel:** de repo is de bron van waarheid. Wat alleen op de hosted lijn staat, is werk
dat nog niet is overgezet — geen versie die voorloopt.
