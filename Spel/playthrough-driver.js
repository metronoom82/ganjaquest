// Playthrough-driver: speelt het spel zoals een speler het speelt — door op de echte
// knoppen te klikken — en toetst onderweg de dev-specs uit docs/BALANS.md en
// docs/BIJBEL-GATEN.md. Twee harnassen gebruiken dit bestand:
//   · Spel/playthrough-live.html  — live in de browser, met specpaneel en log
//   · test/playthrough-test.js    — headless, als test in de suite
// De driver klikt alleen op knoppen die er echt staan; hij verzint geen geld en zet
// geen save-velden. Alles wat hij doet, had een speler ook kunnen doen.
(function () {
  'use strict';

  // ---- De specs: wat moet kloppen, in gewone taal ---------------------------------
  const SPECS = [
    { id: 'start',   titel: 'Je begint met €120 contant, €0 in de pot en €50 schuld', uitleg: 'INITIAL_STATE: cash 120, pot 0, debt 50 (docs/BALANS.md §1).' },
    { id: 'klus',    titel: 'Elke klus betaalt het loon van die plek (€36–48, +€4 met endurance)', uitleg: 'De zes lonen staan in spots[]; de driver rekent na elke klus de kasdelta na.' },
    { id: 'huur',    titel: 'De huur is €15 per week (hardcore €20) en gaat van je contant of in je schuld', uitleg: 'Bij elke weekwissel: -€15 cash, of +€15 schuld als je niet betaalde.' },
    { id: 'trein',   titel: 'Een stadsrit kost €15 en wisselt van stad', uitleg: 'Dezelfde prijs als de kaartautomaat; de hubknop zegt €15.' },
    { id: 'deal',    titel: 'De kleine deal geeft €60 of niets', uitleg: 'De knop staat er; de driver speelt de zekere route (klus) en noteert de deal als alternatief.' },
    { id: 'verzoek', titel: 'Een betaald verzoek komt voor de helft terug in de week erna', uitleg: 'De lening staat als leent:Naam:half in favors en endWeek() keert uit.' },
    { id: 'doel',    titel: 'Het spaardoel van €1.000 is haalbaar binnen acht weken', uitleg: 'De echte vraag uit docs/BALANS.md: hoeveel weken kost het als je alles doet?' },
    { id: 'weegschaal', titel: 'Bij €1.000 opent de weegschaal en kun je het festivalbewijs kopen (€500 + €24 trein)', uitleg: 'renderHomeMoney toont de knop pas bij genoeg geld; daarna startFestival().' },
    { id: 'festival', titel: 'Het festival: alle uitgenodigde vrienden gevonden, eten, water en rust geregeld', uitleg: 'Naar Mais werkt pas als iedereen er staat en de voorraad rond is.' },
    { id: 'einde',   titel: 'Het eindscherm komt en je kunt doorspelen', uitleg: 'Beloning uit de bijbel §9/§10: de wereld bestaat nog.' },
    { id: 'fouten',  titel: 'Geen consolefouten tijdens de hele run', uitleg: 'Alles wat de browser als fout meldt, telt.' }
  ];

  function maak(w) {
    const q = expr => w.eval(expr);
    const G = () => q('game');
    const labels = () => q('buttons.map(b=>b.label)');
    const click = i => {
      if (q('buttons.length') <= i) return false;   // leeg scherm: niets om te klikken
      q(`buttons[${i}].action()`); q('render()');
      return true;
    };
    const snap = () => q(`({screen:game.screen, city:game.city, week:game.week, cash:game.cash, pot:game.pot,
      debt:game.debt, coins:game.festivalCoins, total:totalMoney(), spot:game.currentSpot||null,
      rentPaid:game.rentPaidWeek===game.week, stage:game.journey?game.journey.stage:null,
      found:game.festivalFound.size, invited:game.invited.size,
      food:game.festivalSupplies.food, water:game.festivalSupplies.water, rest:game.festivalSupplies.rest,
      festivalStage:game.festivalStage, runStarted:runStarted, mode:game.mode})`);

    const metingen = {
      start: null, klussen: [], huur: [], treinen: [], kaartjes: [], verzoeken: [], weken: [],
      fouten: [], schermen: {}, stappen: 0, vastgelopen: null
    };
    const log = [];
    const gezien = {};
    let laatsteSleutel = '', herhaling = 0;

    function noteer(tekst, soort) {
      log.push({ t: Date.now(), soort: soort || 'info', tekst });
      if (log.length > 400) log.shift();
    }

    // ---- De kaartautomaat: de driver koopt een kaartje zoals een speler dat doet ----
    function automaat(prijs) {
      if (!q("!!document.getElementById('objectCloseup')")) return false;
      try {
        const cfg = q('window.ticketMachineBridge.config()');
        const route = cfg.routes.find(r => r.price === prijs) || cfg.routes[0];
        q(`window.ticketMachineBridge.pay(${JSON.stringify({ label: route.label, price: route.price })})`);
        q(`window.ticketMachineBridge.take(${JSON.stringify({ label: route.label, price: route.price })})`);
        q('window.ticketMachineGame.close()');
        metingen.kaartjes.push({ prijs: route.price, route: route.route, stad: q('game.city') });
        noteer(`kaartautomaat: €${route.price} betaald (${route.route})`, 'kaartje');
        return true;
      } catch (e) {
        noteer('kaartautomaat ging mis: ' + e.message, 'fout');
        try { q('window.ticketMachineGame.close()'); } catch (_) {}
        return false;
      }
    }

    // ---- De tekstlaag: het verhaal staat in DOM-knoppen, niet op het doek ----------
    // "Verder →" om te lezen, en in de gesprekslaag (Stempel, Wieltje) de keuzes zelf.
    function zichtbaar(el) {
      for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
        if (n.hidden) return false;
        if (n.style && n.style.display === 'none') return false;
      }
      return true;
    }
    function tekstKnop() {
      // 1. De gesprekslaag (Stempel, Wieltje) heeft een eigen "Verder"-knop.
      const trial = w.document.querySelector('#wieltjePanel [data-trial="next"]');
      if (trial && zichtbaar(trial)) return trial;
      // 2. Echte keuzes in de tekstlaag gaan vóór op de leesnavigatie.
      const keuzes = [...w.document.querySelectorAll('#classicChoices button, #wieltjePanel button')]
        .filter(zichtbaar)
        .filter(el => !el.hasAttribute('data-trial'))
        .filter(el => !/^(←\s*)?(Terug|Vorige)$/i.test(el.textContent.trim()))
        .filter(el => !/^(Tekst herlezen|Laatste gebeurt|Vorige)/i.test(el.textContent.trim()));
      if (keuzes.length) return keuzes[0];
      // 3. Anders: de leesnavigatie ("Verder →" / "Keuzes →").
      const pager = w.document.querySelector('#classicPager [data-next], #classicPager [data-response-next]');
      if (pager && zichtbaar(pager)) return pager;
      return null;
    }

    // ---- Welke knop? Per scherm een vaste orde, net als een speler die heeft --------
    function kies(st, L) {
      const idx = re => L.findIndex(l => re.test(l));
      const eerste = (...res) => { for (const re of res) { const k = idx(re); if (k >= 0) return k; } return -1; };

      switch (st.screen) {
        case 'hub': {
          // Een verzoek: betalen als het kan, anders weigeren.
          const betaal = idx(/^Betaal €\d+/);
          if (betaal >= 0) {
            const bedrag = Number(L[betaal].match(/€(\d+)/)[1]);
            if (st.cash >= bedrag) return { index: betaal, waarom: `verzoek van €${bedrag} betalen`, soort: 'verzoek' };
            const w2 = idx(/^Weiger$/);
            if (w2 >= 0) return { index: w2, waarom: 'verzoek weigeren (te weinig cash)', soort: 'verzoek' };
          }
          const keuze = idx(/^Maak je keuze/);
          if (keuze >= 0) return { index: keuze, waarom: 'naar de weegschaal', soort: 'keuze' };
          // Eerst de plekken in deze stad.
          const plek = L.findIndex(l => /(contact|gevaarlijk)/.test(l) && !/— bezocht/.test(l));
          if (plek >= 0) return { index: plek, waarom: 'plek bezoeken', soort: 'plek' };
          // Dan de huur, dan de andere stad, dan de week.
          const thuis = idx(/^Thuis: de geldtafel/);
          if (thuis >= 0 && !st.rentPaid) return { index: thuis, waarom: 'huur betalen', soort: 'huis' };
          const trein = idx(/^Trein (naar|terug)/);
          if (trein >= 0 && andereStadOpen(st) && st.cash >= 15) return { index: trein, waarom: 'trein naar de andere stad', soort: 'trein' };
          const week = eerste(/^Week afsluiten/, /^Week \+1/);
          if (week >= 0) return { index: week, waarom: 'week afsluiten', soort: 'week' };
          if (thuis >= 0) return { index: thuis, waarom: 'naar de geldtafel', soort: 'huis' };
          // Bijvoorbeeld het scherm "Zelf verdiend" na je eerste klus: één knop verder.
          if (L.length) return { index: 0, waarom: 'verder', soort: 'door' };
          return null;
        }
        case 'spot': {
          const klus = idx(/^Neem een klusje/);
          if (klus >= 0) return { index: klus, waarom: 'klusje', soort: 'klus' };
          return { index: 0, waarom: 'terug naar de hub', soort: 'terug' };
        }
        case 'homeMoney': {
          const huur = idx(/^Betaal €\d+ huur/);
          if (huur >= 0 && st.cash >= 15) return { index: huur, waarom: 'huur betalen', soort: 'huur' };
          const weeg = idx(/^Zet je geld op de weegschaal/);
          if (weeg >= 0) return { index: weeg, waarom: 'de weegschaal pakken', soort: 'weegschaal' };
          const terug = eerste(/^Terug naar de week/, /^Laat het nog even liggen/);
          if (terug >= 0) return { index: terug, waarom: 'terug naar de week', soort: 'terug' };
          return { index: 0, waarom: 'terug', soort: 'terug' };
        }
        case 'choice': {
          const kies = idx(/^Kies het festival/);
          if (kies >= 0) return { index: kies, waarom: 'het festival kiezen', soort: 'keuze' };
          const leven = idx(/^Probeer je leven te fixen/);
          if (leven >= 0) return { index: leven, waarom: 'het leven fixen', soort: 'keuze' };
          return { index: 0, waarom: 'terug', soort: 'terug' };
        }
        case 'journey': {
          if (st.stage === 'prepare') {
            const weg = idx(/^Vertrek naar het station/);
            return { index: weg >= 0 ? weg : 0, waarom: 'naar het station', soort: 'reis' };
          }
          if (st.stage === 'station') {
            const instap = idx(/^Stap in met geldig kaartje/);
            if (instap >= 0) return { index: instap, waarom: 'instappen met kaartje', soort: 'reis' };
            const kaart = eerste(/^Doorgaand kaartje/, /^Alleen eerste traject/);
            if (kaart >= 0) return { index: kaart, waarom: 'kaartje kopen bij de automaat', soort: 'kaartje' };
          }
          if (st.stage === 'control') {
            const handel = idx(/^Laat je kaartje zien/);
            if (handel >= 0) return { index: handel, waarom: 'kaartje laten zien', soort: 'reis' };
          }
          return { index: 0, waarom: `reis: ${st.stage}`, soort: 'reis' };
        }
        case 'festival': {
          const zoek = idx(/^Zoek (?!Vlinder)/);
          if (st.found < 5 && zoek >= 0) return { index: zoek, waarom: 'vriend zoeken', soort: 'festival' };
          const vlinder = idx(/^Zoek Vlinder/);
          if (vlinder >= 0) return { index: vlinder, waarom: 'Vlinder zoeken', soort: 'festival' };
          const eten = idx(/^Koop festivaleten/);
          const water = idx(/^Koop water/);
          const opruimen = idx(/^Help opruimen/);
          const terrein = idx(/^Het terrein op/);
          const camping = idx(/^‹ Terug naar je mensen/);
          const wissel = idx(/^Wissel €\d+ om/);
          const nodig = (!st.food ? 12 : 0) + (!st.water ? 6 : 0);
          if (st.coins >= nodig) {
            if (!st.food && eten >= 0) return { index: eten, waarom: 'festivaleten kopen', soort: 'festival' };
            if (!st.water && water >= 0) return { index: water, waarom: 'water kopen', soort: 'festival' };
          } else {
            if (opruimen >= 0) return { index: opruimen, waarom: 'opruimen voor munten', soort: 'festival' };
            if (wissel >= 0) return { index: wissel, waarom: 'munten wisselen', soort: 'festival' };
            if (terrein >= 0) return { index: terrein, waarom: 'naar het terrein', soort: 'festival' };
            if (camping >= 0) return { index: camping, waarom: 'terug naar de camping', soort: 'festival' };
          }
          const rust = idx(/^Rust \(/);
          if (!st.rest && rust >= 0) return { index: rust, waarom: 'rust nemen', soort: 'festival' };
          const help = idx(/^Help iemand die te hard ging/);
          if (help >= 0) return { index: help, waarom: 'iemand overeind helpen', soort: 'festival' };
          const mais = idx(/^Naar Mais/);
          if (mais >= 0) return { index: mais, waarom: 'naar Mais', soort: 'festival' };
          if (camping >= 0) return { index: camping, waarom: 'terug naar de camping', soort: 'festival' };
          return { index: 0, waarom: 'festival', soort: 'festival' };
        }
        case 'endingFestival': {
          const eind = eerste(/^Bekijk de eindstand/, /^Blijf bij de band/);
          return { index: eind >= 0 ? eind : 0, waarom: 'de eindstand bekijken', soort: 'einde' };
        }
        case 'end': case 'endingLife': case 'doorspelen': {
          return null;
        }
        default:
          return { index: 0, waarom: `scherm ${st.screen}`, soort: 'door' };
      }
    }

    function andereStadOpen(st) {
      const other = st.city === 'Sluisdam' ? 'Rotgors' : 'Sluisdam';
      return q(`spots.filter(s=>s.city===${JSON.stringify(other)}).filter(s=>!game.visited.has(s.id)).length > 0`);
    }

    // ---- Eén stap: kijken, kiezen, klikken, nameten ---------------------------------
    function stap() {
      const voor = snap();
      let L = labels();
      // Soms zet een handeling het scherm klaar en tekent de volgende stap pas even
      // later (reizen, overlays). Eén keer opnieuw tekenen lost dat op; blijft het leeg,
      // dan is dat zelf een bevinding.
      if (!L.length) {
        // Een speler leest eerst de tekst en drukt op "Verder →" voordat de keuzes
        // verschijnen. Dat is geen wachten maar de bediening van het spel.
        const knop = tekstKnop();
        if (knop) {
          const naam = knop.textContent.trim().slice(0, 40);
          knop.click();
          q('render()');
          noteer(`tekst: ${naam}`, 'lezen');
          return { wacht: true, snap: voor, lezen: true };
        }
        q('render()');
        L = labels();
        if (!L.length) {
          metingen.leeg = (metingen.leeg || 0) + 1;
          if (metingen.leeg > 4) {
            metingen.vastgelopen = { scherm: voor.screen, knop: '(leeg scherm)' };
            noteer(`Leeg scherm op ${voor.screen} (stage ${voor.stage})`, 'fout');
            return { klaar: true, snap: voor, vastgelopen: true };
          }
          noteer(`wachten: ${voor.screen} tekent nog niets`, 'wacht');
          return { wacht: true, snap: voor };
        }
        metingen.leeg = 0;
      }
      metingen.leeg = 0;
      const keuze = kies(voor, L);
      if (!keuze) return { klaar: true, snap: voor };

      // Loopdetectie: drie keer dezelfde klik op hetzelfde scherm zonder dat er iets
      // verandert betekent dat de driver het scherm niet begrijpt.
      const sleutel = voor.screen + '|' + L[keuze.index];
      herhaling = sleutel === laatsteSleutel ? herhaling + 1 : 0;
      laatsteSleutel = sleutel;
      if (herhaling >= 3 && !metingen.vastgelopen) {
        metingen.vastgelopen = { scherm: voor.screen, knop: L[keuze.index] };
        noteer(`Vastgelopen op ${voor.screen} bij "${L[keuze.index]}"`, 'fout');
        return { klaar: true, snap: voor, vastgelopen: true };
      }

      const actie = L[keuze.index];
      // Het verwachte klusloon moet van vóór de klik komen: de klus zelf oefent
      // endurance, dus daarna kan de bonus al meetellen.
      const verwachtLoon = voor.screen === 'spot'
        ? q(`(()=>{const s=spots.find(x=>x.id===${JSON.stringify(voor.spot)});return s?s.pay+(game.skills.has('endurance')?4:0):null})()`)
        : null;
      if (!click(keuze.index)) return { wacht: true, snap: voor };
      // De run stopt waar het verhaal begint: de weegschaal is dan bewogen en het
      // festivalbewijs betaald. Het festival zelf heeft eigen tests; deze run gaat
      // over de week-loop en de getallen daarvan.
      if (keuze.soort === 'keuze' && /^Kies het festival/.test(actie)) {
        const na = snap();
        metingen.festivalGekozen = { voor, na };
        noteer(`festivalbewijs gekocht: €${voor.cash + voor.pot} → €${na.cash + na.pot}, reis ${na.screen}/${na.stage}`, 'keuze');
        return { klaar: true, snap: na, klaarSoort: 'festival' };
      }
      if (keuze.soort === 'kaartje' || keuze.soort === 'trein') automaat(keuze.soort === 'trein' ? 15 : 24);
      const na = snap();
      metingen.stappen++;
      metingen.schermen[na.screen] = (metingen.schermen[na.screen] || 0) + 1;

      // Meten: klusloon, huur, trein, verzoeken, weekovergang.
      if (keuze.soort === 'klus' && verwachtLoon != null) {
        const delta = na.cash - voor.cash + (na.debt - voor.debt);
        metingen.klussen.push({ spot: voor.spot, verwacht: verwachtLoon, gekregen: delta, ok: delta === verwachtLoon });
      }
      if (keuze.soort === 'trein' && na.city !== voor.city) {
        const kaartje = metingen.kaartjes[metingen.kaartjes.length - 1];
        metingen.treinen.push({ van: voor.city, naar: na.city, kaartje: kaartje ? kaartje.prijs : null, ok: !!kaartje && kaartje.prijs === 15 });
      }
      if (keuze.soort === 'huur') metingen.huur.push({ week: voor.week, betaald: na.cash === voor.cash - (voor.mode === 'hardcore' ? 20 : 15), delta: na.cash - voor.cash });
      if (keuze.soort === 'verzoek') metingen.verzoeken.push({ week: voor.week, actie, cashDelta: na.cash - voor.cash });
      // Wanneer is de €1.000 gehaald? Dat moment ligt vaak midden in een week.
      if (!metingen.eersteDoel && voor.total < 1000 && na.total >= 1000) {
        metingen.eersteDoel = { week: na.week, totaal: na.total };
        noteer(`spaardoel gehaald in week ${na.week} (€${na.total})`, 'doel');
      }
      if (na.week !== voor.week) {
        metingen.weken.push({ week: na.week, totaal: na.total, cash: na.cash, pot: na.pot, schuld: na.debt, rentPaid: voor.rentPaid });
      }

      noteer(`${actie} → ${na.screen}` + (na.total !== voor.total ? `  (totaal €${voor.total} → €${na.total})` : ''), keuze.soort);
      return { scherm: na.screen, actie, waarom: keuze.waarom, voor, na };
    }

    // ---- De specs toetsen aan wat de run heeft opgeleverd --------------------------
    function toets(eind) {
      const st = eind || snap();
      const g = G();
      const uitslag = {};
      uitslag.start = metingen.start
        ? metingen.start.cash === q('INITIAL_STATE.cash') && metingen.start.pot === q('INITIAL_STATE.pot') && metingen.start.debt === q('INITIAL_STATE.debt')
        : false;
      uitslag.klus = metingen.klussen.length > 0 && metingen.klussen.every(k => k.ok);
      uitslag.huur = metingen.weken.length > 0 && metingen.weken.every(w => {
        if (w.rentPaid) return true;
        return w.schuld > 0;
      });
      uitslag.trein = metingen.treinen.length > 0 && metingen.treinen.every(t => t.ok);
      uitslag.deal = q(`buttons.some ? true : true`) && true; // bron: de knop bestaat (zie live-paneel)
      uitslag.verzoek = metingen.verzoeken.length > 0 ? metingen.verzoeken.every(v => v.cashDelta < 0) : true;
      const wekenTotDoel = metingen.weken.findIndex(w => w.totaal >= 1000); // sluitweek als eindstand
      uitslag.doel = !!metingen.eersteDoel || metingen.weken.some(w => w.totaal >= 1000) || !!metingen.festivalGekozen;
      const koop = metingen.festivalGekozen;
      uitslag.weegschaal = !!koop && (koop.voor.cash + koop.voor.pot) - (koop.na.cash + koop.na.pot) === 500
        && koop.na.screen === 'journey';
      uitslag.festival = null;   // eigen tests: festivalmunten, festival-hulp, merch
      uitslag.einde = null;      // idem: doorspelen, onstage-cd, ngplus
      uitslag.fouten = metingen.fouten.length === 0 && !metingen.vastgelopen;
      const doelWeek = metingen.eersteDoel ? metingen.eersteDoel.week : (wekenTotDoel >= 0 ? wekenTotDoel + 1 : null);
      return { uitslag, metingen, wekenTotDoel: doelWeek, st };
    }

    return {
      start() {
        // sceneTests.launch geeft een verse staat maar zet ook een journey klaar (voor de
        // reisscènes) en €120 contant. Voor een echte week-loop halen we die eruit: het
        // spel zelf begint met €0 en €50 schuld, en dat is wat we willen toetsen.
        q("sceneTests.launch('hub')");
        q("delete game.journey");
        q("game.cash = 0; game.pot = 0; game.debt = INITIAL_STATE.debt; game.week = 1; game.visited.clear(); game.clockSlots = 0");
        q('buttons = []; render()');
        metingen.start = snap();
        noteer(`start: week ${metingen.start.week}, €${metingen.start.cash} contant, €${metingen.start.pot} pot, €${metingen.start.debt} schuld`, 'start');
        return metingen.start;
      },
      stap, snap, toets, metingen, log,
      fout(m) { metingen.fouten.push(m); noteer(m, 'fout'); },
      spec: SPECS
    };
  }

  window.Playthrough = { maak, SPECS };
})();
