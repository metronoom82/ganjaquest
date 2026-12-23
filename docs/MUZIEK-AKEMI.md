# Akemi — van opname naar MIDI in de stijl van "Mais"

Stand: 21 december 2026. Dit document is de **scan**: wat er ligt, wat er gemeten is,
wat het Mais-liedje technisch is, en welke routes er zijn. Er is nog **geen MIDI
gebouwd** — dit is de stap vóór het bouwen.

## 1. De bron

| | |
|---|---|
| bestand | `akemi.m4a` (Drive `1qMnPeJ1AoUyg-qnDIWzuVVWSlenD-uAv`) |
| inhoud | AAC, 44.100 Hz, stereo, **190,87 s** (3:11), 3.088.968 bytes |
| tags | geen (alleen MP4-container-tags; geen titel/artiest in het bestand) |
| in de repo | `google_drive/akemi.m4a` (die map staat in `.gitignore`) |
| herkomst | eigen compositie van de maker (bevestigd) |

## 2. Wat het Mais-liedje technisch is

Dat is de "stijl" waarin het nieuwe nummer moet passen. Uit de code en de credits:

- **Het spel speelt geen MIDI.** `Spel/game-audio.js` zet `audio/music/<naam>.mp3` in
  twee `<audio>`-slots met crossfade (`next.el.src='audio/music/'+files[key]+'.mp3'`).
  Een `.mid` is dus *bronmateriaal*, geen spelbestand: er moet een render bij.
- **Het Mais-nummer is `Spel/audio/music/koren-blind.mp3`** (3,6 MB). De credits in
  `game-audio.js` zeggen wat het is: *"Mais: Blind (Korn), aangeleverd MIDI-arrangement:
  Nincam; drums/bewerking NeoSoleil. Zangpartij vervangen door niet-talige synthstem."*
- **"Dezelfde stem"** is in MIDI-termen: de zangpartij op dezelfde GM-patch als daar
  (synth voice, geen woorden) op dezelfde kanaalindeling, zodat het als dezelfde band
  klinkt. De bewerking (drums/arrangement) zit in de mp3, niet in de game.
- **Ontsluiting** loopt via de Winamp: `home-winamp.js` toont de track pas bij
  `reward:mais-cd` / `onstage`, station `mais` in de radio, cassette `voorprogramma-tape`.
- **Mp3's staan niet in git** (`.gitignore`: `Spel/audio/**/*.mp3`); grote media horen
  in de Drive-map "final assets". Een `.mid` is klein en kan wél in de repo.

## 3. Wat er gemeten is

Met `tools/muziek-scan.py` (PyAV + numpy, geen aannames):

```
codec          aac 44100 Hz, 2 kanalen, 190.87 s
tempo          107.7 bpm  (per 20 s: 0s=206.7 · 20s=71.8 · 40s=107.7 · 60s=107.7 ·
               80s=110.0 · 100s=107.7 · 120s=107.7 · 140s=107.7 · 160s=107.7)
toonsoort      A min (0,972; tweede D min 0,970)
secties        0-80 rustig · 80-94 vol · 94-134 rustig · 134-172 vol · 174-189 vol
spectrum       500-2000 Hz = 48% van de energie (dichte, formantrijke mix)
laag           70-78 Hz en 110 Hz dominant -> D2/D3-drone met A en C erboven
drums          1/8-grid bruikbaar: dichtheid kick 7,4%, snare 5,8%, hat 7,0%
```

Wat dat zegt: **108 bpm, 4/4, 86 maten**, een modaal D/A-centrum met een drone in het
laag, en een lange boog (rustig tot 80 s, dan vol, terug, dan het laatste derde vol).
De eerste 40 s geven een dubbelzinnig tempo (71,8 = 1,5 × 107,7) — dat leest als een
half-time of vrij intro, niet als een andere maatsoort.

## 3b. De stems

In Drive-map `download_stems`: `Vocals.wav`, `Drums.wav`, `Bass.wav`, `Instruments.wav`
(elk 16-bit 44,1 kHz stereo, 33,6 MB) plus `Original.wav` (2,4 MB). Hier staan ze als
mono 22,05 kHz in `google_drive/` (8,4 MB per stuk, die map staat in `.gitignore`).

Wat er per stem in zit (gemeten):

| stem | wat de meting laat zien |
|---|---|
| `Vocals` | stil tot ~7,5 s (korte frase), dan stil tot 42 s, daarna vrijwel doorlopend tot ~180 s. Sterk bewerkt: de spectraalpieken staan in een kam met ~35 Hz afstand en er staan octaven boven elkaar, dus de zanglijn is gedubbeld/bewerkt. Bereik A2-G5. |
| `Drums` | kale drumpartij, 926 hits op het 1/16-grid; kick 248, snare 288, hat 411 (gemeten met een absolute vloer, anders triggert de ruis). |
| `Bass` | 139 noten, D1-F#2; rond 60 s o.a. G2/F#2. |
| `Instruments` | akkoordbed; per maat uit te lezen. |

## 4. Wat ik wel en niet kan meten

**Wel:** tempo en grid, tooncentrum, sectiegrenzen, bassnoten per tel, drumgrid per 1/8,
akkoordcentra per maat (grof), spectrale balans.

**Niet:** de melodie uit een volle mix halen. Er zitten geen losse stemmen in de opname
en dit gereedschap luistert niet. Een piekdetector in de band 250-1600 Hz levert bij
dit nummer willekeurige sprongen op (D4 → A4 → A#4 → F5 → E6 binnen twee tellen): dat
is de mixer, niet de zang. Zo'n rij als "de melodie" presenteren zou een verzonnen
nummer zijn.

Daarom: **een monofone bron is wel te transcriberen.** Alleen zang, alleen gitaar, of
een fluitmelodie los opgenomen geeft een betrouwbare notenlijst — dat is precies wat
een audio-naar-MIDI-tool ook nodig heeft.

## 5. Wat er nu ligt

`Spel/audio/midi/akemi.mid` — 14,8 kB, formaat 1, 480 tikken per kwart, tempo
**107,56 bpm**, gemaakt met `tools/stem-naar-midi.py` uit de vier stems.

| spoor | kanaal | GM | inhoud | betrouwbaarheid |
|---|---|---|---|---|
| tempo | — | — | 107,56 bpm, 4/4 | gemeten |
| `drums` | 10 | — | 926 hits: kick 36, snare 38, hat 42 | **goed** (kale stem, 1/16-grid) |
| `bas` | 2 | 34 Electric Bass | 139 noten, D1-F#2 | **goed** (kale stem) |
| `akkoord` | 3 | 30 Overdriven Guitar | 258 noten, 86 maten, per maat een power-akkoord | redelijk (chroma per maat) |
| `zang` | 4 | **85 Lead 6 (voice)** | 410 noten, A2-G5 | **klad** — de zangstem is bewerkt, dus dit is een leidraad |

De zanglijn staat bewust op GM 85: dat is dezelfde niet-talige synthstem als de zang in
het Mais-nummer. "Dezelfde stem" is in MIDI-termen niets anders dan die patch.

**Het riff, niet de akkoorden.** De eerste versie had een akkoord per maat uit een
chroma-schatting. Dat is voor dit nummer de verkeerde vorm: het is een palm-muted riff
in drop D (tab: E B G D A D, 108 bpm), en een akkoordenschema krijgt dat nooit. Het
gitaarspoor komt nu uit die tab: 10 maten cyclus, noten op een 1/16-grid, elke noot
onder de 50 met een kwint erbij (drop-D-powerakkoord), lengte 55 tikken = palm-mute.

Vergelijking met het Mais-nummer (gemeten op de mp3's, zelfde maatstaf):

| | Mais (Blind-cover) | Akemi, eerste versie | Akemi, nu |
|---|---|---|---|
| aandeel onder 120 Hz | 42,1% | 25,2% | **39,4%** |
| spectraal zwaartepunt | 1335 Hz | 1203 Hz | 1181 Hz |
| crestfactor | 15,4 dB | 14,5 dB | 13,4 dB |
| RMS | −14,4 dBFS | −15,6 dBFS | −14,1 dBFS |

Het laag zat er dus niet in: dat kwam door akkoorden in het middenregister in plaats van
een riff op de lage D. Wat er nog niet klopt is het **ritme** van het riff: de noten
komen uit de tab, de onderlinge afstand is mijn lezing van het 1/16-grid. Een MIDI-export
uit Guitar Pro maakt dat exact.

Opnieuw maken: `python3 tools/stem-naar-midi.py --stems google_drive --uit Spel/audio/midi/akemi.mid`
(vereist `pip install av numpy`; `--zelftest` controleert de MIDI-schrijver zelf).
`test/midi-akemi-test.js` leest het bestand terug: kop, sporen, kanalen, tempo,
noten zonder noot-off, en het zangbereik.

## 5b. De render (hoorbaar bestand)

Luisteren zonder DAW: `Spel/akemi-luisteren.html` (speler + golfvorm + de cijfers).
De mp3 zelf staat niet in git (`Spel/audio/**/*.mp3`), dus hij verschijnt niet in een
bestandslijst op git-basis; op schijf staat hij op `Spel/audio/music/akemi.mp3` en in
Drive onder "final assets" als `akemi-render.mp3`.

`Spel/audio/music/akemi.mp3` komt uit `tools/midi-naar-audio.py`: een eigen synth, geen
extern instrument. Het spel speelt nu eenmaal mp3 (`game-audio.js`), dus zonder render
blijft een `.mid` stil.

Wat er in de synth zit:

| spoor | klank |
|---|---|
| drums | kick = sinus met aflopende toonhoogte, snare = hoogdoorlaat ruis + 190 Hz body, hat = ruis boven 7 kHz |
| bas | zaagtand + sub, laagdoorlaat, korte attack |
| akkoord | drie licht ontstelde zaagtanden door een distortion, laagdoorlaat 4,2 kHz |
| zang | **formantsynth**: zaagtand + ruis door F1 730 / F2 1090 / F3 2440 Hz met vibrato en glijders |

Die laatste is het punt: de zang van Mais is een *niet-talige* synthstem. Een bron door
een formantbank geeft klinkers zonder woorden - dezelfde stemsoort, geen imitatie van
een echte zangeres.

Gemeten op de render: duur 194,4 s, piek 0,88, RMS -15,6 dBFS, spectraal zwaartepunt
1032 Hz (het origineel 1804 Hz - de render is donkerder, er zit geen bekkenwash in).
De energie-envelope van de render volgt die van de originele mix met **correlatie 0,76**,
dus de secties en het ritme zitten op de goede plek.

Opnieuw: `python3 tools/midi-naar-audio.py --midi Spel/audio/midi/akemi.mid --uit Spel/audio/music/akemi.mp3`
(`--zelftest` controleert de renderer op duur, niveau, clipping en of de formanten
inderdaad bovenop liggen). De mp3 staat net als de andere muziek niet in git.

## 6. Als de zanglijn exact moet worden

Het arrangement staat; alleen de zanglijn is een klad. Twee routes naar een exacte lijn:

**Kale take.** Een opname met alleen de zang (telefoon is genoeg, als er niets anders
doorheen klinkt). Daar werkt de transcriptie wel betrouwbaar op — dezelfde methode,
andere bron. Dan is de zanglijn binnen één ronde klaar.

**Jouw noten.** Lever de zanglijn als `.mid` of lead sheet; ik zet hem op de Mais-patch
en schuif hem in het arrangement. Snelst en foutloos, want dan komt er geen meting aan
te pas.

## 7. Wat er daarna nog bij hoort

1. `.mid` in `Spel/audio/midi/` (klein, mag in git).
2. Render naar mp3 → `Spel/audio/music/akemi.mp3` (staat niet in git; hoort in de
   Drive-map "final assets").
3. `game-audio.js`: bestand toevoegen aan `files`, `trackTrim` meten, radiostation.
4. `home-winamp.js`: track "Akemi" in de playlist, vrijgespeeld net als Mais.
5. Creditsregel in `game-audio.js` (componist = de maker, bewerking wie het doet).
6. Test: `node test/load-test.js` (scripts laden), plus een check dat de track in de
   Winamp verschijnt na ontsluiting.

## 8. Open punt

De instrumentale tracks zijn klaar; de zanglijn is een klad. Wie het nummer écht in het
spel wil hebben, moet daarna nog: de MIDI renderen naar `Spel/audio/music/akemi.mp3`,
hem in `game-audio.js` registreren (bestand + `trackTrim`), de Winamp-track en het
radiostation toevoegen, de creditsregel zetten, en `node test/load-test.js` draaien.

Voor een exacte zanglijn is één van deze twee nodig: een kale zangtake (dan is de
transcriptie wel betrouwbaar), of de noten van de maker zelf.
