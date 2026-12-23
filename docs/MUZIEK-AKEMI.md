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

## 3b. Hoe het Mais-nummer ontworpen is (frequentiemeting)

Gemeten met `tools/mix-vergelijk.py` op beide mp3's — octaafbanden, laagste tonen,
tempo, toonsoort, crest en stereobreedte, alles met dezelfde formule.

**Mais (Blind):** 4.23 min, RMS −14,4 dBFS, **piek +0,8 dBFS** (het master klipt tegen
de limiter), crest 15,2 dB, spectraal zwaartepunt 1276 Hz, stereobreedte **5,4%**
(dus bijna mono), tempo-autocorrelatie 191,4 bpm = 2 × 95,7, toonsoort **D min 0,967**.

| band | aandeel | wat het doet |
|---|---|---|
| 20-63 Hz | **24,9%** | de sublaag onder de gitaar |
| 63-125 Hz | **21,5%** | body van gitaar en bas |
| 125-250 Hz | 10,8% | rif-fundamenten |
| 250-500 Hz | 7,5% | — |
| 500-1000 Hz | 6,1% | — |
| 1000-2000 Hz | 5,7% | — |
| 2000-4000 Hz | 6,0% | — |
| 4000-8000 Hz | **9,7%** | bijt van snare en bekken |
| 8000-11025 Hz | 6,7% | lucht |

Laagste tonen met aandeel: **D1 37,7 Hz (9,1%)**, D2 75,4 (4,0%), A2 110,4 (2,4%),
C2 64,6 (2,2%), A1 53,8 (2,0%), F#2 94,2, G2 99,6, D3 145,3.

Daaruit valt het ontwerp af te lezen:

1. **Een sub-octaaf onder het riff.** De grondtoon is niet D2 (73,4 Hz) maar **D1 op
   37,7 Hz**, en die is met 9,1% het sterkste enkele onderdeel van de mix. Dat is een
   laag dat je niet op een gitaar speelt: dat is een aparte sublaag (bas-synth of
   octaver) onder de drop-D-gitaar.
2. **Bijna de helft van alle energie zit onder 125 Hz** (46,4%). Het nummer is op het
   laag gebouwd; de rest is detail.
3. **Het midden is leeg gemaakt.** 250 Hz tot 4 kHz samen is maar 25%. Zo blijft er
   ruimte voor de stem en klinkt het laag niet modderig.
4. **Een fel hoog als contrast:** 4-8 kHz is 9,7%, bijna evenveel als 125-250 Hz. Dat
   is de snare/bekkenbijt die het doffe laag compenseert.
5. **Bijna mono.** 5,4% zij-signaal: breed genoeg om niet plat te klinken, smal genoeg
   om het laag bij elkaar te houden.
6. **Gelimit, niet gelijkmatig.** Piek boven 0 dBFS met een crest van 15,2 dB: hard
   mastering, maar met ruimte voor de secties. De RMS-curve per 10 s laat de vorm zien:
   −36 −18 −24 −16 −24 in de eerste 50 s (intro die twee keer opbouwt en terugzakt),
   daarna stabiel −12 tot −14, en op 230-250 s een **drop-out** naar −21/−19.

Dat is het recept: sub-octaaf, laag zwaar, midden leeg, hoog fel, mono, hard gelimit,
en een arrangement met een echte intro en een gat op het eind.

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

Vergelijking met het Mais-nummer, met dezelfde maatstaf (`tools/mix-vergelijk.py`):

| | Mais (Blind) | Akemi v1 (akkoorden) | Akemi nu (riff) |
|---|---|---|---|
| aandeel onder 125 Hz | 46,4% | 30,6% | **43,9%** |
| waarvan 20-63 Hz | 24,9% | 19,3% | 21,0% |
| spectraal zwaartepunt | 1276 Hz | 1203 Hz | 1334 Hz |
| crestfactor | 15,2 dB | 14,5 dB | 16,2 dB |
| RMS | −14,4 dBFS | −15,6 dBFS | −16,2 dBFS |
| stereobreedte | 5,4% | 0% | **5,5%** |
| toonsoort | D min 0,967 | D min | D min 0,960 |

Het laag zat er dus niet in: dat kwam door akkoorden in het middenregister in plaats van
een riff op de lage D. De bandverdeling loopt nu per octaaf binnen een paar procent van
Mais (21,0/22,9/10,3/9,3/6,1/5,0/6,0/10,0/6,9 tegen 24,9/21,5/10,8/7,5/6,1/5,7/6,0/9,7/6,7).
Om dat te halen doet de render nu hetzelfde als het origineel: **sub-octaaf in het riff**,
lage shelf erbij, 180 Hz eraf, hoog boven 7 kHz iets getemperd, **5,5% stereobreedte**
via een Haas-vertraging van 11 ms, en een **zachte limiter** die de crest naar ~16 dB
brengt. Met `--vorm google_drive/akemi.m4a` volgt de gain-automatisering de RMS-curve van
het origineel, zodat de intro zacht blijft en er op het eind ruimte valt — hetzelfde
arrangement als Mais. Wat er nog niet klopt is het **ritme** van het riff: de noten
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

Gemeten op de render (nu): duur 193,5 s, RMS −16,2 dBFS, piek 0,0 dBFS, crest 16,2 dB,
spectraal zwaartepunt 1334 Hz (Mais 1276), stereobreedte 5,5% (Mais 5,4%).
De RMS-curve per 10 s: −40 −40 −42 −39 −36 in de intro, daarna −12 tot −16 — dezelfde
vorm als Mais. De laagband-onsetcorrelatie met het origineel steeg van 0,38 naar **0,49**
doordat de gain-automatisering de secties op hun plek legt; het riff-ritme zelf is nog
steeds mijn lezing van de tab.

Opnieuw: `python3 tools/midi-naar-audio.py --midi Spel/audio/midi/akemi.mid --uit Spel/audio/music/akemi.mp3 --vorm google_drive/akemi.m4a`
(`--mono` slaat de stereobreedte over, `--wav` schrijft wav)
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
