# Ganja Quest

Browsergame (één pakket, geen installatie): `START.html` openen na uitpakken.
Deze repo is de werkplek waarin de game getest, opgeschoond en gebouwd wordt.

## Snel starten

```
python3 tools/build-pakket.py          # manifest + release/Ganja-Quest-COMPLEET-v5.1.zip
node test/scene-tour.js                # speelt alle 32 scènes, meldt fouten
LANG_TEST=en node test/scene-tour.js   # zelfde tour in het Engels
node test/save-test.js                 # 12 controles op save/load
```

`npm install` is alleen nodig voor de tests (jsdom + canvas). De game zelf
heeft geen dependencies en geen internet nodig.

## Structuur

| Pad | Wat |
|---|---|
| `START.html`, `LEESMIJ.txt` | het speelpakket zoals het verspreid wordt |
| `Spel/` | de game: HTML, scripts, beeld, muziek, vertalingen |
| `Spel/PAKKET-MANIFEST.json` | byteaantal + SHA-256 per bestand (wordt gegenereerd) |
| `tools/build-pakket.py` | bouwt manifest en release-zip, verifieert alles |
| `tools/bouw-rapport.py` | bouwt `docs/budmaster-rapport.html`: zelfstandige pagina met inline SVG-grafieken, de metingen en het overname-oordeel |
| `tools/importeer-budmaster.py` | haalt een Budmaster-deel binnen: uitpakken, scannen, verslag in `docs/`, één commit per deel |
| `tools/scan-budmaster.py` | vergelijkt een Budmaster-build met onze `Spel/`: inventaris, beeldafmetingen, dubbelen op hash en systeemnamen |
| `test/` | vijf tests waarmee de scan is uitgevoerd |
| `docs/` | scanrapport, opschoning van Drive, vertaalgaten |

## Waar dingen staan

- **Spel logica en schermen:** `Spel/Ganjagame-klassiek.html` (grootste deel)
  plus de losse modules in `Spel/*.js`.
- **Ritueel, kaartjesautomaat en opening** draaien in een iframe:
  `Ritueel-spriteproef.html`, `Kaartjesautomaat-proef.html`,
  `Opening-skatepark-spel.html`. Ondanks "proef" in de naam is dit
  productie-inhoud — niet verwijderen.
- **Geluid:** `Spel/game-audio.js` (muziek, effecten, omgeving, mixer) en
  `Spel/audio/music/*.mp3`.
- **Vertalingen:** `Spel/game-language-data.js` (Engels),
  `Spel/game-language-ja.js` (Japans), `Spel/game-language-ar.js` (Arabisch,
  rechts-naar-links) en `Spel/game-language.js` (de motor).

## Afspraken

- Grote mediabestanden (beeld, muziek, lettertype) staan **niet** in git; die
  leven in de Drive-map `final assets` en worden hier alleen bewerkt/getest.
  Zie `.gitignore`.
- Een release bouw je altijd met `tools/build-pakket.py`; het script herberekent
  het manifest en controleert elke hash en elk bestand in de zip.
- Draai na elke wijziging aan de game minimaal `node test/scene-tour.js` en
  `node test/save-test.js`.
