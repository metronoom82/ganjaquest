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

## 5. De drie routes

### A · Jij levert de noten, ik doe de rest (zelfde route als Mais)
Jij (of je MIDI-tool) levert de melodie of het hele arrangement als `.mid`, zoals
Nincam toen. Ik doe: stem-patch gelijk aan Mais, kanaalindeling, toonhoogtecontrole,
de render naar `Spel/audio/music/akemi.mp3`, registratie in `game-audio.js`, de
Winamp-track + radiostation, de ontsluiting en de credits. Eén commit per deel, test
per deel. **Snelst en het meest betrouwbaar.**

### B · Ik bouw het arrangement op de meting, jij corrigeert de melodie
Ik maak `Spel/audio/midi/akemi.mid` met de gemeten maten: 108 bpm, 86 maten, 4/4,
drums op het gemeten grid, bas op de gemeten grondtonen, akkoorden per maat, en de
lead op de synth-voice-patch. De melodie-track krijgt wat de meting toelaat en wordt
daarna door jou gecorrigeerd — of blijft leeg tot je een kale take stuurt.
**Nadeel:** het ritme en de harmonie zijn echt gemeten, de melodie is het niet.

### C · Jij stuurt een kale take
Een opname met alleen de zang- of gitaarlijn (telefoon is genoeg, als er maar niets
anders doorheen klinkt). Dan transcribeer ik die naar noten, zet ik hem op de Mais-stem
en bouw ik het arrangement eromheen. **Beste kwaliteit zonder dat jij noten hoeft te
typen.**

## 6. Wat er daarna nog bij hoort (alle routes)

1. `.mid` in `Spel/audio/midi/` (klein, mag in git).
2. Render naar mp3 → `Spel/audio/music/akemi.mp3` (staat niet in git; hoort in de
   Drive-map "final assets").
3. `game-audio.js`: bestand toevoegen aan `files`, `trackTrim` meten, radiostation.
4. `home-winamp.js`: track "Akemi" in de playlist, vrijgespeeld net als Mais.
5. Creditsregel in `game-audio.js` (componist = de maker, bewerking wie het doet).
6. Test: `node test/load-test.js` (scripts laden), plus een check dat de track in de
   Winamp verschijnt na ontsluiting.

## 7. Open punt

Route A, B of C — en bij B: is er een kale take of een lead sheet van de melodie, of
moet ik die als "klad" opleveren met de noten die de meting haalt?
