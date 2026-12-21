# Budmaster in Drive — volledige inventaris

Stand: 21 december 2026, 22:20 UTC. De losse kopie naar Drive is klaar: de map bevat zes
submappen en verder niets. Hieronder de hele boom, en het bewijs dat er niets in staat dat de
zips niet hadden — op elf QA-platen na.

Map: `1zY0-jIFRNloXUGrz5YATLRmuFyfSF43N` → `01_gamecode_docs` … `06_uploads`.

## De boom

| map | items | wat erin zit | vergelijking met de zips |
|---|---|---|---|
| `01_gamecode_docs` | 24 | 13 bronbestanden + 11 QA-platen | zips hadden de 13; de 11 platen zijn nieuw |
| `02_achtergronden` | 69 | alle `bg_*`, `back_*`, `sceneshot_*`, `bd_*`, plus dev-dumps (`menu_dump`, `sheet_dump`, `probe_*`, contactsheets) | **68 uniek, precies gelijk**; `sk34_sheet_v2.png` staat hier dubbel (zit in de zip bij deel 2) |
| `03_sprites` | 104 | de losse RGBA-cellen (`player_*`, `sk34_*`, `sk_*`, 14 NPC's) | gelijk aan `deel2/ref_assets/sprites` (104) |
| `04_sprites_bron` | 24 | `p_*`, `npc_*`, `gab_*` | gelijk aan `deel2/ref_assets/sprites_new` (24) |
| `05_sprites_v1_backup` | 102 | de vorige generatie | gelijk aan `deel2/ref_assets/sprites_v1_backup` (102) |
| `06_uploads` | 13 | 5 bronfoto's (JPG) + 7 PNG-uploads + de Joint Rol Simulator-HTML | gelijk aan deel 6 (13) |
| **totaal** | **336** | | |

## Het bewijs dat het klopt

De zips bevatten samen 330 bestanden: 18 + 231 + 22 + 24 + 22 + 13. Daarvan zijn er vijf de
delta-back-ups (`BUDMASTER_delta_20261117b` t/m `f`), die niet los zijn gekopieerd — die zijn
toch overbodig, want `MANIFEST_FULL.txt` zegt zelf: *"deze set IS de huidige staat (incl. alle
wijzigingen t/m delta-f — deltas toepassen is NIET nodig)"*.

330 − 5 = 325. De losse kopie heeft er 336. Verschil: 11. En dat zijn precies de elf QA-platen
in `01_gamecode_docs`. Plus één dubbele vermelding van `sk34_sheet_v2.png` in
`02_achtergronden`, dat in de zip bij deel 2 zit.

Per map gecontroleerd op naam, niet op gevoel: `02` leverde alleen `sk34_sheet_v2.png` als
verschil op, `03`/`04`/`05` komen op 104/24/102 uit — precies de zip-aantallen.

## De elf QA-platen (het enige dat nieuw is)

Samen 8,9 MB, allemaal in `01_gamecode_docs`:

| bestand | kB | wat het laat zien |
|---|---|---|
| `n_sfeer_voor_prev.png` | 1.815 | vier scènes met aantekeningen: lantaarn gloed+flikker, neons flikkeren zacht, damp-pluim omhoog, kiosk lichtpuls, rook-wijsjes, neon flikkert, drie lampen warme gloed, stoom boven kopjes |
| `n_sfeer_na_prev.png` | 1.808 | dezelfde scènes ná de sfeerronde |
| `n_polish_prev.png` | 1.556 | het resultaat van de polish-ronde |
| `n_onderband_audit.png` | 724 | controle van de onderband-vulling (de 1575×656-layout) |
| `n_bugs_overzicht.png` | 718 | verzameling van de gevonden fouten |
| `n_sfeer_zoom.png` | 628 | detail: gloed en flikkering van dichtbij |
| `n_fix_fight_voor_na.png` | 368 | vechtscène vóór en ná de correctie |
| `n_walkstrip_prev.png` | 362 | de loopstrip van de speler, frame voor frame |
| `n_fix_stand_voor_na.png` | 330 | stilstaande pose vóór en ná |
| `n_banden_voor_na.png` | 289 | onderbanden vóór en ná |
| `n_glints_zoom.png` | 184 | detail: glinsteringen |

Dit is geen asset maar een **specificatie**: welke lichtbron beweegt, hoe snel, en waar het
effect níet mag komen (niet over acteurs of tekst). `achtergrond-sfeer.js` in de Drive-map `Spel`
implementeert precies dat: een lichtmasker uit het beeld zelf, een langzame reflectie erover,
en niets buiten het decor.

## Wat er dus niet in zit

Geen nieuwe afbeeldingen, geen nieuwe code, geen nieuwere versie van `index.html` (314.400
bytes, gelijk aan de zip), en geen delta-zips. De losse kopie is een trouwe uitpak van dezelfde
set — niet méér.

## Conclusie

Opnieuw ophalen hoeft niet. Wil je de elf QA-platen in huis hebben omdat ze de decorbeweging
vastleggen, dan is dat één handeling per stuk; ze zijn te klein om de repo mee te belasten als
je ze in `docs/budmaster/qa/` zet. De rest is al binnen, gescand en beoordeeld in
[`BUDMASTER-VERGELIJKING.md`](BUDMASTER-VERGELIJKING.md).
