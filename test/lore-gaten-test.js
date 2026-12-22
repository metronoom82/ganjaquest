// De twee lore-gaten uit de bijbel: de beroving op straat en de backstage-route van Graai.
// De dobbelsteen wordt vastgezet, zodat beide takken van elke check aan bod komen.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const { pathToFileURL } = require('url');

const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
let fout = 0;
const check = (naam, ok, extra = '') => {
  if (!ok) fout++;
  console.log((ok ? 'OK   ' : 'FOUT ') + naam + (extra ? '  ' + extra : ''));
};

(async () => {
  const vc = new VirtualConsole();
  const fouten = [];
  vc.on('jsdomError', e => { const m = e.message || ''; if (!/Not implemented|drawImage|InvalidStateError|CanvasRenderingContext2D/.test(m)) fouten.push(m.split('\n')[0]); });
  vc.on('error', (...a) => fouten.push(String(a.join(' ')).slice(0, 160)));

  const dom = await JSDOM.fromFile(file, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    url: pathToFileURL(file).href,
    beforeParse(w) {
      w.HTMLMediaElement.prototype.play = () => Promise.resolve();
      w.HTMLMediaElement.prototype.pause = () => {};
      w.HTMLMediaElement.prototype.load = () => {};
      Object.defineProperty(w.HTMLMediaElement.prototype, 'readyState', { get: () => 4 });
      w.confirm = () => true;
    }
  });
  const w = dom.window;
  await new Promise(r => setTimeout(r, 2500));
  const ev = expr => w.eval(expr);
  const druk = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, view: w }));
  // De keuzeknoppen verschijnen soms pas na een paar regels tekst: eerst doorbladeren.
  const klik = label => {
    for (let poging = 0; poging < 12; poging++) {
      const knop = [...w.document.querySelectorAll('button')].find(el => (el.textContent || '').includes(label));
      if (knop) { druk(knop); return knop; }
      const verder = [...w.document.querySelectorAll('#classicPager [data-next],#classicPager [data-response-next],#classicPager button')].pop();
      if (!verder) break;
      druk(verder);
    }
    throw new Error('knop niet gevonden: ' + label);
  };
  // Zet de dobbelsteen vast: elke worp pakt de volgende waarde uit de reeks.
  const dobbel = waarden => {
    ev(`(()=>{ let n=0; const reeks=${JSON.stringify(waarden)}; Math.random=()=>reeks[Math.min(n++, reeks.length-1)]; })()`);
  };

  check('spel geladen', !!ev('typeof game'), ev('typeof game'));

  // 1. De straat, gelukte deal: volle prijs.
  ev("sceneTests.launch('spot:street')");
  dobbel([0.95]);
  klik('Deal aan het hek');
  check('straatdeal lukt met een hoge worp', ev('game.cash') === 145, 'cash ' + ev('game.cash'));
  check('de log noemt de volle prijs', /Volle prijs/.test(ev('game.log')), ev('game.log').slice(0, 80));

  // 2. De straat, mislukte deal en mislukte ontsnapping: de helft van het geld kwijt.
  ev("sceneTests.launch('spot:street')");
  dobbel([0, 0]);
  klik('Deal aan het hek');
  check('beroving: de helft van het geld weg', ev('game.cash') === 60, 'cash ' + ev('game.cash'));
  check('de spaarpot blijft veilig thuis', /spaarpot thuis is veilig/.test(ev('game.log')), ev('game.log').slice(0, 120));

  // 3. De straat, mislukte deal maar wel weggekomen: €5 die al in je hand zat.
  ev("sceneTests.launch('spot:street')");
  dobbel([0, 0.95]);
  klik('Deal aan het hek');
  check('wegkomen levert €5 op', ev('game.cash') === 125, 'cash ' + ev('game.cash'));

  // 4. De deur boven: alleen als je de naam Graai kent.
  ev("sceneTests.launch('spot:soup')");
  const zonder = ev("(()=>{ renderSpot(); return buttons.some(b=>b.label.includes('deur boven')); })()");
  check('zonder de naam Graai geen deur boven', zonder === false);
  dobbel([0.95]);
  const deur = ev("(()=>{ game.graaiRevealed=true; renderSpot(); const b=buttons.find(x=>x.label.includes('deur boven')); if(!b) return 'geen knop'; b.action(); return [...game.favors]; })()");
  check('de knop verschijnt zodra je Graai kent', Array.isArray(deur), JSON.stringify(deur).slice(0, 60));
  check('backstage-route verdiend', ev("game.favors.has('backstage-route')") === true);

  // 5. Het festival: de joint achter het doek.
  ev("sceneTests.launch('festival')");
  const back = ev("(()=>{ game.favors.add('backstage-route'); festivalTerrein = true; buttons = []; renderFestival(); const b=buttons.find(x=>x.label.includes('backstage')); if(!b) return 'geen knop'; b.action(); return [...game.favors]; })()");
  check('de backstageknop staat op het festival', Array.isArray(back), JSON.stringify(back).slice(0, 80));
  check('joint backstage gerookt', ev("game.favors.has('backstage-joint')") === true);
  check('backstage telt als rust', ev('game.festivalSupplies.rest') === true);

  // 6. Het festival: iemand die te hard ging overeind helpen telt mee voor de bende.
  ev("sceneTests.launch('festival')");
  const voorHelp = ev('game.festivalFound.size');
  dobbel([0.95]);
  const hulp = ev("(()=>{ festivalTerrein = false; buttons = []; renderFestival(); const b=buttons.find(x=>x.label.includes('te hard ging')); if(!b) return 'geen knop'; button=y=>{}; b.action(); return {gevonden:[...game.festivalFound], geholpen:[...game.festivalHelped]}; })()");
  check('de helpknop staat op het festival', typeof hulp === 'object', JSON.stringify(hulp).slice(0, 90));
  check('geholpen telt mee voor de bende', ev('game.festivalFound.size') === voorHelp + 1, ev('game.festivalFound.size'));
  check('de hulp wordt onthouden', ev('game.festivalHelped.size') === 1, ev('[...game.festivalHelped]'));
  const eind = ev("(()=>{ game.festivalFound.add('Bikkel'); renderEndingFestival(); return currentStory.paragraphs.join(' '); })()");
  check('het einde noemt wie je hielp', /hielp/.test(eind), eind.slice(0, 60));

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
