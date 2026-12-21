# Vertaalgaten na de tour van alle 32 scènes

Gemeten met de eigen taalmodule (`gameI18n.unmatched`): teksten die in het
Engels of Japans nog in het Nederlands op het scherm komen. Eigennamen
(Wieltje, Sluisdam, Rotgors, Mais, De Vrije Lepel, Stempel) horen daar bij en
hoeven niet vertaald te worden.

## Engels — 38 teksten

Woordenboek: `game-language-data.js`.

- Wieltje
- Je bent arm. Aan het begin
- Indoor rave
- Hakkie en Beukie sluiten je
- 1. Bescherm jezelf
- 2. Blijf helder
- Je bent arm. Aan het begin krijg je
- Je wordt wakker naast een
- Bikkel neemt de leiding. Jouw
- Trick-run
- Na de wedstrijd delen jullie een
- Sluisdam
- Week 1 · Sluisdam
- 1. Skatepark · contact
- Rotgors
- Week 1 · Rotgors
- 1. Metal club · contact
- 2. De Vrije Lepel · contact
- Wieltje zit op de rand van de
- Toeter tikt tegen een radio die
- Duit
- Vanachter de deur dreunt een
- De Vrije Lepel
- Bij De Vrije Lepel beslaan de
- Een scooter verdwijnt om de
- Stempel
- Een conducteur controleert je
- Je kaartje zit in je zak. Buiten
- Lepel staat bij de soepketel.
- Wisselburg · Zandhoek
- Je vindt een plek bij het raam.
- Stempel stelt zich voor en
- Je aansluiting is weg. De
- Je staat op tijd op het
- Laatste kaartcontrole,
- Je hebt je aansluiting
- Mais
- Je hebt een reis gemaakt. De

## Japans — 95 teksten

Woordenboek: `game-language-ja.js`.

- Computer · persoonlijk overzicht
- Je bent arm. Aan het begin
- €0 bij je · €0 gespaard · schuld €50.
- Ontmoetingsplek · skatepark
- Ontmoetingsplek · cafe
- Ontmoetingsplek · youth
- Ontmoetingsplek · metal
- Ontmoetingsplek · soup
- Ontmoetingsplek · street
- Festivalreis · prepare
- Festivalreis · station
- Festivalreis · carriage
- Festivalreis · control
- Festivalreis · transfer
- Festivalreis · missed
- Festivalreis · boarding
- Festivalreis · second
- 0,5× · rustig
- Gereed
- Locaties 0/6 · eindes 0/4
- WERKTITEL
- Wieltje aanklikken
- Oefenplek aanklikken
- Uitgang aanklikken
- Keuzes
- Totaal volume
- Muziek volume
- Effecten volume
- Omgeving volume
- Bediening volume
- €120 bij je · €0 gespaard · schuld €50.
- Hakkie en Beukie sluiten je
- Je bent arm. Aan het begin krijg je
- Je wordt wakker naast een
- Bikkel neemt de leiding. Jouw
- Inlinewedstrijd. Jouw beurt 1 van 3. Bikkel blijft voor.
- Trick-run
- Na de wedstrijd delen jullie een
- €120 bij je · €0 in de spaarpot
- 1. Skatepark · contact
- 2. Koffieshop / café · contact
- 3. Jeugdhonk · contact
- €120 bij je · €0 gespaard · schuld €50. Klik op een plek op de kaart. Via Station koop je een stadskaartje.
- 1. Metal club · contact
- 2. De Vrije Lepel · contact
- 3. De straat · gevaarlijk
- Terug. Het beton is nog
- Wieltje zit op de rand van de
- 2. Kleine deal (€10–55)
- Toeter tikt tegen een radio die
- Terug. Goed. Er is werk of er is
- Duit wijst naar een vastgelopen
- Vanachter de deur dreunt een
- Bij De Vrije Lepel beslaan de
- Een scooter verdwijnt om de
- TELEFOONBALANS €120
- €120 bij je · €0 gespaard · schuld €50. Klik op de spaarpot/tafel voor geldzaken, of op de voordeur om naar buiten te gaan.
- Bij je: €120 · Spaarpot: €0 · Schuld: €50 · Week 1
- Spaarpot, telefoon, huurenvelop en schuldbrief op de salontafel
- Kaartje, alstublieft.
- Een conducteur controleert je
- Trein naar Sluisdam
- Je kaartje zit in je zak. Buiten
- €120 bij je · €0 gespaard · schuld €50. Klik op de coupédeur voor aankomst.
- Lepel staat bij de soepketel.
- Het festivalbewijs
- €120 · schuld €50 · vertraging 0 min
- Je festivalbewijs is gekocht
- €120 bij je · €0 gespaard · schuld €50. Bekijk de route via de flyer aan de muur naast de plant. Klik op de voordeur voor vertrek.
- De trein naar Wisselburg staat
- Wisselburg · Zandhoek
- €120 bij je · €0 gespaard · schuld €50. Klik op de gele automaat voor kaartjes, of op de treindeur voor instappen.
- Je vindt een plek bij het raam.
- €120 bij je · €0 gespaard · schuld €50. Klik op het bagagerek, de reisinformatie, je zitplek of het raam. Elke keuze vervolgt de reis.
- Stempel stelt zich voor en
- 2. Ga rustig in gesprek
- Nog 8 minuten tot vertrek. Het
- €120 bij je · €0 gespaard · schuld €50. Klik op het vertrekbord, het bankje of de doorgang naar het perron. Je bestaande overstaptijd blijft gelden.
- Je aansluiting is weg. De
- Je staat op tijd op het
- €120 bij je · €0 gespaard · schuld €50. Klik op de automaat voor het tweede kaartje, of op de treindeur om in te stappen.
- Laatste kaartcontrole,
- Je hebt je aansluiting
- Vrienden gevonden: 0.
- Festival. Zoek wie je hebt uitgenodigd. Eten, water en rust blijven nodig. Gevonden: nog niemand.
- 1. Zoek Bikkel
- 2. Zoek Wieltje
- 3. Zoek Toeter
- 4. Zoek Lepel
- 5. Zoek Bandje
- 8. Rust (0/2)
- Vrienden gevonden: 5.
- 3. Rust (0/2)
- De maïskolf-mascotte
- Je hebt een reis gemaakt. De

## Aanpak

1. Korte labels: één regel toevoegen aan het woordenboek (zie de aanvulling
   onderaan `game-language-data.js`).
2. Samengestelde regels met `·` worden sinds v5.1 deel voor deel vertaald;
   daarvoor moeten de *delen* in het woordenboek staan (bijv. `Week 1`).
3. Verhalende passages uit de nieuwste scènes (jeugdhonk, soep, straat,
   conducteur, festivalbewijs) staan nog niet in het woordenboek. Dit is
   redactiewerk: de Nederlandse brontekst staat hierboven voluit.
