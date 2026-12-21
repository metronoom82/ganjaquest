# TODO.md — INLINE SKATE MECHANIC (SIMpel, TONY HAWK-STIJL)
## Verplaatsingsmechaniek met balansmeter, juice-meter en goedkope val

> **STATUS:** AANGELEVERD door de user 2026-11-15 (verbatim). Zie game_bible.md §15 voor de vastgelegde keuzes.
> **INSTRUCTIE VOOR DE AGENT:** Lees dit. Stel max 3 vragen. Presenteer 2–3 opties met trade-offs. Geen code tot de gebruiker kiest.
> **BELANGRIJK:** Combat is klein in deze game. Dit is een verplaatsingsmechaniek. Input is Tony Hawk-school (button-combo's), NIET Flick-It. Houd het simpel: drie knoppen + één grind + balansmeter + juice-meter. Geen trick-combo's, geen manual, geen vert.
> **Skills** staan in een ander bestand. Dit document **verwijst** alleen naar de bestaande API. Implementeer geen stats, strains of formules.

---

## 1. DOEL

Een korte, herspeelbare inline-skate-sectie waarmee de speler zich door een gebied verplaatst. Snelheid vs veiligheid is de kern. De speler moet voelen: "ik kan sneller, maar dan riskeer ik een val — en een val kost me mijn flow."

Vorm:
- 1 scherm of 1 korte route.
- 30–90 seconden per run.
- Geen combat.
- Geen game over. Een val kost tijd, snelheid en juice — geen leven.

---

## 2. CORE MECHANIC — DRIE KNOPPEN (TONY HAWK-SCHOOL)

- **Push (hold):** versnellen. Kost stamina.
- **Loslaten:** uitrollen met wrijving.
- **Brake (hold):** vertragen. Veilig door bochten/obstakels.
- **Jump (tap):** over obstakels.
- **Grind (contextueel):** bij een rail, één toets indrukken om te grinden. Tijdens de grind verschijnt de **balansmeter** (zie sectie 4).

Input is **button-based**, geen analoge stick-bewegingen. Tricks zijn optioneel en later; niet in het eerste prototype.

---

## 3. STAT-KOPPELING — ALLEEN VERWIJZEN

| Stat | Effect | Via API |
|------|--------|---------|
| Dexterity | Topsnelheid, dodge-afstand, bochtigheid | `Stats.get('dexterity')` |
| Endurance | Stamina-pool, push-duur, herstel | `Stats.get('endurance')` |
| Timing | Balansmeter-correctie, perfecte landing | `Stats.get('timing')` |
| Optics | Zichtbare routes, verborgen shortcuts | `Stats.get('optics')` |
| Nerve | Paniek bij hoge snelheid, schrik-reactie | `Stats.get('nerve')` |
| Streetwise | Geen effect | — |

De agent mag de exacte invloed tunen, maar **verzint geen nieuwe stats of formules**. Als een API ontbreekt: noteer als `[OPEN]` en stel een minimale interface voor.

---

## 4. BALANSMETER (TIJDENS GRIND)

Dit is de spanning van de grind. Zonder balansmeter is grinden een passieve timer; met balansmeter wordt het een actieve micro-game.

Regels:
- De meter verschijnt zodra de speler op een rail staat.
- De meter helt langzaam naar één kant. De speler corrigeert met links/rechts.
- **Moeilijkheid loopt op:** de helling wordt elke ~10 frames iets sterker. Na ~3 seconden is corrigeren echt werk.
- **Timing beïnvloedt de correctie:** hogere Timing = ruimere correctie-window, langzamere helling.
- **Niet oneindig:** na een maximumduur (bijv. 5–6 seconden) wordt de helling zo sterk dat de speler moet afspringen of vallen. Dit voorkomt dat een speler voor altijd op de rail blijft staan.
- **Niet exploitable:** van de rail springen en er weer op gaan reset de meter **niet**. De waarde blijft staan tot de speler een nieuwe rail pakt of valt.
- **Falen:** meter te ver uit het midden = val. Zie sectie 6.

---

## 5. JUICE-METER (FLOW-BELONING)

Een simpele meter die vult bij succesvolle grinds, jumps en clean landingen.

Regels:
- Vult bij: succesvolle grind, perfecte landing, obstakel ontwijken op snelheid.
- Loopt langzaam leeg als de speler niets doet.
- Bij vol: korte "flow-state" — kleine snelheidsboost en ruimere balansmeter voor een paar seconden.
- Daarna leegt de meter en begint het opnieuw.
- **Geen score-systeem.** De juice-meter is een gevoel, geen puntenlijst.
- **Niet stapelbaar:** flow-state kan niet oneindig verlengd worden door blijven te grinden.

---

## 6. GOEDKOPE VAL

Geen game over. Een val is een korte onderbreking, geen straf die het level reset.

- **Val:** korte stilstand (0.5–1s), screen shake, juice-meter leegt.
- **Stamina:** kleine hap uit de stamina-pool.
- **Snelheid:** terug naar basis. Speler moet opnieuw pushen.
- **Herstart:** speler gaat verder vanaf dezelfde plek, niet vanaf het begin.
- **Geen levens, geen timer-drain tijdens de val.**
- **Faal-state = flow verliezen, niet de run verliezen.**

---

## 7. SIMPELE REGELS

- **Snelheid:** push verhoogt, wrijving verlaagt. Brake verlaagt sneller.
- **Stamina:** push kost stamina; leeg = geen push meer. Uitrollen herstelt langzaam.
- **Obstakels:** jump of brake. Raak = val.
- **Bochten:** te snel = uit de bocht = val. Brake of goede Timing voorkomt dit.
- **Grind:** bij een rail, één toets. Balansmeter actief. Te lang zonder correctie = val.
- **Pickups:** geld, strain-units, of een shortcut-token. Optioneel in prototype.
- **Finish:** duidelijke A→B of een finish-lijn. Geen minimumsnelheid vereist; rustig skaten is ook oké, maar levert minder juice en dus minder flow-beloning.

---

## 8. UI-RICHTING

- **Stamina-balk** zichtbaar.
- **Snelheidsmeter** subtiel (of alleen voelbaar via camera/scroll).
- **Balansmeter** verschijnt alleen tijdens een grind, horizontaal, met duidelijke middenzone.
- **Juice-meter** klein, naast stamina. Pulseert bij vol.
- **Grind-indicator** bij een rail ("PRESS [X] TO GRIND").
- **Val-feedback:** korte screen shake, geen lange animatie.
- **Geen trick-combo UI.** Niet nodig.

---

## 9. IMPLEMENTATIE-VOLGORDE

1. **Basisbeweging:** push, uitrollen, brake. Eén rechte baan.
2. **Obstakels + jump.** Val-state (goedkoop, zoals sectie 6).
3. **Stamina-balk + push-limiet.**
4. **Eén grind-rail** met balansmeter (Timing via API).
5. **Juice-meter** met flow-state.
6. **Eén pickup-type** (geld of strain-unit).
7. **Eén korte route** van A naar B, met een duidelijke finish.

Niet in eerste prototype: tricks, meerdere routes, meerdere rail-types, AI-verkeer, score-systeem.

---

## 10. WAT OPEN BLIJFT — DE AGENT VRAAGT, DE GEBRUIKER BESLIST

- [ ] Is dit een reis-mini-game (A→B) of een level-mechanic (obstakels + herspeelbaar)? → **BESLIST: beide; eerst level-prototype, later travel.**
- [ ] Perspectief: side-view (aanrader) of top-down lane-based? → **BESLIST: semi-3D top-down (Skate or Die-achtig), getild diorama, grotere skater.**
- [ ] Duur van de balansmeter voordat afspringen verplicht is (5s / 6s / anders)?
- [ ] Hoe sterk loopt de helling op (per 10 frames)?
- [ ] Duur van de flow-state bij volle juice-meter (2s / 3s / anders)?
- [ ] Wat kost een val precies (tijd, stamina, juice — en hoeveel)?
- [ ] Zijn er pickups in het prototype, of alleen in een latere versie?
- [ ] Hoe lang duurt een run (30s / 60s / 90s)?
- [ ] Moet de speler een minimumsnelheid halen om te finishen, of is rustig skaten ook oké?
- [ ] Welke API's uit het skill-bestand zijn beschikbaar? → **Stats.get/Perks.has/Checks (S.T.O.N.E.D.-shim in index.html).**

---

## 11. ACCEPTATIE-CRITERIA

- [ ] Speler kan pushen, remmen, springen en vallen (goedkoop).
- [ ] Stamina-balk werkt en beïnvloedt pushen.
- [ ] Minstens één obstakel en één val-state.
- [ ] Eén grind-rail met werkende balansmeter.
- [ ] Balansmeter wordt moeilijker over tijd en is niet exploitable.
- [ ] Juice-meter vult bij succes en geeft korte flow-state.
- [ ] Eén korte route met een duidelijke finish.
- [ ] Stats worden via de bestaande API gebruikt, niet geïmplementeerd.
- [ ] Geen trick-systeem, geen combat, geen extra stats toegevoegd.
- [ ] Minstens één `[VASTGELEGD]` en één nieuwe `[OPEN]` genoteerd.

---

*User-correcties 2026-11-15: het moet INLINE SKATE zijn, geen skateboards (geldt voor de hele game, ook de skatewedstrijd).*
