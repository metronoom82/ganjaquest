# GAME BIBLE — BUDMASTER PRIME

> **Levend document.** Bijgewerkt na art-beslissingen (SVGA-stijl + MK3-vechtsprites, geen AI; kader tv/VCR vast).
> `[VASTGELEGD]` = beslist door de eigenaar. `[OPEN]` = wacht op besluit.
> Fictief en humoristisch, 18+. Geen echte drugsverkoop, medische claims of echte merken.

---

## 0. LORE `[VASTGELEGD]`

- De speler is **arm**. Aan het begin krijgt hij **één kans**: een deal om wiet te verkopen.
- Doel: **genoeg geld voor het festival.** Het festival = ontsnapping aan het leven.
- Het ticket kost **precies het geld dat je leven ook zou kunnen fixen**. Elke uitgave is een keuze; elke verkoop is een stap weg van je oude leven — of dieper erin.
- Thema's (elke mechanic raakt er minstens één): **geld · keuzes · ontsnapping · jezelf verliezen of terugvinden.**

## 1. GELD & ECONOMIE `[VASTGELEGD]`

- **Spaardoel: €1.000** — alles wat je nodig hebt om naar het festival te gaan.
 - Waarvan **€500 = het festival zelf** (ticket + feest).
 - En **±€500 = reis-en-leven erheen**: eten, drinken, treinkaartjes, stash, huur, roken.
- **Leven fixen kost ook €1.000.** Exact gelijk — de weegschaal. Eén pot, twee levens.
- **Budgetregel:** alles kan met minder — maar besparen gaat **ten koste van skill-bonussen**.
- **Bonus-uitgaven:** eten · drinken · roken · gear · stash · reis. (Wat een bonus dóét = S.T.O.N.E.D.)
- **Stille weegschaal** (doorlopend) `[DEELGEREALISEERD 16-11 — zie 8c telefoon/week-module]`: huur €15/week (hardcore €20 `[OPEN]`) · schuld €50 (hardcore +€5/week onbetaald `[OPEN]`) · verzoeken van de cast €10–€40. Het einde rekent af (EndCardScene toont huur/achterstand/schuld).
- **Inkomsten-ordegrootte:** kleine beetjes €50–€150/week netto · rave-avond €100–€250 · grote deals (Duit) €100+. Doel haalbaar in **6–10 weken**.
- Product-marges `[VOORSTEL]`: joint marge €3–€7 · gram €7–€20 · zware lijn €15–€70 (met risico en Stress/Tolerance).
- Trein: kaartje **€5 / €7 / €9** per zone (verder = duurder) · netwerk-korting via contact · **bekeuring €25** (hardcore €40) — altijd meer dan het kaartje.
- Festival-muntjes: **€2**/stuk · drank 1–2 · eten 2 · merch 5+. Gratis scoren (klusjes/skills) of kopen.
- **Geld is diegetisch:** balans op de **telefoon**, spaargeld in de **spaarpot** thuis. Wat je bij je draagt is rovbaar; de spaarpot niet. Geen HUD-meters.

## 2. STRUCTUUR & MODI `[VASTGELEGD]`

- Een **reeks levels die samen één reis vormen**: arm → één deal → festival of niet.
- **Elke level één mechanic, één emotie.** De mechanic is de metafoor.
- **Twee productlijnen:** licht (wiet, feesten, mensen) / zwaar (groot geld, zichtbare gevolgen — hier woont "jezelf verliezen"). De speler kiest zijn diepte; de eindes wegen mee. Bewaking: de lichte lijn moet net zo lonend voelen.
- **Modi:** normaal = zachte deadline (missen doet pijn, geen game over) · **hardcore** = harde deadline (het lot) · **vrijspelen** = geen deadline. Hardcore-verder-invulling `[OPEN]`.
- **Open wereld, gesloten deuren:** grinden kan altijd (de vloer), maar plekken en producten gaan open via **contacten** (de sleutel).

## 3. DE WERELD `[VASTGELEGD]`

- **Fictieve namen, fictieve steden.** De lijn (analoog aan Rotterdam ↔ Hoek van Holland):

 **Sluisdam** (thuisbasis) → **Vlaardam** → **Schierdam** → **Rotgors** (de grote stad) → **Zandhoek** (de kust).

- **Hoe verder van huis, hoe gevaarlijker** — zonder de juiste contacten en óf skillz.
- **Plekken:** skatepark · koffieshop/café · **jeugdhonk [GEREALISEERD 16-11: `JeugdhonkScene` `#jeugdhonk`, `bg_jeugdhonk.png` — Wieltje (kleine beetjes, 2 keuzes: 〔Streetwise〕 zakje-roll DC 10 / 〔klusje〕 +€8), klusjes-hatch (+€8), CRT/Toeter-tapes (zaadje), deur → menu]** · **metal club [GEREALISEERD 16-16... 16-11: `MetalClubScene` `#metalclub`, `bg_metal_club.png` — Duit aan de bar (grote deals, DealModule-3-keuzes: 〔Streetwise〕 €30-inleg → +€65/+€40 · 〔Optics〕 kwaliteit-check DC 12 · 〔Nerve〕 prijs-push DC 14 → +€85/afketst; `duitTrust` = vaste klant-bonus +€10), podium + jukebox (flavor), deur → menu]** · **koffieshop [GEREALISEERD 16-11: `KoffieShopScene` `#koffieshop`, `bg_coffeeshop.png` — Toeter (2 keuzes: 〔Streetwise〕 zakje-deal DC 10 +€16/+€9, zakje van de rave = +€18 · 〔klusje〕 bar sluiten +€6); speakers = Toeter-tapes ("geen dokters, geen pillen"); regulars-flavor]** · **kraakpand De Vrije Lepel (Rotgors) [GEREALISEERD 16-11: `KraakpandScene` `#kraakpand`, `bg_kraakpand.png` — **GRAAI**: 〔Contact: Graai〕 **backstage-route** (met `knowsGraai` → `backstage` = festival-bonus) · 〔Streetwise〕 klus DC 12 +€40/+€22 · luisteren (flavor); gratis soep; prikbord (fence-zaadje); trap]** · **de straat [GEREALISEERD 16-11: `StraatScene` `#straat`, `bg_straat_v2.png` (ACTIEF — **drukker/engers/meer mensen** `[user 16-11: drukker, enger, meer mensen]`: hooded clusters, kijker op het brandijzer, menigte bij het luik; `bg_straat.png` rustige versie = reserve) — enge straathoek in Rotgors (Rotterdam-sfeer): snackhuisje, steeg, neon. Verkoper-menu: 〔Optics〕 product-check DC 12 (zet `streetTip` = +2 op de deal) · 〔Nerve〕 de deal (roll DC 12 → +€25 net OF **beroving**: 〔Dexterity〕 DC 12 → wegkomen +€5 / **gepakt = helft van je meegedragen geld kwijt, "de spaarpot is veilig thuis"**) · 〔Dexterity〕 weglopen. Zwerver (€5 → weer-tip + streetTip-lead), junk (waarschuwing), snackhatch (broodje €3), steeg (sfeer). Altijd open, gevaarlijk zonder skills ✓]** · **de rave** (indoor loodsfeest, géén security) `[user 16-11: indoor i.p.v. buiten]` · **De Vrije Lepel** (kraakpand-soepkeuken in Rotgors) · het festival in **Zandhoek** `[VOORSTEL]`.
- **De trein is de enige verbinding** (TravelModule).
- **De telefoon** = venster op de wereld: contacten, map (wiet-logo bij je contact), berichten/events, geld. **De spaarpot** = het spaardoel-object (de flyer ernaast).

## 4. WEEK & TIJD `[VASTGELEGD]`

- Elke dag **vrij kiezen** waar je heen gaat. **Plek-limiet: 1× per week per plek.**
- **Events op plek + tijd** — gemist is gemist (hoe streng `[OPEN]`, hangt aan de modi).
- Grinden kan, maar de klok tikt (deadline-modes straffen het; vrijspelen niet).
- De telefoon appt wanneer events komen.

## 5. PERSONAGES `[VASTGELEGD]`

| Naam | Rol |
|---|---|
| **Bikkel** | Skate-mentor én wiet-contact |
| **Wieltje** | Skatemaatje |
| **Toeter** | Koffieshop-baas |
| **Duit** | Deal-maatje |
| **Lepel** | Rave-maatje, rook-maatje, én **soepkok van De Vrije Lepel** |
| **Stekker** | Rave-plug (inkopen: wiet én "andere dingen") |
| **Bandje** | Festival-maatje |
| **Vlinder** | De vriendin — bestaat **alleen via de foto** op het fotolijstje |
| **Stempel** | De conducteur (personage met verhaal) |
| **Hakkie & Beukie** | De gabbers — proloog-klap + rave-verhaallijn |
| **Graai** | De eigenaar boven Lepel; opdrachtgever van de klap |
| **Sub** | De geluidsman op de rave |
| **Randoms** | Willekeurige figuren (o.a. festival-stoelrij) — template `[OPEN]` |

- **Geen familie-personages.** De familie-foto = alleen skillz/perks.
- De speler **was de brug** rond De Vrije Lepel (kende Lepel, verkocht er soms); Graai liet hem slaan om de keten te breken.
- Namensregel gehaald: fictief, maar **herkenbaar per rol**.

## 6. FOTOLIJSTJE (CHARACTER CREATION) `[VASTGELEGD]`

- Aan het begin kies je een foto: **familie · festival · vriendin · skate.**
- De keuze bepaalt **skillz/perks** (via S.T.O.N.E.D.) en of **Vlinder bestaat**.
- Mapping `[VASTGELEGD]` (jouw dictaat): familie (moeder) → **Streetwise** (perk-smaak: contacten in de stad) · festival → **Endurance** · skate → **Timing** · vriendin → **Nerve**.
- Effecten = S.T.O.N.E.D.; ik bouw niets.

## 7. DE REIS IN BEATS `[VASTGELEGD]`

1. **Proloog:** skatepark, nacht, joint → Hakkie & Beukie → **onwinbare beat-down** (terugvechten kan, winnen niet; **uithouding wordt gemétén → skillz**, waarde `[OPEN]`; geen game over) → blackout.
2. **Cutscene thuis** → **ochtend:** fotolijstje · flyer · plan. **Naadloos, geen UI/menu.** Skillz-registratie: nu automatisch; invoer later via **Het Schrift** (diegetisch) bij het skill-systeem.
3. **De skatewedstrijd:** trick-run tegen Bikkel (inline) **op het skatepark** `[user-herziening 15-11: niet de straat]`. Simpel parcours in het park: rails · trap afrijden · kwartpijp. Tricks: vooruit/achteruit · 180/360/540 · trap zonder handen. Bikkel eerst — **onverslaanbaar**. **Vertrouwen = durf** (risico-tricks). Score/easter-egg of punten op 1 skill `[OPEN]`.
4. **Cutscene:** joint met Bikkel → **het zakje = je één kans.** Bikkel wordt je wiet-contact (wiet-logo op de telefoon).
5. **Week-loop:** kleine beetjes aan contacten op de plekken (skatepark, koffieshop, jeugdhonk, metal club). Klantenkring = sociaal netwerk. De stille weegschaal trekt.
6. **De trein (TravelModule) [GEREALISEERD 15-11] — `TrainScene` (`#train` / `#tape3`):** kaartmachine (€5 kopen OF zwartrijden; startgeld €20) → instap-cutscene → met kaartje: Stempel keurt goed; zonder: **keten met 2 checks** (〔Optics〕 DC 10 d20 → weggeglipt = schoon OF Stempel; faal) → **gespreksmenu (Fallout-tags, klikbare tekstregels, ►-marker)**: 〔Streetwise〕 praten (vaste drempel DC 12; faal → terug in menu) · **betalen** (boete €25) · **wegrennen** (zwaar spoor: trein stopt + boete €25 + eruitgezet + 4 km lopen) → aankomst Zandhoek (festival €500) → eindkaart → menu. **Nooit game over.** Frames `bg_train_station.png` + `bg_train_interior.png` (grimmig, ACTIEF) + `bg_train_interior_grimy.png` (backup) + `bg_train_interior_clean.png` (nette variant, reserve) `[user 15-11: bewaar beide varianten]`; **BEWAARREGEL: genereer-frames nooit overschrijven — versieer de bestandsnaam (`_v2`/`_clean`/`_grimy`) en bewaar varianten als reserve**; interactie = klik objecten (kaartmachine/deur, hover-tekst) [UI-REGEL]; contest-eindkaart "press E" → trein (week-loop schuift later ertussen). 2e keten-check = 〔Dexterity〕 DC 12 in de huidige opzet (bijbel: "2 checks + faal-keten" ✓).
7. **Mid-game wegen:** grinden (de vloer) · netwerk-ladder (contacten → plekken + producten) · de rave-scene.
8. **De rave [GEREALISEERD 15-11, INDOOR-herziening 16-11] — `RaveScene` (`#rave` / `#tape4`):** **indoor loodsfeest** `[user-herziening 16-11: indoor, donkerder, grimmiger; sfeer-foto = inspiratie]` (`bg_rave_indoor_v2.png` ACTIEF — klein/intiem `[user 16-11: kleinere ruimte, intiemere sfeer]`; `bg_rave_indoor.png` grote loods = reserve; `bg_rave_night.png` buitenversie = reserve); lage balken, lasers op hoofdhoogte, speakerstapels naast het booth, tribale spandoeken, crowd van achteren; code-figuren in de crowd (Stekker rechts, Lepel links, gabbers midden). Hotspots (hover-tekst, klik): **Sub** (booth/speaker — sfeer), **Stekker** (bus — €20 zakje kopen = product voor de verkoop-scène; zet `knowsStekker`), **Lepel** (zaadje De Vrije Lepel/Graai), **Hakkie & Beukie** (hoofdketen). Gabber-menu (Fallout-tags, dynamisch): 〔Contacts〕 **kopen** (alleen mét Stekker-contact; €45, of €65 met zakje) · 〔Nerve〕 **vechten** (2 checks d20 Nerve DC 12 + Dexterity DC 12; 2 win = +€20 respect · 1 = draw · 0 = "je staat op" — nooit game over) · 〔Streetwise〕 **onthulling** (vaste drempel DC 13 → **Graai = logistiek achter het festival**; `knowsGraai`; faal → terug in menu). Eindkaart TAPE 4 → menu. Flags: `knowsStekker/zakje/knowsGraai/raveOutcome` (Contacts-interface bestaat nog niet — week-loop bouwt die). Gabber-verhaallijn klaart via de onthulling; keert terug in NG+; festival-cameo `[OPEN]`. Trein-eindkaart → RaveScene (verhaalketen).
8b. **De stille weegschaal [GEREALISEERD 16-11] — `WeegschaalScene` (`#weegschaal` / `#einde` / `#scale`, `bg_weegschaal.png` = keukentafel bij ochtendgloren, brass weegschaal + glazen pot + envelop + festival-bandje):** de keten verkoop → **weegschaal** → festival → NG+. Klik de weegschaal → wegen-menu (Fallout-tags, dynamisch op `Save.data.money`): 〔**beide levens**〕 €1.000 (`money −= 1000`, `lifeFixed` + `ticket`) → FestivalScene · 〔**het ticket**〕 €500 (`ticket`) → FestivalScene · 〔**de pot**〕 altijd → `EndCardScene({kind:"pot"})`. Weeg-animatie: code-balans (gouden balk + twee schalen; pot-zijde zakt bij de pot, zomer-zijde bij het ticket, waterpas bij beide levens). Eindkaarten (`EndCardScene`): **EINDE — TWEE LEVENS** (≥€1.000: "de zomer is van jou. het leven ook.") · **EINDE — DE ZOMER** ("de pot is leeg, de herinneringen niet.") · **EINDE — DE POT** ("het geld blijft. de zomer gebeurde voor iemand anders."). Alle eindkaarten tonen wie-er-stond (fest-flags) + "de handen die je trainde" (rollSkill/perks) + tags 〔DOORSPELEN〕→ SkateRunScene (Fable: de wereld toont wie je werd) 〔NG+ — SKILLZ BEHOUDEN〕→ `ngPlus()` (behoudt perks/rollSkill/photo; reset geld/flags; `ngplus`-teller) → MorningScene. Hotspots: weegschaal/pot/envelop/raam/stoel (bandje). Drijfveer-regel 13: "het ticket kost precies het geld dat je leven zou fixen" = letterlijk de menu-keuze.
8c. **De week-structuur [GEREALISEERD 16-11] — `WEEK`-module + `PHONE`-overlay (`P`, overal, net als het ritueel `R`):** `Save.data.week = {n, rentDue, rentOwed, paidWeeks, debt:50, contacts[], trust{}, requests[]}`. **Telefoon** (cyan paneel over de scène, wereld bevroren): week-stand + contactenlijst (klantenkring) + acties: 〔huur〕€15 betalen · 〔achterstand〕wegwerken · 〔schuld〕€50 aflossen · 〔betalen〕/〔weiger〕verzoeken · 〔week〕de week afrekenen (`WEEK.tick()`: n+1; niet-betaalde huur → `rentOwed` +€15; nieuw cast-verzoek uit vaste pool: Wieltje €12 · Vlinder €10 · Toeter €25 · Graai €15 · Stekker €18 · Duit €40; accepteren = geld −X + trust +2 + contact, weigeren = trust −1). `WEEK.noteDeal(who)` groeit de klantenkring bij echte deals: gekoppeld aan Jeugdhonk (Wieltje `doDeal`), KoffieShop (Toeter `doDeal`), MetalClub (Duit `duitTrust`-takken). Overige plekken (kraakpand/straat/verkoop) `[OPEN]`. Trust telt mee voor latere Contacts-interface `[OPEN]`. Eindkaart rekent af: "de weken: Xx huur betaald - €Y achterstand - schuld €Z". Drijfveer = regel 24/92.
9. **Verkoop [GEREALISEERD 16-11] — `VerkoopScene` (`#verkoop`, `bg_strand.png` = strandboulevard Zandhoek bij nacht):** **DealModule** (klant-menu: 〔Streetwise〕 €12 (roll DC 10: **volle prijs**/**korting** €8) · 〔Nerve〕 €15 (roll DC 13: **afketst**+**argwaan**-flag; bij argwaan = **diefstal** → 〔Dexterity〕 DC 12) · 〔Optics〕 lezen (fixed DC 12: +2 op de volgende roll) · 〔Contact: Stekker〕 **vaste klant** (2 joints @ €14)) → eindstand-eindkaart TAPE 6 ("elke verkoop is een stap weg van je oude leven"). Alle 6 uitkomsten ✓. **Rolling-module [HERZIEN 16-11 — user: GEEN verkoop-mechanic maar skill-activiteit]:** eigen scène `RollenScene` (`#rollen`, `bg_draaitafel.png` = keukentafel-nacht): kies strain (〔Timing〕/〔Nerve〕/〔Streetwise〕) → Timing-widget 3× (sin-marker, venster = 0,14 + (Timing−5)·0,012 + 0,03 steady_hands) → roken = **tijdelijke strain-boost** (+1/+2 naar keuze; `Save.data.strain` in `Stats.get`) óf **vast**: skill-by-use `rollSkill` (perfecte roll +2) → drempels: 5 = **steady_hands**-perk (ook uit foto), 10 = **golden_paper** (+1 Timing vast). Kan **bijna overal — ook in de trein** [16-11]: **R-toets** in elke scène opent "HET RITUEEL" (wereld bevriest, ritueel over de scène; strain-menu → 3 persen → boost/perks). Zelfde mechanics als de thuis-tafel (`RollenScene` blijft als eigen plek). Scene-flavor per plek (trein/skate/rave/…). Shift+R = reset. Verkoop-tafel verwijst door ("the ritual lives at home").  **Fallout-gespreksmenu** — tags `〔Streetwise〕〔Nerve〕〔Dexterity〕〔Optics〕〔Contact: …〕`. Geschaald: 2 keuzes bij kleine beetjes, volle scène bij grote deals. Uitkomsten: volle prijs · korting · afketst · argwaan · vaste klant · diefstal. Contexten: plek · straat (beroving-check) · rave · Duit-deals. **Rolling-module = productie-laag** (joints draaien = betere marge).
10. **Het festival [DEELGEREALISEERD 16-11] — `FestivalScene` (`#festival` / `#tape5`):** terrein-frame `bg_festival_night_v4.png` (ACTIEF — **ruig festival: dichte staande crowd, modder, groot podium met videoschermen, foodtruck links, tent rechts** `[user 16-11: perfectie v2 + minder camping, meer ruig; sfeer = game-bible]`; reserves: `_v3` (gedempt/deken), `_v2` (kampvuur-intiem), `_nigh` v1 (duinen-breed)). Hoofddoel-gameplay: **verzamel de bende** (4/4: Lepel bij de truck (1 munt of 〔Streetwise〕 DC 12) · Bandje in de tent (2 munten of 〔Nerve〕 DC 12) · Vlinder in de crowd (〔Nerve〕 DC 11, altijd geslaagd qua verhaal) · Hakkie & Beukie cameo (gratis)) → klik podium → **KOREN** (Korn-parodie, mascotte de maïskolf) → **`EndCardScene`** (einde: DE ZOMER of TWEE LEVENS naargelang `lifeFixed`; eindkaart met wie-er-stond-regels + tags 〔DOORSPELEN〕→ free run · 〔NG+ — SKILLZ BEHOUDEN〕→ `ngPlus()` + MorningScene). Muntjes €2 (5 voor €10 bij de truck-kassa). Nog OPEN voor de volledige §9-omvang: alle cast (Wieltje/Toeter/Duit/Stekker/Graai backstage-bonus), ziekte/dronkenschap-hulp, merch, de volledige dag-structuur.
11. **Einde → doorspelen of NG+** (zie §10).

## 8. SKILL-SYSTEEM (S.T.O.N.E.D.) `[VASTGELEGD — kern]`
- **Bestand ontvangen (14-11):** TODO.md skills/utility-first. Nog `[OPEN]`: het **skill-mechanics-document** (strains/tolerantie/money) — apart aan te leveren.
- **Interfaces:** `Stats.get(stat)` · `Checks.roll(stat, perk, dc)` · `Perks.has(id)` · `Strains.getActive()` · `Contacts.has(id)` / `Contacts.use(id)` · `Money.get()` / `Money.spend(n)` · `Stress.add(n)` / `Tolerance.add(n)`.
- **Stats (6, utility-first):** **S**treetwise (geld/handel/NPC/contacten) · **T**iming (mini-games/timing) · **O**ptics (perceptie/hack/verborgen routes) · **N**erve (stress/intimidatie/dialoog) · **E**ndurance (reizen/stamina) · **D**exterity (sluipen/ontsnappen/rollen). Iedere stat = 1 hoofd-effect (utility) + lichte combat-marge; combat is klein.
- **Checks buiten combat:** `d20 + stat + perk vs DC` (8/12/16/20) — **behalve dialoog**: daar `[VASTGELEGD]` **vaste drempel** `stat + perk vs DC` zonder dobbelsteen (jouw keuze). Combat = skill, geen dobbelstenen. Strains duwen stats tijdelijk (hard cap stat+boost = 15).
- **Actieve skill-laag `[VASTGELEGD]`:** **1 combat-slot + 3 utility-slots**; max 1–2 combat-skills in de hele game; utility-skills unlocken via play (trainer/quest/contact/exploratie), geen trees; wisselen alleen bij safehouse/trein. `[VASTGELEGD]` Timing geldt óók voor de rolling-minigame; geen soft cap boven 8 (hard cap 15 met strains blijft); combat-marge-tabel blijft zoals in het document (14-11 bevestigd).
- **Contacten:** gewonnen op de week-plekken (netwerk-ladder); cooldown per week; kunnen weigeren bij misbruik (gunst daalt).
- **Skillz-bronnen:** uithouding (proloog) · fotolijstje · bonus-uitgaven · skill-by-use `[OPEN]`.
- **NG+: skillz behouden** (Fable-regel).

## 9. HET FESTIVAL `[VASTGELEGD]`

- **Laatste level, omvangrijk** — minstens zoveel gameplay als de rest van de game. Locatie: **Zandhoek** (de kust) `[VOORSTEL]`.
- **Hoofddoel: met AL je vrienden je favoriete band kijken.** Iedereen vinden · tevreden stellen · voorzien van wat ze zoeken · helpen als ze ziek of dronken zijn — tot de hele bende bij de eindband staat.
- **Bonus-bonus:** joint roken backstage, de show van dichtbij.
- **Favoriete band: "Koren"** — een Korn-parody (canon). Mascotte: de maïskolf. In-game nooit "Korn" zelf (IP).
- **Survival-laag:** tent opzetten · regen · dorst · zon · honger · slecht eten · te hard feesten · slecht slapen.
- **Muntjes-economie:** gratis scoren of kopen. **Wiet smokkelen** de camping op · **eruit gezet worden door security** (= quest, geen game over). **Romantiek op de camping** (Vlinder, als ze bestaat). **Joint-rookwedstrijd.** Alles via skillz + contacten.
- **Vriendenlijst = vaste cast + randoms** (randoms: template `[OPEN]`).
- De rit ernaartoe = TravelModule met de hoogste inzet.

## 10. EINDES & NG+ `[VASTGELEGD — vorm]`

- **Meerdere uitkomsten** wegen mee: ticket (wel/niet) · lijn-keuzes (licht/zwaar) · levensstaat (de stille weegschaal: huur, schuld, wie je hielp) · wie er bij de eindband staat.
- Na het einde: **doorspelen** (de wereld toont wie je werd — Fable) **of opnieuw met behouden skillz.**
- Concrete eindes `[OPEN]` — het festival-cameo zaadje (Hakkie & Beukie) en Graai's rol wegen hierin mee `[OPEN]`.

## 11. UI & ART-STIJL `[VASTGELEGD — kern]`

- **JRS-ARTSTYLE — HELE GAME `[VASTGELEGD 15-11]`, DEFINITIEF `[VASTGELEGD 15-11, 22:00]` (user-referentie: `uploads/Schermafbeelding 2026-11-15 215905.png` — "dit is de artstyle die ik zoek"):** **rijk geschilderde pixel-art** (Sierra-CD-ROM-trant, JRS-tray-scène): donkere warme scènes (bijna-zwart #07050a), objecten met breed toonbereik — diepe schaduwen → witte speculars (metaal #171612/#46433a/#b08d56/#e5ae69, staal #384e71/#8397b2/#cfdeed, hout #26150e/#493222/#6b4a2c, leer #352217/#6c573e, messing #5e421e/#a8813c), zachte slagschaduwen, **géén harde zwarte outlines**, texturen (houtnerf, brushed metaal, korrel, specular-streaks). UI: 5×7 bitmap-font (`PIXF`), kleuren exact uit referentie (brightest-waarden): goud #ffcf4a, groen #63e76d, crème #f7efd9, cyaan #64dfff, rood #e0575a, amber #e5ae69; selectie = warme lichtpool + goud label + pijl. Vastgelegd in code: const `ART`, `drawRoomCell`, `drawCassetteIcon` (index.html) = schilderreferentie. **Schildertechnieken (15-11,avond):** tonenverdeling doel ~70-80% donker / 15-20% mid / 5% licht (referentie = 71/20/7/2, ~500 kleurstappen — meet dumps!); texturen via `grainStreaks`/`speckle`/`rivetLine`; personages via `PainterPerson` → supersampled cache-cel (core 2× render, halve blit = zachte randen; `painterPersonCore`) + scale-param (cutscene-staging 1,5×); harness drawImage = box-filter bij downscalen. Cutscene = `paintSkateparkBack` (warme stad nacht) + dialoogbox (`drawDialogue`, ART-kleuren) + regen (px-gebaseerd). **Eerdere interpretaties VERWORPEN:** (1) warme modderverlopen → "het ziet er niet uit"; (2) vlakke VGA-neonbalken → "niet de stijl die ik voorstelde". Eigen art — JRS-sheets alleen als stijlreferentie (rechten).
- **`SKILL.md` = stuurdocument `[VASTGELEGD 15-11, laat]` (user-auteur + addendum na overleg):** art-style-enforcer-skill; HTML = bron van waarheid; addendum wint bij conflicten. Besluiten: **display 1920×1080, art-grid 960×540 crisp ×2** (pixelated, smoothing=false bij de blit) · **canvas-tekst = PIXF bitmap-font** (Courier New alleen HTML-UI) · **crisp hi-color pixel-art: géén canvas-gradients** in nieuwe scene-code — verlopen via `stepRect`/`stepGlow` (dither-overgangen), texturen via `speckle`/`grainStreaks`/`rivetLine`, supersampling/AA vervalt · wereld-materialen in `MAT` (hout/staal/messing/leer/metaal/beton/huid/nacht). §6-punten geverifieerd uit de volledige HTML (sprite-grids 256×256/480×220/128×128, geen screen shake, gemengde smoothing, bitmap canvas-tekst, scanlines 2px/2px). Tonen-doel dumps: ~70-80% donker / 15-20% mid / 5% licht. Stijlbewijs: `paintStyleProof` → `ref_assets/styleproof.png` (1920×1080).
- **Bake-pipeline `[VASTGELEGD]` (optie B, user-keuze):** alles met vaste silhouetten wordt eenmalig tot **hoog-res cellen gebakken** (`bakeCell` + `inkCtx`/`outlinedPaint` sticker-contour + `propCell`-cache + `skaterCells` 12 kopingsrichtingen × 7 poses) en per frame `drawImage`-geblit — de JRS-workflow. Variabele segmenten (rails/ledges) blijven live-painters mét contour. Harness ondersteunt echte `drawImage`-blits + transparante rasters (`makeBakeCanvas`/`window.__bakeCanvas`). P-palet bijgewerkt naar warm (bg #0c0a14 · panel #161322 · border #2a2438 · goud #e8b64c · amber #e08a3c · cyaan #6bd8e8 · crème #e8dcc0 · skin #c98d5e); PAL_PLAYER warm/olijf.
- **Klaar (15-11):** menu/splash in JRS-jasje (gebakken cassette-cellen ×5 + VCR-paneel met schroeven/verweerd metaal) `[user 16-11: het tape-menu is SLECHTS test/dev-navigatie — telt NIET mee voor het verhaal]` · grondtextuur-polish sandbox (lichtpools onder floodlights, slijtageplekken + krassen, wereld-verankerd).
- **SCENE-REBUILD `[VASTGELEGD 15-11, laat]` (user):** oude scenes NIET meer oplappen/re-skinnen — scenes worden **vanaf nul opnieuw gebouwd** met de stijlkennis hierboven (compositie, materialen, UI, pacing). **Scene 1 = de beat-down (nacht, skatepark) [GEREALISEERD 15-11]:** `BeatdownScene` + `paintBeatdownBack` v3 in index.html — **rijke painterly night scene (redraw in JRS-stijl)**: verzadigd blauw-violet hemel met wolken/sterren/maan, skyline met warme+blauwe ramen, hek+puntdraad+posters, groene quarter-pipe met "SLUISDAM"-graffiti-piece (kroon+drips), warme diagonale ledge, straatlantaarn met lichtkegel, nat asfalt met lichtpool/reflecties, regen. **Palet ge-ground in de échte JRS-sheets** (huid #f0d0a0→#906040, groen #204030, blauw #203050, cream #f0e0d0). Figuren 1,7× (POSes-systeem + rim light). Titelkaart "SLUISDAM - SKATEPARK - 23:47", zittende speler met sigaret/zippo, Hakkie & Beukie, originele dialoog → FightScene. Menu TAPE 1 → BeatdownScene. Dumps: `ref_assets/beatdown_dump.png` + `beatdown_gang.png` (1920×1080 crisp). **Volgende scenes (kiezen):** ochtend/thuis · vechtscene (nu legacy MK3-sprites) · contest. **Scene-art = AI-gegenereerde pixel-art** (user-keuze 15-11) met code-UI eroverheen.
- **STIJL-/COMPOSITIE-REFERENTIE `[VASTGELEGD 15-11]` = `uploads/plaatje2.png` (user: "dit is wat we willen"):** rijk geschilderde pixel-art nacht-skatepark — diep blauw-violette lucht + **warme gouden lichtpools/reflecties op nat asfalt**, skyline met verlichte ramen + brug over water, straatlantaarn linksboven, chain-link hek met gescheurde posters, graffiti quarter-pipe (skull-piece), ledge links met zittende figuur, **donkere eenvoudige onderband voor UI**. Compositie = figuur links-midden, park midden, stad rechts. Alle scene-frames worden in DEZE look gegenereerd (plaatje2 als style-anchor bij elke generatie). NB: plaatje2 toont een skateboard → in onze frames altijd **inline-skates** (user-correctie) en character = dreadlocks-foto.
- **CHARACTER = LATER `[VASTGELEGD 15-11]` (user: "de character moeten we later maken denk ik"):** het personage (speler + NPC's) krijgt een aparte ontwerp-/realisatieronde NA de scenes; tot die tijd = code-placeholders (huidige PainterPerson). Scenes/omgevingen nu voorrang.
- **UI-REGEL `[VASTGELEGD 15-11]` (user: "er is geen of zo min mogelijk UI" + "alleen tekst als je je cursor op het object houdt"):** interactie = **klikken op in-world objecten** (bv. de fotolijst op tafel); **tekst verschijnt ALLEEN bij hover** over het object (tooltip-teksten naast het object); géén vaste prompts, géén grote panelen/overlays; klik zet ook de hover-state; voorbeeld = ochtend-scene: hover/click fotolijstje → mini-foto wisselt ín het glas + klein bijschrift, E klikt vast. Speler loopt op de voorgrondvloer (y=520, 1,35×) — nooit over meubels heen. Deze regel geldt voor ALLE scenes.
- **OCHTEND-SCENE [GEREALISEERD 15-11]:** `bg_morning_room.png` (gegenereerd, plaatje2-stijl: ochtendzon, bank, tafel met fotolijstje+flyer+draaitray, deur rechts) = backdrop; code-speler (dreadlocks via `PAL_PLAYER.dreads` + crème top) loopt erin; interact-coördinaten op het schilderij afgestemd (foto 672 · flyer 570 · deur 902); beats: fotolijstje → foto-keuze (S.T.O.N.E.D.-bonus) → flyer → "it's time" → ContestScene. Captures `ref_assets/morning_dump.png` + `morning_photo.png`. Thuis-tussenstuk ("home is a door with a light on.") = bestaande regen-wandeling tussen fight en ochtend (nog te herzien in plaatje2-stijl).
- **CHARACTER-DESIGN `[VASTGELEGD 15-11]` (user-referentie: `uploads/518988744_10163088051269828_7038728982420167088_n.jpg`):** de speler = **slanke jongeman met lange donkere dreadlocks**, lichte huid, licht creme shirt, donkere wijde broek, **aggressive inline-skates** (geen skateboard!). Deze look geldt voor alle gegenereerde scenes EN voor de code-speler. **[GEREALISEERD 16-11 — personage-ronde]:** spritesheet (24 cellen: speler ×11 poses + 13 cast) in dezelfde geschilderde stijl als de backdrops (stijl-ref = `bd_scene_idle.png`); cellen in `ref_assets/sprites/`, mapping in `sprites_checklist.md`; `PainterPerson`/`drawFighter` = sprite-first; stand-ins: graai = metal-zanger + junk, stekker = straat-verkoper, wieltje = strand-klant; free-run-skater blijft code-getekend (top-down perspectief — eigen blad = B-level). Foto-optie "SKATE" hint = "the pavement remembers. (+ Timing)" (grant was al Timing).
- **Scherm: 1920×1080 (16:9).** Integer scaling bij pixel-lagen; smoothing aan voor gebakken cellen (zachte pre-rendered look).
- VHS-details `[VERVALLEN door JRS-richting]`: grain-overlay/chroma-offset/tracking-glitch — vervangen door JRS-vignetten/warme grade.
- **Art-richting: 90s/2000s TV-kwaliteit, VHS-kleuren.** Zachte verzadiging, chroma-bleed (kleuren lopen iets uit aan de randen), tape-warmte, lichte ruis/grain, iets opgelichte zwarten. **Geen scanlines** — ook niet als toggle. Het kernpalet blijft (goud #ffcf48 · amber #ff9a2e · groen #58e86b · crimson #ff4757 · cyaan #5be0ff · crème #f4efd8 · bijna-zwart #0a090e · paneel #15141e · rand #3a3750), maar wordt door de VHS-grade gezet.
- VHS-details `[VOORSTEL]`: grain-overlay, chroma-offset bij impact (i.p.v. chromatische aberratie), tracking-glitch als scène-overgang, zachte highlights.
- **Twee art-modes `[VASTGELEGD]` (jouw dictaat):**
  1. **Meeste levels = SVGA-stijl** — de schilderachtige 90s CD-ROM/Neo Geo-look van de Joint Rol Simulator (warme spots, metaalglans, zachte schaduwen, dikke silhouetten). Opgebouwd met **code (canvas-lagen)** + de **eigen spritesheets** uit de referentie waar ze passen (hands, zippo, joint, fx, tray, grinder). **Geen AI-beelden.**
  2. **Vechtlevels = MK3-style sprites** — eigen pixel-fighters als code-spritesheets, gestructureerd naar de MK3-spriteviewer (research 14-11-2026): side-view, frame-sets **Stance (9f) · Walk/Walk Back · Crouch · Block · Being Hit High/Low · Dizzy · Falling · Swept · LP/HP · LK/HK · win-pose**, 1X/2X pixel-perfect zoom, en **palette-swaps** (Hakkie & Beukie = één base, twee tracksuit-paletten). Nooit de echte MK3-sprites gebruiken (Midway-materiaal) — alleen de structuur/animatie-set.
- **Referentiemateriaal (ALLES hierin = stijl-referentie/geen in-game asset):** `/home/user/uploads/joint_rol_simulator_single_file.html` + sheets in `/home/user/ref_assets/`. `[VASTGELEGD]` **géén JRS-art in de game** — tray/zippo/fx/hands zijn vervangen door geschilderde eigen props (maximale wereldconsistentie); vechtlevels houden hun eigen **pixel-sprites** (aparte look); scenes = Sierra-painted en blitten **zacht** (VGA-CRT-look, 1080p), sprite-scenes blijven crisp.
- **Zo min mogelijk UI.** Geen HUD-meters, geen menu's tussen scènes. Informatie leeft in de wereld: telefoon, spaarpot, personage-cues (Fable).
- **Gesprekken = Fallout-tags** (skills + contacten zichtbaar). Check-feedback = vluchtige tekst ("Streetwise 14 vs 12 — SUCCES"), verdwijnt weer.
- Kader `[VASTGELEGD]`: **tv/VCR-behuizing** blijft (jouw keuze; arcade-cabinet vervalt).
- **Assets:** procedureel of base64 in-code. Geen externe bestanden, geen AI-beelden (tenzij expliciet gevraagd), geen copyrighted materiaal.
- **Audio:** WebAudio, procedureel; mute-knop altijd zichtbaar.

## 12. TECHNISCHE KADERS `[VASTGELEGD]`

- PC-first (keyboard + muis). Vanilla HTML/CSS/JS + Canvas 2D. Geen frameworks, geen CDN's, geen build tools.
- **Basis-resolutie: 1920×1080 (16:9).** Scene-interface met `perspective` (topdown · sideview · minigame · iso). **Input → Actions** (raw input abstractie).
- **Combat-kern abstract** (hitbox/timing/stamina/status) met modi: real-time action én versus-arena (SF/MK). `[OPEN]: de versus-arena heeft nog geen plek in de reis.`
- Save = localStorage (versie-gemarkeerd). 60 fps. Standalone `index.html` per milestone.
- Communicatie Nederlands · code/commentaar Engels · in-game tekst Engels.

---

## 13. OPENSTAANDE VRAGEN (bijgewerkt)

**Grootste gaten:**
- [x] **S.T.O.N.E.D.-bestand** — ONTVANGEN (TODO.md, 14-11); kern vastgelegd (6 stats, d20-motor, dialoog zonder dobbelsteen, 1+3 slots). `[OPEN]` **skill-mechanics-document** (strains/tolerantie/money) + overige §7-punten.
- [x] ~~`!DOCTYPE html.txt`~~ — ONTVANGEN als `uploads/joint_rol_simulator_single_file.html` (14-11); gebruikt als stijl-/logica-referentie. Rolling-module zélf nog te bouwen (eigen stijl).
- [ ] **Versus-arena** (SF/MK): waar in de reis?
- [ ] **Eindes concreet:** hoeveel, welke.

**Kleine gaten:**
- [x] Kader: tv/VCR-behuizing (VASTGELEGD).
- [ ] VHS-grade verfijnen (hoeveel grain/bleed — testbaar bij milestone 1).
- [x] MK3-vechtsprites: sprite-set GEDAAN (30 frames × 3 palettes in code; gallery op **G** in-game; dump `ref_assets/sheet_dump.png`).
- [x] SVGA-laag per scene: skatepark, thuiswandeling, ochtendkamer — GEDAAN (geschilderde backdrops via canvas-lagen, PainterPerson met rim-light, lichtkegels/textuur/stippling).
- [x] JRS-props uit de scenes vervangen (tray, zippo, rook, handen = painted); deur-bug cutscene gefixt (afremmen + inlopen); blit = zacht voor scenes / crisp voor sprites.
- [ ] Fight-mechanics (balans, timing, rage-curve) — **geparkeerd** (user: later terug op de fighting mechanics).
- [ ] Skatewedstrijd: score/easter-egg/1-skill-truc.
- [x] Skate-mechanic (inline): FREE RUN-prototype SPEELBAAR (§15); tuning-valkuilen zie §15 defaults.
- [ ] Skate-mechanic koppelen als reis-mini-game in De Week (later).
- [ ] Hardcore-definitie (alleen deadline, of meer?).
- [ ] Trein: wat "eruitgezet" betekent; conducteur-geheugen; skill-by-use; "good citizen"-route.
- [ ] Festival: random-template; quests per cast-lid; romantiek-omvang; festivallocatie Zandhoek bevestigen.
- [ ] Perspectieven per level (sideview proloog/skate; week?; festival?).
- [ ] Gemiste events: hoe streng?
- [ ] Balans-cijfers testen zodra speelbaar (12.3).

---

## 14. TOEKOMST-BESLISSINGEN `[VASTGELEGD — voor later]`
- **Polish-fase ("alles metjes maken"):** zodra de game af is en we alles bijslijpen, gaan de **achtergronden fotorealistisch** (jouw besluit, 14-11). De huidige Sierra/SVGA-painted look blijft de bouwstijl tot die fase. **Bron BESLIST 15-11 (user): AI-gegenereerde geschilderde pixel-art is TOEGESTAAN** (geen-AI-regel ingetrokken voor scenes/omgevingen/personages). Scenes worden nu al zo gemaakt (niet pas in de polish-fase): prompt op rijk geschilderde pixel-art (Sierra/JRS-trant), geen tekst/UI in het beeld (UI = code eroverheen), **postprocessing**: 960×540 art-res + palet-reductie + nearest ×2 upscale (crisp pipeline), standalone HTML via data-URI. Cutscene-frames mogen personages ingeschilderd hebben (crossfade tussen frames).
- **Status milestone 1 (art):** "het is ok voor nu" — geaccepteerd tot de polish-fase.

---

## 15. SKATE-MECHANIC (INLINE) `[VASTGELEGD 15-11]`
Bron: user-spec `skate_mechanic_spec.md` (Tony Hawk-school, drie knoppen). Keuzes na 3 vragen + optieronde:

- **Positionering:** eerst een **herspeelbaar level-prototype** (FREE RUN), later inzetten als **reis-mini-game** (A→B) in De Week. Beide.
- **Perspectief (DEFINITIEF 15-11, bijgesteld 15-11 "schuin boven"):** **Riftbreaker-cameras** — verhoogde schuin-boven-hoek met échte perspectief-projectie (grond loopt naar het verdwijnpunt, props krimpen met afstand, rails convergeren), geschilderd in SVGA/Sierra-stijl. **Geen luchtband meer:** horizon boven de bovenrand (P_K 121440 / P_F 210 / P_HORIZON −20 / P_ZSK 330 / schaalnorm P_Z0 250), grond vult het hele scherm; camera wat verder weg voor meer overzicht (15-11, keuze "meer overzicht"), skater tekent op ~0,92 schaal. Skater groot (~145px) onder-midden, draait met de heading. **Follow-cam (gekozen 15-11):** de camera draait soepel mee met de rijrichting (yaw-lerp dt·5; houdt stand als je achteruit skatet, zodat de view niet 180° draait); WASD is camera-relatief (input wordt met de camera-yaw de wereld in gedraaid); wereld-grondraster (280) roteert mee als dieptecue. Flat top-down (diorama) = verworpen; scanline-grond + camera-ruimte-projectie in `SkateRunScene` (fzOf/frOf).
- **INLINE OVERAL:** de hele game skated op **inline-skates, nooit skateboards** (user-correctie 15-11). ContestScene-rijder draagt skates; board-prop verwijderd.
- **Input (sandbox 15-11):** WASD = camera-relatief sturen t.o.v. de follow-cam (toets houden = pushen) · SHIFT = brake (houden) · jump (tikken, SPACE/Z) · grind (E, contextueel bij een rail; A/D = balanscorrectie tijdens grind).
- **Mechanics-regels** (uit het doc, zie `skate_mechanic_spec.md` §2–§7): goedkope val (geen game over), balansmeter op de rail (helling loopt op; re-mount van dezelfde rail reset niet), juice-meter met flow-state (niet stapelbaar), één pickup-type (geld €5–10), vrij rondrijden zonder finish (sandbox), geen minimumsnelheid, géén tricks/combat/scores in het prototype.
- **Stats via bestaande API alleen** (Shim `Stats.get`/`Perks.has`): Dexterity = topsnelheid/dodge/bocht-veiligheid · Endurance = stamina-pool/herstel · Timing = balanscorrectie (+ `steady_hands`-perk telt mee) · Optics = pickup-/route-reveal-afstand · Nerve = val-hersteltijd + minder schrik-shake · Streetwise = geen effect. **Geen nieuwe stats/strains/formules.**
- **Setting (15-11):** het free-run level is een **skatepark** (rails, kickers/schansen die lanceren, funboxen, grindbare ledges, kwartpijpen, hekwerk met graffiti, schijnwerpers) — géén straat. Kicker contact = auto-launch (geen val).
- **Open-world sandbox (15-11):** free-run = **vrij skatepark** i.p.v. lineaire A→B-run (user: "open world sandbox skatepark"). Zones: centrale plaza (funbox + grindbare ledges + flat rail + kicker) · rail-garden (rails in 3 richtingen + ledge) · kicker-rij + quarter · quarter-corner · street-zone (ledges + funbox) · pyramid-plaza; perimeter-hek, floodlights, banken/prullenbakken, coins (€5–10). Geen doel, geen timer, geen score — **pure free skate**. Soft-wall grenzen rond het terrein.
- **Besturing [VASTGELEGD 15-11]:** camera-relatief **WASD** — toets houden = push (kost stamina, leeg = uitrollen), loslaten = coast, **SHIFT = remmen**, SPACE = springen, **E = grind** (segment-rails in élke richting, ook grindbare ledges; mount bij speed > 40 en dicht bij de rail; pop-off met springen). Geen A/D-dodge meer in free-run (bochten sturen).
- **Defaults (tuning toegestaan, `[OPEN]` bij ongenoegen):** balans-cap 5s (daarna 2,2× helling; auto-afsprong op 5,6s) · flow-state 2,5s (×1,16 snelheid, ×1,3 correctie) · val = 0,8s stilstand (Nerve-verkort), shake, juice leeg, stamina −8 · grind-travel `min(top×1,12, speed+24/s)` · juice: grind 10/s · kickersprong 4 · geld 6 · dodge-passage 6 · idle −4,5/s.
- **Implementatie:** `SkateRunScene` in `index.html` (open sandbox, mulberry32 zaad 1337, perspectief-projectie P_K/P_F/P_ZSK zoals §15), startpositie (0,−620) kijkt naar de centrale plaza; menu-entry **FREE RUN — INLINE 01** in het VCR-tapescherm; harness drijft de scene + dumpt `skater_dump.png`/`skaterun_dump.png`.
- **Niet in prototype:** tricks, meerdere rail-types, AI-skaters, score-systeem. **Sandbox-tuning `[OPEN]`:** grind-formules, zones, snelheden, hek-layout.

## HUISREGEL: ASSET-VERSIE (anti-cache, vast 16-11)
Elke afbeelding wordt geladen via `assetUrl()` met `?v=ASSET_V` (index.html). **Bij ELKE wijziging van een sprite/achtergrond PNG `ASSET_V` ophogen** — anders tonen browsers/proxies de OUDE kunst (verkeerde kijkrichting, halfdoorzichtige randen = "alpha blending"). De testharness stript de query zelf. Sprites: `facing=+1` = naar rechts, `facing=-1` = naar links — altijd. Per cel-sleutel staat de basis-richting in `SPR_BASE_LEFT` (speler-cellen kijken rechts; hakkie/beukie kijken links). Flip compenseert; buildSheet bakt alles als rechts-kijkend; drawSheetCell spiegelt bij facing=-1. Bewijs: probe_flip_p1/m1.

## HUISREGEL: BG-REGISTRATIE (vast, 16-11)
Elke achtergrond waarmee we werken krijgt VOORAF:
1. **Preload** — via `bgImg(src)` (globale `BG_PRELOAD`), zodat er nooit een flits
   van oude fallback-kunst ontstaat; niet geladen = donkere frame.
2. **Hitboxes** — `BG_LAYOUT[bg].solid[]` = vaste objecten (auto's, bank, muren)
   waar niemand doorheen loopt/rijdt.
3. **Positioneringspunten** — `BG_LAYOUT[bg].lanes[]` (loopstroken met voetenlijn-y
   + persichtschaal) en `BG_LAYOUT[bg].anchors` (personages, deuren, interacties,
   zitpunten). ScEnes lezen HIERUIT, niet uit losse constanten.
Zie `BG_LAYOUT` in index.html. Nieuwe achtergrond = registratie meeleveren.

## SPRITE-SHEET v3 (2026-11-16 — user-blad "Pixelkunstpersonageblad in 24 poses")
Bron: `uploads/Pixelkunstpersonageblad in 24 poses.png` (1536x1024, 6x4 raster, bg #181921).
Sneden in `ref_assets/sprites_new/` (24 cellen, p_/npc_/gab_ voorvoegsel).
**Geinstalleerd** (genormaliseerd op 244px-hoogte, onderaan uitgelijnd; oude cellen in
`ref_assets/sprites_v1_backup/`): p_idle/walk1/walk2/run/crouch/jump/grind/sit/punch/kick/hit ->
alle player_-sleutels (walk_a=p_walk1, walk_b=p_run, walk_c=p_walk2, brake=p_crouch,
trick=p_jump, hit/block/dizzy/fall/lying/ko/taunt/lean=p_hit). Cast: kok->lepel,
meisje->vlinder, camera->bandje, hoodie->stekker, beannie->wieltje, leer->duit,
blond->bikkel, groen->graai, dakloos->zwerver, gab_rood->hakkie, gab_blauw->beukie
(gabbers GESPIEGELD bij installatie = basis rechts). Ongebruikt: npc_schort,
npc_conducteur. player_bank_1..4 + sk34_* + sk34_sheet_v2.png ONAANGEROERD.
**SPR_BASE_LEFT is nu leeg** — alle cellen staan "basis rechts"; zet er keys in als
een cel weer links-kijkend wordt aangeleverd.
**FESTIVAL-REGEL (user 16-11):** figuren in de VOORGROND op de schaal van de
geschilderde menigte (~2.2x = ~300px), netjes naast elkaar (geen overlap), VOOR de
menigte staan (niet erin); klik-hotspots (R_LEPEL/R_FERRIS/R_GAB/R_TENT) volgen de
figuren. ASSET_V 20261116d.
**CAST-UITBREIDING (16-11, user-keuze "opnemen"):** SCHORT = de kraamhulp bij de
festival-muntenkar (sprite `sprites/schort.png`, spreekt bij het kopen van munten).
STEMPEL = de conducteur uit de trein-scene — sprite = de conducteur-cel van het nieuwe
blad (`sprites/stempel.png` overschreven met npc_conducteur; oude cel in
sprites_v1_backup); hij staat op het perron + in het interieur (Stempel-menu),
getekend via `SP("stempel", PAL_PLAYER)`. Trein-drive vangt nu pt_trein_station +
pt_trein_menu (DUMP_ALLOW-poort: alleen pt_-prefix).
**FESTIVAL BG v5 (16-11, user-idee "helft minder mensen"):** `bg_festival_night_v5.png`
(op basis van v4; v4 bewaard) — dichte menigte alleen bij het podium, dunne groepjes in
het midden, VOORGROND HELEMAAL LEEG (modder/plassen/bekertjes) zodat de sprites daar
staan en inblenden met het publiek erachter. Game gebruikt v5 (preload + scene);
ASSET_V 20261116f. Hotspots aangepast: R_WAGON {15,185,185,190} (truck), R_STAGE
{320,30,340,165} (podium); personage-zones ongewijzigd (volgen de sprites).
BG_LAYOUT-registratie toegevoegd ("bg_festival_night_v5.png": lane voorgrond y 510-532
scale 2.2; anchors schort/lepel/player/vlinder/bandje/beukie).
**LOOP-CYCLUS REGELS (17-11, "sprite-detail"):**
- Thuisloop (HomeCutscene): 2-frame cyclus walk0/walk1 (p_walk1 <-> p_walk2) op 3 Hz,
  met 2px loop-bob (walk1 = -2px). NOOIT walk1/walk3 combineren (mapten beide naar
  p_walk2 = bevroren houding).
- Vecht-ANIM walk: 3 frames [walk0, walk1, walk2] (p_walk1 -> p_walk2 -> p_run/push),
  ftime 0.12. walk3 = ongebruikt.
- Stilstaande PLAYER-figuren in scnes: pose "idle0" (p_idle), nooit "walk0"
  (dat is een loopstap). NPC-cellen hebben maar 1 pose dus pose-namen doen er
  voor hen niet toe.
- pt_04b_walk2 = vaste extra harness-vangst (andere loophelft) voor loop-QA.
**VISUELE POLISH (17-11):**
- VCR-MONITOR (blit): scanlines (1px donker om de 4px, alpha 0.14) + zachte
  drijvende trackingband (alpha 0.04). Grain + vignet + warme waas waren er al.
- VCR-SCENE-OVERGANG: transT=0.34s bij elke setScene; ruisbanden + donkere
  boven/onderband (drawTransition; zit in frame-loop + __renderSceneTo).
- REGEN (makeRain/drawRain) in: Beatdown, Skatepark, Fight, Blackout/thuis (al),
  NU OOK Contest (70), Freerun (70), Trein-perron (60).
- LAMPGLOED: drawLampGlow (stepGlow-dither, Sierra-stijl) met flikker; thuis-lamp
  (558,122) + perron-lantaarns (134,62)/(323,128).
- WATERGLINTS: drawGlints (2px twinkle-dots) via BG_LAYOUT.glints; festival +
  thuisstraat + perron (registratie meegeleverd, huisregel).
- Leesbaarheid eerst: alles subtiel (scanlines 0.14, gloed 0.085, glints <= 0.65).
**AUDIO (17-11):** alles procedureel (WebAudio, geen externe bestanden).
- BED: tape-hiss (highpass ruis 0.018) + regen-ruis (lowpass, niveau per scène via
  SCENE_RAIN). Start bij eerste input (browserregel); M + knop = mute (master 0/0.9).
- MUZIEK: chiptune-sequencer (MusicSys, 16-staps patronen, lookahead 40ms) met
  7 sfeers (MOODS): menu 68bpm · calm 84 · night 72 · drive 104 · tense 138 ·
  rave 128 (four-on-floor) · fest 120 (melodie+pad). SCENE_MOOD koppelt scnes;
  setScene wisselt sfeer + regenniveau + speelt "static" (tape-ruis) = hoorbare
  begeleiding van de VCR-overgang.
- SFX-TYPEN (16): punch, hit, boom, heart, click, chime, static, whoosh, swing,
  kick, block, grind, land, pickup, buy, phone. Bekabeld: gevecht (lp/hk/dodge),
  skate (take-offs, land, grind, pickup, val), rollen (open+start), telefoon,
  uitbetalingen (rave-deal, Duit-deal), scene-overgangen.
- Rooktest met mock-AudioContext = verplicht bij audio-wijzigingen
  (/tmp/audio_smoke.js patroon; de harness test audio niet — geen AC in node).
**SFEER-FX (17-11):** subtiele achtergrond-beweging, altijd ACHTER de sprites.
- Techniek-huisregel: ALLE scene-FX via fillRect + stepGlow/ditherDisc (de
  dump-context in de harness kent geen arc/gradients; dither past bij pixelstijl).
- Helpers: drawNeon (ademende flikker + incidentele dip), drawWispPlume
  (stijgende damp-wijsjes), drawStringLights (slingerlampjes met twinkle),
  drawTvStatic (ruis + scanlijn), drawSceneFX(c, bgKey) = driver.
- REGISTRATIE: per backdrop in BG_LAYOUT.fx (lamp/neon/wisps/tv/lights);
  scnes roepen drawSceneFX aan = huisregel "lees uit BG_LAYOUT".
- Nu bekabeld: straat (lantaarn + 3 neons + kiosk-neon + damp-pluim),
  koffieshop (3 hanglampen + neon + rook/stoom-wijsjes), jeugdhonk
  (vloerlamp + wandlamp + TV-ruis + tv-wandlicht), kraakpand
  (stoompluif + 2 slingerrijen + tafellamp).
**BUGFIX-RONDE (17-11, sprites + onderbanden):**
- CONTOUR (drawOutlined): schalafhankelijk — 1px bij draws < 170px, 2px erboven
  (Sierra-leesbaarheid blijft; sticker-look weg op kleine sprites). De contour
  wordt LIVE om de pixels getekend; dikte/weglaten kost nooit resolutie.
- VECHTERS (FightScene): blad-cellen worden nu NATIVE op FCELL=240 gebakken
  (drawFighter k-parameter, sprite op ware grootte, geen opschaling bij tekenen).
  Figuren ~200px i.p.v. ~100px = gelijk aan de rest van het spel.
- OCHTEND (woonkamer): staande speler schaal 1.35 -> 2.35 (bank zat op 1.6;
  staand was half zo groot als zittend).
- ONDERBANDEN: generatie-artefact "lower fifth simple and dark" = vlakke donkere
  onderrand. drawSceneImg vult hem sinds 17-11: spiegelt de vloer erboven erin
  (native pixels) als natte reflectie + verdonkert in twee stappen. Geregistreerd
  als BG_LAYOUT[bg].bandRow (rij in het BRONBEELD; mapping volgt uit de
  cover-crop, dus per framing automatisch goed). 14 achtergronden geregistreerd;
  bg_vcr_room bewust zonder (UI-zone); thuis-straat + trein-interieur hebben
  GEEN harde rand (getextureerde vloer) -> niet aangezien.
