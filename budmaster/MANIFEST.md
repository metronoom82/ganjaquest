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

## Waarom dit bestand hier staat

De sandbox heeft geen netwerkroute naar Google — `drive.google.com`,
`drive.usercontent.google.com`, `storage.googleapis.com` en `www.googleapis.com` geven
allemaal geen verbinding vanaf hier. De Drive-connector kan de bytes wel lezen, maar
levert ze als tekst in het gesprek, niet als bestand in de werkmap; bij 0,7 MB is dat al
bijna een miljoen tekens. De bestanden moeten dus van de andere kant komen: slepen in de
chat, of op GitHub zetten (daar kom ik wél bij).

## Zodra een deel binnen is

```bash
python3 tools/importeer-budmaster.py budmaster/            # alles wat er ligt, op volgorde
python3 tools/importeer-budmaster.py budmaster/ --commit   # en elk deel als eigen commit
```

Per deel doet dat: uitpakken naar `budmaster/deel<N>_<naam>/`, scannen tegen `Spel/`,
het verslag naar `docs/budmaster-deel<N>.md` schrijven en dat verslag plus de ruwe scan
committen. De zip en de uitgepakte bestanden blijven buiten git, tenzij je
`--met-bestanden` meegeeft.

Getest op 21 december 2026 met een nagebouwde zip: uitpakken, dubbelen op hash
herkennen, nieuwe functies vinden, verslag schrijven en committen werkt; een kwaadaardige
zip met `../` in een pad wordt geweigerd.
