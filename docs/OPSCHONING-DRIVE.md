# Opschoning Drive-map "final assets"

Scan uitgevoerd op de map `final assets`
(`14CR83zD_aCIZQ0xp_ltDgUllzHmr2e_N`), 21 december 2026.

## Wat er in de map staat

| Grootte | Item | Wat het is |
|---|---|---|
| 404,1 MB | map `drive-download-20261121T233616Z-1-001` | de drie bewaarpakketten, uitgepakt |
| 404,2 MB | `drive-download-20261121T233616Z-1-001.zip` | **exact dezelfde drie zips, nog eens in een zip** |
| 90,9 MB | map `Ganja-Quest-COMPLEET-v5` | **de game**: `START.html`, `LEESMIJ.txt`, `Spel/` |
| 92,4 MB | `Ganja-Quest-COMPLEET-v5.zip` | dezelfde game als de map hierboven (byte-identiek) |
| 17,6 MB | `GQ-assets-001.zip` t/m `GQ-assets-011.zip` | 11 oude asset-batches uit november |
| 0,7 MB | `Ganja-Quest-assets-downloadtest.zip` | testdownload van 21 nov |
| **1.010 MB** | | **totaal** |

In de bewaarpakketten (de 404 MB) zit:

| Grootte | Bestand | Wat het is |
|---|---|---|
| 256,8 MB | `Ganja-Quest-bewaarpakket-1-assets.zip` | originele/werkversies van beeld |
| 8,7 MB | `Ganja-Quest-bewaarpakket-2-broncode.zip` | broncode-archief |
| 138,6 MB | `Ganja-Quest-bewaarpakket-3-informatie-historie.zip` | documentatie en historie |

## Wat je kunt weggooien

### Laag A — dubbel, geen informatieverlies (497 MB)

1. **`drive-download-20261121T233616Z-1-001.zip` (404 MB)**
   Dit is een zip van de drie zips die er los naast liggen. De inhoud is
   identiek: de losse bestanden zijn samen 404.091.379 bytes, de zip is
   404.153.900 bytes (alleen zip-overhead). Eén van de twee is overbodig, en
   losse bestanden zijn handiger in gebruik.
2. **`Ganja-Quest-COMPLEET-v5.zip` (92 MB)** — de map ernaast is byte-identiek.
   Ik heb dat gecontroleerd op SHA-256 van de losse bestanden tegen de
   bestanden in de zip: alles gelijk. Bewaar één van de twee. Wil je kunnen
   uitdelen, houd dan de zip; wil je kunnen aanpassen, houd dan de map.

Na laag A: **513 MB over.**

### Laag B — verouderd, veilig weg te gooien (18 MB)

3. **`GQ-assets-001.zip` t/m `GQ-assets-011.zip` (17,6 MB)** — elf losse
   batches van 21 november. De definitieve versie van al dit beeld zit in
   `Spel/sprites/` en `Spel/assets/` van het pakket: ik heb elke afbeeldings-
   verwijzing in de code nagelopen en **geen enkel ongebruikt beeld** gevonden,
   dus het pakket is compleet.
4. **`Ganja-Quest-assets-downloadtest.zip` (0,7 MB)** — testdownload, heeft
   geen functie meer.

Na laag A + B: **495 MB over.**

### Laag C — bewaarpakketten: hier zit je reserve voor upgrades

Deze drie zijn géén duplicaten en zijn wél de moeite waard, want hier zit het
materiaal waarmee je de game later kunt aanpassen:

- **`bewaarpakket-2-broncode` (8,7 MB)** — *houden*. Dit is je broncode-archief.
- **`bewaarpakket-1-assets` (256,8 MB)** — *houden als hier de originele
  (niet-gecomprimeerde) tekenbestanden in zitten*. Het spel zelf gebruikt
  webp; wie later een scherm opnieuw wil uitsnijden of een nieuwe scène wil
  maken, heeft de originele PNG's nodig. Check dit één keer: open de zip en
  kijk of er `.png`/`.psd`/`.clip` in staan naast `.webp`. Zo ja: houden.
- **`bewaarpakket-3-informatie-historie` (138,6 MB)** — *houden, maar dit is
  de grootste kandidaat om te verhuizen* naar koude opslag (externe schijf of
  een archiefmap). Het is documentatie en historie, geen speelmateriaal.

## Wat je hoeft te houden om te kunnen upgraden

Minimaal:

```
Ganja-Quest-COMPLEET-v5/   (of de zip daarvan)   = de game
GQ-bewaarpakket-2-broncode.zip                    = de broncode
GQ-bewaarpakket-1-assets.zip                      = origineel beeld
```

Daarmee kun je elk scherm, elk geluid en elke scène aanpassen of toevoegen.
De documentatie (pakket 3) is handig, maar niet nodig om te bouwen.

## Hoe veilig op te ruimen

1. Sleep de bestanden naar de prullenbak van Drive (rechtsklik → *Verwijderen*).
   Ze zijn dan nog 30 dagen te herstellen; leeg de prullenbak pas als je
   zeker bent.
2. Verwijder in deze volgorde: eerst laag A (de twee duplicaten), dan laag B.
   Laag C blijft staan.
3. Controleer daarna of `Ganja-Quest-COMPLEET-v5` nog opent zoals het hoort
   (START.html dubbelklikken). Dat is je enige echte spelmap.

Ik heb **niets** verwijderd: dat laat ik aan jou, omdat het je archief is.
Zeg het als je wilt dat ik laag A en B voor je naar de prullenbak verplaats.

## Uitgevoerd op 21 december 2026

Laag A en B zijn naar de prullenbak verplaatst (14 bestanden, 515 MB).
Alles is binnen 30 dagen te herstellen via de prullenbak van Drive; de
prullenbak is **niet** geleegd.

Verwijderd:

- `drive-download-20261121T233616Z-1-001.zip` (404,2 MB)
- `Ganja-Quest-COMPLEET-v5.zip` (92,4 MB)
- `GQ-assets-001.zip` t/m `GQ-assets-011.zip` (17,6 MB)
- `Ganja-Quest-assets-downloadtest.zip` (0,7 MB)

Wat er nu in `final assets` staat:

| Grootte | Item |
|---|---|
| 404,1 MB | map `drive-download-20261121T233616Z-1-001` (de 3 bewaarpakketten) |
| 90,9 MB | map `Ganja-Quest-COMPLEET-v5` (de game) |
| **495,0 MB** | totaal (was 1.010 MB) |

De game-map is de enige plek waar het spel zelf staat; die is niet aangeraakt.
