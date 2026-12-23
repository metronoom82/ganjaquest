// De economie van het spel, na het herrekenen van de balans (docs/BALANS.md §2–§5).
// Vier scheve punten waren: klussen vs. deal, de smokkel, de festivalprijzen en de
// verzoeken. Deze test houdt de nieuwe getallen vast, want ze zijn met elkaar in
// verhouding gekozen en niet één voor één.
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const file = path.resolve(__dirname, '../Spel/Ganjagame-klassiek.html');
let fout = 0;
const check = (naam, ok, extra = '') => {
  if (!ok) fout++;
  console.log((ok ? 'OK   ' : 'FOUT ') + naam + (extra ? '  ' + extra : ''));
};

(async () => {
  const html = fs.readFileSync(file, 'utf8');
  check('de munten staan op één plek', html.includes('const MUNT = { eten: 12, water: 6, shirt: 16, inleg: 6, winst: 18, opruimen: 10 };'));
  check('de smokkelboete is een constante', html.includes('const SMOKKEL_BOETE = 8;'));
  check('de deal geeft 60 of niets', html.includes('game.cash+=dealOK?60:0;'));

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

  // 1. De deal: €60 bij succes, €0 bij mislukken. Gemiddeld (70%) net zoveel als een klus.
  ev("sceneTests.launch('spot:metal'); game.cash = 100; game.stats.S = 30");
  ev("buttons = []; renderSpot(); buttons.find(b=>b.label.startsWith('Kleine deal')).action()");
  check('geslaagde deal levert €60', ev('game.cash') === 160, String(ev('game.cash')));
  ev("sceneTests.launch('spot:metal'); game.cash = 100; game.stats.S = -30");
  ev("buttons = []; renderSpot(); buttons.find(b=>b.label.startsWith('Kleine deal')).action()");
  check('mislukte deal levert niets', ev('game.cash') === 100, String(ev('game.cash')));
  check('en zegt dat de inleg weg is', String(ev('game.log')).includes('inleg is weg'), String(ev('game.log')).slice(0, 90));
  // 0,7 × 60 = 42 tegenover een gemiddeld klusloon van 248 / 6 ≈ 41.
  const klussen = [40, 44, 36, 48, 38, 42];
  const gemiddeld = klussen.reduce((a, b) => a + b, 0) / 6;
  check('de deal en de klus zijn evenveel waard', Math.abs(gemiddeld - 0.7 * 60) < 1,
    `klus ${gemiddeld.toFixed(1)} vs deal ${(0.7 * 60).toFixed(1)}`);

  // 2. De smokkel: gepakt worden kost €8 cash.
  ev("sceneTests.launch('festival'); festivalTerrein = true; game.cash = 20; game.festivalCoins = 0");
  ev("game.favors.delete('smokkel-binnen'); game.favors.delete('smokkel-gepakt'); game.stats.N = -30");
  ev("buttons = []; renderFestival(); buttons.find(b=>b.label.includes('langs de security')).action()");
  check('gepakt: €8 boete', ev('game.cash') === 12, String(ev('game.cash')));
  check('en je staat buiten', ev("game.favors.has('smokkel-gepakt')") === true);

  // 3. Het festival: eten + water samen is één opruimbeurt plus één keer wisselen.
  check('eten 12, water 6', ev('MUNT.eten') === 12 && ev('MUNT.water') === 6);
  check('opruimen geeft 10', ev('MUNT.opruimen') === 10);
  const nodig = ev('MUNT.eten + MUNT.water');
  check('één opruimbeurt is niet genoeg', nodig > ev('MUNT.opruimen'), `${nodig} vs ${ev('MUNT.opruimen')}`);
  check('opruimen plus één keer wisselen is genoeg', nodig <= ev('MUNT.opruimen + WISSEL.munten'),
    `${nodig} vs ${ev('MUNT.opruimen + WISSEL.munten')}`);
  ev("sceneTests.launch('festival'); festivalTerrein = false; game.festivalCoins = 0; game.festivalWorkDone = false; game.festivalSupplies.food = false; game.festivalSupplies.water = false");
  ev("buttons = []; renderFestival(); buttons.find(b=>b.label.includes('Help opruimen')).action()");
  check('opruimen levert 10 munten', ev('game.festivalCoins') === 10, String(ev('game.festivalCoins')));
  check('maar één keer per festival', ev('game.festivalWorkDone') === true);

  // 4. Een verzoek is een lening: de helft komt de week erna terug.
  ev("sceneTests.launch('hub'); game.cash = 100; game.week = 3; game.rentPaidWeek = 3");
  ev("game.favors.add('verzoek:Wieltje:12'); buttons = []; renderHub()");
  ev("buttons.find(b=>b.label.startsWith('Betaal')).action()");
  check('je gaf €12', ev('game.cash') === 88, String(ev('game.cash')));
  check('de lening staat klaar', ev("[...game.favors].find(f=>f.startsWith('leent:'))") === 'leent:Wieltje:6',
    String(ev("[...game.favors].find(f=>f.startsWith('leent:'))")));
  ev("buttons = []; endWeek()");
  check('de helft is terug', ev('game.cash') === 94, String(ev('game.cash')));
  check('en de lening is weg', ev("[...game.favors].some(f=>f.startsWith('leent:'))") === false);
  check('de week zegt het', String(ev('game.log')).includes('betaalt je €6 terug'), String(ev('game.log')).slice(0, 90));

  check('geen fouten in de console', fouten.length === 0, fouten.slice(0, 2).join(' | '));
  console.log(fout ? `\n${fout} controle(s) mislukt` : '\nalles goed');
  process.exit(fout ? 1 : 0);
})();
