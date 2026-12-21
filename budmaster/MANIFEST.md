# Budmaster — wat er klaarstaat om binnen te halen

De build van 17 november 2026, zoals hij in Drive staat. Dit is de laatste versie; er is
niets nieuwers. Samen is dit de complete build, maar geen enkel bestand is op zichzelf
compleet: de code zit in deel 1, de beelden in 2 tot en met 5, de losse uploads in 6.

Map: [BUDMASTER](https://drive.google.com/drive/folders/1bKxVex9om_KP4Yv7MuImf-wYoT_10jMA)
(eigendom van de projectmap, gedeeld via link).

| deel | bestand | omvang | gewijzigd (UTC) | Drive-id |
|---|---|---|---|---|
| 1 | `BUDMASTER_full_20261117_deel1_gamecode.zip` | 0,7 MB | 2026-12-21 21:13:51 | `1PZYln_cyS94vz_hNHyEM2RiPNbUNoxsV` |
| 2 | `BUDMASTER_full_20261117_deel2_sprites.zip` | 9,4 MB | 2026-12-21 21:13:53 | `1mZoO51xBaeB9qYaBaie9IgQP0gJNs6kG` |
| 3 | `BUDMASTER_full_20261117_deel3_bgA.zip` | 28,9 MB | 2026-12-21 21:13:58 | `1-Fiwl7LDZMkbxqSHjkY3fmodDWkBYTYg` |
| 4 | `BUDMASTER_full_20261117_deel4_bgB.zip` | 28,9 MB | 2026-12-21 21:14:01 | `1Bkib4vfgWyplwmLxO2NHS9H9uKy0RhIo` |
| 5 | `BUDMASTER_full_20261117_deel5_bgC.zip` | 28,9 MB | 2026-12-21 21:14:04 | `1UzEcYEZf-aDYD5ZiMYCwrcP-vLUF1onZ` |
| 6 | `BUDMASTER_full_20261117_deel6_uploads.zip` | 14,3 MB | 2026-12-21 21:14:00 | `13s4akkBetfQKBrAo2hp37TL8OTKl-qFR` |

Samen ~106 MB. Directe link per deel: `https://drive.google.com/file/d/<Drive-id>/view`.

## Zo haal je ze binnen

`download_file` van de Drive-connector schrijft het bestand naar de werkmap (`google_drive/`) —
het levert geen base64 in het gesprek. Eén call per deel, dan:

```bash
python3 tools/importeer-budmaster.py google_drive/ --uitmap /tmp/budmaster --commit
```

Dat pakt uit buiten de repo, scant tegen `Spel/`, schrijft `docs/budmaster-deel<N>.md` plus
`budmaster/scan-deel<N>.json` en legt per deel één commit vast. De zips en de uitgepakte
bestanden blijven buiten git; 106 MB PNG hoort in Drive.

Op 21 december 2026 zijn alle zes de delen zo binnengehaald en met `zipfile.testzip()`
gecontroleerd; de uitslag staat in `docs/BUDMASTER-VERGELIJKING.md`.
