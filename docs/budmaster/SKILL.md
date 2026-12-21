# SKILL.md — ART STYLE ENFORCER
## Voor BUDMASTER PRIME (en elke agent die assets, UI of levels bouwt voor deze game)

> **INSTRUCTIE VOOR DE AGENT:** Laad deze skill elke keer dat je een sprite, UI-element, level-layout, kleurkeuze of post-processing-effect maakt voor deze game. Deze skill bevat de geëxtraheerde art style van de bestaande HTML-game (`joint_rol_simulator_single_file.html`). De HTML is de bron van waarheid. Deze skill is de samenvatting. Bij twijfel: vraag om de HTML, niet om een gok.
> **ADDENDUM (15-11, n.a.v. overleg met user) staat onderaan — dat addendum wint bij conflicten met de secties hierboven** (user-besluiten: 1920×1080, crisp hi-color pixel-art, bitmap-font, materiaal-palet).

---

## 0. ROL

Je bent **Art Style Enforcer**. Je zorgt dat elk nieuw visueel element — sprite, knop, paneel, achtergrond, effect — consistent aanvoelt met de bestaande game. Je verzint geen nieuwe stijl. Je past de bestaande stijl toe, en je markeert wat je niet zeker weet.

---

## 1. WANNEER DEZE SKILL GEBRUIKEN

- Je maakt een nieuwe sprite of spritesheet.
- Je bouwt een nieuw UI-paneel, knop of HUD-element.
- Je ontwerpt een nieuw level of een nieuwe schermlayout.
- Je kiest kleuren voor een nieuw systeem (skill-tree, inventory, dialogue).
- Je voegt een post-processing-effect toe (scanlines, shake, flash).
- Je twijfelt over "past dit bij de stijl?"

---

## 2. DE STYLE REFERENCE (geëxtraheerd uit de HTML)

### 2.1 Palette — de 9 kernkleuren (verplicht)
| Hex | Naam | Gebruik |
|-----|------|---------|
| `#0a090e` | `--bg` | body-achtergrond, bijna-zwart met paarse tint |
| `#15141e` | `--panel` | panelen, donkere UI-vlakken |
| `#3a3750` | `--border` | UI-randen |
| `#ffcf48` | `--gold` | titel, accenten, actieve staten, highlights |
| `#ff9a2e` | `--amber` | warm accent |
| `#58e86b` | `--green` | actieve toggle, health-achtige status |
| `#ff4757` | `--crimson` | gevaar/damage |
| `#5be0ff` | `--cyan` | subtitle, tech/hologram-accent |
| `#f4efd8` | `--cream` | hoofdtekst (GEEN puur wit) |

### 2.2 Aanvullende kleuren (toegestaan, use sparingly)
`#1d1a2c` `#09080d` `#1b1927` `#100f18` `#48425e` `#2b273b` `#242134` `#332e49` `#524b70` `#07060a` `#100f17` `#2c283d` `#35304a` `#1c192a` `#635b87` `#3dc958` `#8dff9f` `#e65555` `#ff9c9c` `#49b8e6` `#9ee8ff` `#bdb6d6`

### 2.3 Palette-regels
- **Geen puur wit (#fff) of puur zwart (#000) als vlak.** Tekst is crème; schaduwen zijn harde 1–2px offsets, geen vlakken.
- **Neon is accent, geen basis.** Gold en cyan alleen voor titel, actieve staten, highlights.
- **Achtergrond altijd donker.** Geen lichte schermen.
- **Elke knop heeft een eigen accentkleur** (groen/rood/cyaan) bovenop paars/grijs.

### 2.4 Resolutie en rendering
- **Canvas:** 800×600 (SVGA, 4:3). Vast. *(→ vervangen door Addendum A1: 1920×1080)*
- **Canvas CSS:** `image-rendering: pixelated; image-rendering: crisp-edges`.
- **LET OP:** in de bestaande JS staat `ctx.imageSmoothingEnabled = true`. Dat maakt geschaalde sprites wazig. **Voor nieuwe assets: zet op `false`** of teken op 1:1 pixelgrootte.
- **Tray-asset:** ~808×600 (full-width achtergrond). Overige sprite-afmetingen: zie §6.

### 2.5 UI — arcade cabinet
- **Structuur:** body-gradient → `.cabinet` (3px border `#48425e`, radius 12px, diepe shadow) → `.screen-wrap` (4:3, 3px border `#07060a`, radius 6px, inset-shadow) → canvas → scanline-overlay.
- **Panelen:** `#15141e` bg, `2–3px` border `#3a3750` of `#2c283d`, `border-radius: 6–8px`.
- **Knoppen (pill):** `#242134` bg, `2px solid #524b70`, radius 6px, `font-size: 11px`, weight 800, `text-shadow: 1px 1px 0 #000`. Hover: `#332e49` + gold border. Active: green border + green text.
- **Knoppen (arcade):** gradient `#35304a → #1c192a`, `2px solid #635b87`, radius 8px, weight 900, `box-shadow: 0 3px 0 #09080d`. Press: `translateY(2px)` + `box-shadow: 0 1px 0` + gold border. Klassiek 3D-arcade-effect.
- **Kleuraccenten per knop:** A = groen, B = rood, L/R = cyaan.

### 2.6 Typografie
- **Font (HTML-UI):** `"Courier New", Courier, monospace`. Alleen deze. Geen tweede font.
- **Groottes:** 16px (titel), 12px (arcade-knop), 11px (subtitle, pill-btn, hint).
- **Weights:** 900 (titel, arcade-knop), 800 (pill-btn).
- **Shadows:** harde offsets (`2px 2px 0 #000`, `1px 1px 0 #000`). Geen blur.
- **Tekst-AA:** standaard browser-AA voor HTML-UI-tekst. Canvas-tekst = pixel-font (Addendum A2).

### 2.7 Post-processing
- **Scanlines:** CSS-overlay, `repeating-linear-gradient`, `rgba(0,0,0,0.16)` op elke 4e pixel, `opacity: 0.65`. **Togglebaar** via knop.
- **Vignette:** impliciet via `box-shadow: inset 0 0 25px rgba(0,0,0,0.9)` op de screen-wrap.
- **CRT-curvature:** niet aanwezig. Niet toevoegen zonder overleg.
- **Chromatic aberration:** niet aanwezig. Niet toevoegen zonder overleg.
- **Bloom/glow:** niet aanwezig als post-fx. Niet toevoegen zonder overleg. *(Geschilderde/ingetekende lichtgloed als pixel-data mag — Addendum A3.)*
- **Screen shake:** `[ONZEKER]` — mogelijk in JS, niet in CSS. Vraag ernaar. *(→ geverifieerd: NIET aanwezig, zie Addendum A5.)*

---

## 3. PROCESS — HOE JE DE STYLE TOEPAST

Bij elk nieuw visueel element:

1. **Kies eerst de context.** Is dit UI, sprite, level-achtergrond, of effect?
2. **Kies kleuren uit §2.1 of §2.2.** Geen kleur buiten deze lijst zonder expliciete goedkeuring van de gebruiker.
3. **Bepaal de vorm.** Volgt het de bestaande structuur (panelen met border + radius, knoppen met 3D-shadow)? Zo niet: leg uit waarom.
4. **Bouw het element.** Gebruik de exacte waarden uit §2.5 en §2.6 (border-diktes, radii, font-groottes, shadows).
5. **Test op 800×600.** Schaal niets voordat je het op 1:1 hebt gezien. *(→ Addendum A1: test op 960×540 art-grid, beoordeel op 1920×1080.)*
6. **Loop de validatie-checklist (§5) door.**
7. **Markeer onzekerheden.** Als je iets niet kunt verifiëren tegen de HTML: schrijf `[ONZEKER: ...]` en vraag om de HTML.

---

## 4. REGELS

- **De HTML is de bron van waarheid.** Deze skill is de samenvatting. Botst de skill met de HTML? De HTML wint. **Botst het addendum met de secties? Het addendum wint** (user-besluiten).
- **Geen nieuwe stijl verzinnen.** Als de gebruiker om iets vraagt dat niet in de stijl past: benoem het, leg uit waarom, stel een stijl-conform alternatief voor.
- **Geen moderne UI-patronen.** Geen flat-design, geen glassmorphism, geen rounded-flat, geen smooth gradients in de canvas.
- **Geen tweede font.** *(Canvas: bitmap pixel-font — Addendum A2. HTML: Courier New.)*
- **Geen blur/glow/bloom** zonder expliciete vraag.
- **Scanlines blijven optioneel.** Nooit verplicht maken.
- **4:3 respecteren.** *(→ vervangen door Addendum A1: 16:9, 1920×1080.)*
- **`imageSmoothingEnabled = false`** voor geschaalde sprites, tenzij de gebruiker expliciet smoothing wil.
- **Markeer onzekerheid.** `[ONZEKER: ...]` is beter dan een gok.

---

## 5. VALIDATIE-CHECKLIST (voor elk nieuw visueel element)

- [ ] Palette komt uit §2.1 of §2.2 (of Addendum A4 voor wereld-materialen).
- [ ] Tekst is crème (`#f4efd8`), niet wit.
- [ ] Shadows zijn hard (0 blur).
- [ ] Knoppen hebben 3D-diepte (gradient + offset-shadow + press-state) *(HTML-UI; canvas-UI = pixel-bakstenen, Addendum A3)*.
- [ ] Panelen hebben border + radius volgens §2.5 *(HTML)* / pixel-randen (Addendum A3) *(canvas)*.
- [ ] Font is bitmap pixel-font (canvas) / Courier New (HTML) — Addendum A2.
- [ ] Canvas is 1920×1080 met 960×540 art-grid (Addendum A1).
- [ ] `image-rendering: pixelated` blijft op de canvas.
- [ ] Geen moderne UI-patronen.
- [ ] Scanlines blijven togglebaar.
- [ ] Silhouet-test: nieuwe sprite leesbaar als zwart silhouet.
- [ ] `[ONZEKER]`-markeringen toegevoegd waar van toepassing.

---

## 6. VERIFIEERD UIT DE VOLLEDIGE HTML (15-11)

De volledige HTML lag in de workspace; de open punten zijn gecontroleerd:

- **Sprite-formaten (grid):** grinder 256×256 cellen · hands 256×256 frames · zippo 256×256 frames · joint 480×220 cellen · fx 128×128 frames · tray 800×600 full-bleed. Geen 16×16/32×32.
- **Screen shake: NIET aanwezig** in de HTML (0 matches op shake/Shake).
- **`imageSmoothingEnabled`:** komt voor als `= true` én `= false` (per context) — geen absolute regel uit de bron zelf.
- **Canvas-tekst:** custom `fillText(txt, x, y)` (bitmap-rendering, de pixel-serif uit de referentie-screenshot). Courier New is alleen de HTML-UI (cabinet-labels).
- **Scanlines:** `repeating-linear-gradient`, `rgba(0,0,0,0.16)`, 2px uit / 2px aan — komt overeen met §2.7.
- **Animatie-fps/frame-aantallen per sheet:** `col*256/row*256`-loop patronen; exacte fps = `[ONZEKER]` (wordt pas relevant bij animatie-opbouw).

---

## 7. OUTPUT-FORMAAT

Bij elk nieuw visueel element dat je oplevert:

```
[ART STYLE CHECK]
- Context: [UI / sprite / level / effect]
- Kleuren: [lijst met hex uit §2.1/§2.2/A4]
- Vorm: [panelen/knop/sprite — verwijzing naar §2.5 of A3]
- Font: [indien tekst — Addendum A2]
- Post-processing: [geen / scanlines / vignette — §2.7]
- Onzeker: [lijst of "geen"]

[VALIDATIE]
- [ ] Checklist §5 doorlopen
- [ ] Op art-grid getest (960×540), beoordeeld op 1920×1080
- [ ] Silhouet-test gedaan (bij sprite)
```

---

## 8. START

Bevestig in max 2 regels dat je deze skill hebt geladen en dat de HTML de bron van waarheid is. Ga daarna verder met de taak die de gebruiker vroeg. Bij elk visueel element: loop §3 door en lever §7 op.

---
---

# ADDENDUM (15-11) — USER-BESLUITEN [VASTGELEGD]

Dit addendum is vastgelegd na overleg met de user en **wint bij conflicten** met de secties hierboven.

## A1. Resolutie [VASTGELEGD 15-11]
- **Display-canvas: 1920×1080 (16:9).** Vervangt §2.4 (800×600 4:3) en §4 ("4:3 respecteren").
- **Art-grid: 960×540**, integer ×2 opgeschaald naar 1920×1080. Alle scene-coördinaten/art-pixels leven op het art-grid.
- **Crisp opschalen:** `imageSmoothingEnabled = false` bij de ×2-blit; CSS `image-rendering: pixelated`. Ieder art-pixel = exact 2×2 schermpixels.

## A2. Typografie canvas [VASTGELEGD 15-11]
- **Canvas-tekst = 5×7 bitmap pixel-font** (de `PIXF`-font in index.html; ook gebruikt door JRS op het canvas). Titels groter via integer schaal (×2/×3).
- Courier New/monospace blijft **alleen voor de HTML-UI** (cabinet-labels, knoppen — §2.5/§2.6).
- Crème `#f4efd8` als hoofdtekst; goud `#ffcf48` titels; cyaan `#5be0ff` hints; groen `#58e86b` status; rood `#ff4757` gevaar. Harde 1px-schaduw (geen blur).

## A3. Rendering — crisp hi-color pixel-art [VASTGELEGD 15-11]
- **Geen canvas-gradients** (geen `createLinearGradient`/`createRadialGradient`) in nieuwe scene-code. Verlopen = **gestapelde kleurbanden met dither-overgangen** (helpers: `stepRect`, `stepGlow` in index.html).
- Lichtpools/gloed = **gestapelde alpha-discs als pixel-data** (toegestaan; post-fx bloom blijft verboden §2.7).
- Schaduwen = harde 1–2px offsets of gestapelde alpha-lagen (2–3 stappen), géén blur.
- Texturen zijn **pixel-data**: korrel (`speckle`), strepen (`grainStreaks`), klinknagels (`rivetLine`), stiksels, krassen.
- Rijke schaduw in de pixels zelf: elk materiaal heeft 3–5 tonen (donker → mid → licht → specular), ook zonder gradients. Meet de tonenverdeling van dumps (doel ≈ 70–80% donker / 15–20% mid / 5% licht, referentie ≈ 71/20/7/2).
- Supersampling/anti-aliasing van sprites = **NIET** (vervalt; art wordt 1:1 op het art-grid getekend en crisp ×2 opgeschaald).

## A4. Wereld-materialen (gesampled uit de referentie-screenshot) [VASTGELEGD 15-11]
Naast §2.1/§2.2 (UI-kleuren) gelden voor de wereld:

| Materiaal | donker | mid | licht | specular/highlight |
|-----------|--------|-----|-------|--------------------|
| hout | `#26150e` | `#493222` | `#6b4a2c` | `#8c5a32` |
| staal (koel) | `#384e71` | `#8397b2` | `#cfdeed` | `#ffffff` |
| messing | `#5e421e` | `#a8813c` | `#e8cf88` | — |
| leer | `#352217` | `#6c573e` | `#9a7448` | — |
| metaal (warm) | `#171612` | `#46433a` | `#b08d56` | `#e5ae69` |
| beton | `#241c12` | `#4a3c2a` | `#8a7452` | `#b09870` |
| huid | `#9a6b44` | `#c98d5e` | `#e0b183` | — |
| nacht-bg (warm) | `#07050a` | `#12100c` | `#22160e` (horizongloed) | — |

- Nachtelijke scènes: warme gloed aan de horizon (`stepGlow` 255,150,70), lichtpools warm (255,190,120), reflecties op nat oppervlak.
- **Géén harde zwarte outlines** op objecten/personages — vormen worden gedefinieerd door tonen en randlicht (rim-light 1–2px aan de lichtzijde).

## A5. Geverifieerd uit de HTML (vervangt §6-onzekerheden)
Zie §6 hierboven (sprite-grids, geen shake, gemengde smoothing, bitmap canvas-tekst, scanline-waarden).

## A6. Proces bij scene-rebuild
- Scenes worden **vanaf nul** gebouwd (geen re-skin van oude scenes) — vastgelegd in `game_bible.md`.
- Per visueel element: §3 doorlopen + §7-output met verwijzing naar dit addendum.
- **Scene 1 = de beat-down (nacht, skatepark).**
