# Akemi — waar alles staat

Korte kaart van het Akemi-werk in deze workspace. Alles wat hieronder staat is
aangemaakt uit de vier stems die in Drive-map `download_stems` liggen.

## De bestanden

| wat | pad | in git? |
|---|---|---|
| het nummer als MIDI | `Spel/audio/midi/akemi.mid` (15 kB) | **ja** |
| het nummer als mp3 (render) | `Spel/audio/music/akemi.mp3` (3,1 MB) | nee — net als alle muziek in de repo |
| luisterpagina | `Spel/akemi-luisteren.html` | ja |
| serveert die pagina op `/` | `tools/akemi-speler.py` | ja |
| het gereedschap | `tools/stem-naar-midi.py`, `tools/midi-naar-audio.py`, `tools/muziek-scan.py` | ja |
| de test | `test/midi-akemi-test.js` | ja |
| de cijfers en het waarom | `docs/MUZIEK-AKEMI.md` | ja |

De mp3 staat óók in Drive, map **final assets**, als `akemi-render.mp3`:
<https://drive.google.com/file/d/19jJrWdODEaJ1GMR7nM7LD7yKPRUINZ6f/view>

## Luisteren

1. **In de preview:** `python3 tools/akemi-speler.py --port 8080` en open de poort-8080-
   preview; de pagina komt op `/` met een ▶-knop, golfvorm en de metingen.
2. **Lokaal:** `Spel/audio/music/akemi.mp3` in een muziekspeler.
3. **Drive:** de link hierboven.
4. **In je DAW:** `Spel/audio/midi/akemi.mid` importeren.

## Wat er in de MIDI zit

| spoor | kanaal | GM | inhoud | betrouwbaarheid |
|---|---|---|---|---|
| tempo | — | — | 107,56 bpm, 4/4, 86 maten | gemeten |
| drums | 10 | — | 926 hits (kick 36, snare 38, hat 42) | goed |
| bas | 2 | 34 Electric Bass | 139 noten, D1–F#2 | goed |
| akkoord | 3 | 30 Overdriven Guitar | 258 noten, per maat een power-akkoord | redelijk |
| zang | 4 | 85 Lead 6 (voice) | 410 noten, A2–G5 | **klad** |

GM 85 is dezelfde niet-talige synthstem als de zang van Mais. De render maakt die met
een formantbank (F1 730 / F2 1090 / F3 2440 Hz), dus klinkers zonder woorden.

De zanglijn blijft een klad omdat de zangstem bewerkt is: de spectraalpieken staan in een
kam met ~35 Hz afstand en er staan octaven op elkaar. Met een kale zangtake wordt
diezelfde meting wél betrouwbaar.

## Opnieuw maken

```
pip install av numpy
python3 tools/stem-naar-midi.py --stems google_drive --uit Spel/audio/midi/akemi.mid
python3 tools/midi-naar-audio.py --midi Spel/audio/midi/akemi.mid --uit Spel/audio/music/akemi.mp3
node test/midi-akemi-test.js
```

De vier stems zijn na het renderen uit `google_drive/` opgeruimd (ze staan in Drive);
zet ze terug met dezelfde namen — `Drums.wav`, `Bass.wav`, `Instruments.wav`,
`Vocals.wav` — dan werkt de eerste regel weer.

## Open vraag

Het spel kent het nummer nog niet. Om het in de Winamp te zetten is dit nodig:
naam in de playlist, wanneer het vrijkomt (meteen of pas na het eerste optreden, zoals
Mais via `reward:mais-cd`), en of het ook een thuisstation op de radio wordt.
